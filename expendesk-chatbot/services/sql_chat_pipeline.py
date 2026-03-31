import time
import re
import json
import difflib
from datetime import date
from typing import Any

from config import settings
from services.db_service import DatabaseService
from services.llm_service import LLMService
from services.schema_loader import format_schema_for_prompt
from services.sql_guard import enforce_safe_sql

SQL_DEFAULT_LIMIT = 50


class SQLChatPipeline:
    def __init__(self) -> None:
        self.db_service = DatabaseService()
        self.llm_service = LLMService()

        self._merged_schema: dict[str, list[str]] | None = None
        self._schema_cached_at: float = 0

    def refresh_schema(self) -> dict[str, Any]:
        merged_schema = self._build_merged_schema()
        self._merged_schema = merged_schema
        self._schema_cached_at = time.time()
        return {
            "tables": len(merged_schema),
            "cachedAtEpoch": int(self._schema_cached_at),
        }

    def ask(
        self,
        question: str,
        show_sql: bool = False,
        history: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        cleaned_question = " ".join((question or "").split()).strip()
        if not cleaned_question:
            return {
                "success": False,
                "message": "Question cannot be empty.",
                "answer": "Please provide a valid question.",
                "rowCount": 0,
                "data": [],
            }

        if _is_greeting_query(cleaned_question):
            return {
                "success": True,
                "message": "Ready",
                "answer": (
                    "Hi. I am ready to query ExpenseDesk SQL data. "
                ),
                "rowCount": 0,
                "data": [],
                "sql": None,
            }

        # ADDED: normalize casual phrasing before any processing
        cleaned_question = self._normalize_question(cleaned_question)

        conversation = self._normalize_history(history)
        conversation_context = self._build_conversation_context(conversation)
        schema_text = self._get_schema_text(
            compact=False,
            question=cleaned_question,
            conversation_context=conversation_context,
        )
        known_tables = set((self._merged_schema or {}).keys())

        deep_search_result = self._run_deep_search_for_high_risk_query(
            question=cleaned_question,
            known_tables=known_tables,
        )
        if deep_search_result is not None:
            if not show_sql:
                deep_search_result["sql"] = deep_search_result.get("sql")
            return deep_search_result

        fallback_sql = self._build_rule_based_sql(cleaned_question, known_tables)
        if fallback_sql:
            try:
                rows = self.db_service.execute_select(fallback_sql)
                fallback_sql, rows = self._attempt_empty_result_recovery(
                    question=cleaned_question,
                    sql=fallback_sql,
                    rows=rows,
                    known_tables=known_tables,
                )
                row_count = len(rows)
                answer = self._build_user_answer(cleaned_question, fallback_sql, rows)
                result = {
                    "success": True,
                    "message": "Query processed successfully" if row_count else "No records found",
                    "answer": answer,
                    "rowCount": row_count,
                    "data": rows,
                    "sql": fallback_sql,
                }
                return result
            except Exception:
                pass

        try:
            sql = self._generate_sql(
                schema_text,
                cleaned_question,
                previous_error=None,
                conversation_context=conversation_context,
            )
        except Exception as exc:
            if self._is_context_overflow(exc):
                compact_schema = self._get_schema_text(
                    compact=True,
                    question=cleaned_question,
                    conversation_context=conversation_context,
                )
                sql = self._generate_sql(
                    compact_schema,
                    cleaned_question,
                    previous_error=None,
                    conversation_context=conversation_context,
                )
                schema_text = compact_schema
            else:
                raise

        try:
            sql = self._autocorrect_table_names(sql, known_tables)
            self._validate_table_names(sql, known_tables)
            rows = self.db_service.execute_select(sql)
        except Exception as first_sql_error:
            corrected_sql = self._generate_sql(
                schema_text,
                cleaned_question,
                previous_error=self._build_sql_error_hint(first_sql_error, known_tables),
                conversation_context=conversation_context,
            )
            try:
                corrected_sql = self._autocorrect_table_names(corrected_sql, known_tables)
                self._validate_table_names(corrected_sql, known_tables)
                rows = self.db_service.execute_select(corrected_sql)
                sql = corrected_sql
            except Exception as second_sql_error:
                try:
                    final_sql = self._generate_sql(
                        schema_text,
                        cleaned_question,
                        previous_error=self._build_sql_error_hint(second_sql_error, known_tables),
                        conversation_context=conversation_context,
                    )
                    final_sql = self._autocorrect_table_names(final_sql, known_tables)
                    self._validate_table_names(final_sql, known_tables)
                    rows = self.db_service.execute_select(final_sql)
                    sql = final_sql
                except Exception as third_sql_error:
                    # CHANGED: all 3 LLM attempts failed — return a helpful answer
                    # instead of raising and letting the orchestrator show a dead-end message
                    print(f"[Pipeline] All 3 SQL attempts failed for: {cleaned_question!r}")
                    print(f"[Pipeline] Last error: {third_sql_error}")
                    return {
                        "success": False,
                        "message": "Could not generate a valid query",
                        "answer": (
                            "I wasn't able to build a valid query for that request. "
                            "This may involve columns or relationships not captured in the current schema. "
                            "Try rephrasing — for example, specify the table or field name directly, "
                            "or break the question into simpler parts."
                        ),
                        "rowCount": 0,
                        "data": [],
                        "sql": None,
                    }

        sql, rows = self._attempt_empty_result_recovery(
            question=cleaned_question,
            sql=sql,
            rows=rows,
            known_tables=known_tables,
        )
        row_count = len(rows)
        answer = self._build_user_answer(cleaned_question, sql, rows)
        result = {
            "success": True,
            "message": "Query processed successfully" if row_count else "No records found",
            "answer": answer,
            "rowCount": row_count,
            "data": rows,
        }
        if show_sql:
            result["sql"] = sql
        else:
            result["sql"] = sql
        return result

    # ADDED: normalize casual natural language into cleaner query intent before LLM
    def _normalize_question(self, question: str) -> str:
        lowered = question.lower().strip()

        # "food/hotel/travel bills containing X items" → voucher item description lookup
        match = re.search(
            r"(?:food|hotel|travel|misc\w*|conveyance)?\s*bills?\s+containing\s+(.+?)(?:\s+items?)?$",
            lowered,
        )
        if match:
            item_desc = match.group(1).strip()
            return (
                f"show employees and vouchers where item description or bill details contain '{item_desc}'"
            )

        # "bills with X" → item description lookup
        match = re.search(r"bills?\s+with\s+([a-zA-Z\s]{3,50})(?:\s+items?)?$", lowered)
        if match:
            item_desc = match.group(1).strip()
            if item_desc not in {"status", "amount", "date", "employee", "code"}:
                return (
                    f"show employees and vouchers where item description or bill details contain '{item_desc}'"
                )

        # "how much did X spend" → explicit aggregation intent
        match = re.search(r"how much did ([a-zA-Z\s]+?) spend", lowered)
        if match:
            name = match.group(1).strip()
            return f"show total claimed amount for employee {name}"

        # "what expenses/bills/vouchers does/did X have/submit"
        match = re.search(
            r"what (?:expenses|bills|vouchers) (?:does|did) ([a-zA-Z\s]+?) (?:have|submit|submitted)",
            lowered,
        )
        if match:
            name = match.group(1).strip()
            return f"show all vouchers for employee {name}"

        # "X's expenses/bills/vouchers"
        match = re.search(r"([A-Z][a-z]+)'s (?:expenses|bills|vouchers|claims)", question)
        if match:
            name = match.group(1).strip()
            return f"show all vouchers for employee {name}"

        # "last month" without explicit year → add calendar month filter hint
        if "last month" in lowered and not re.search(r"\d{4}", lowered):
            question = question + " (filter by previous calendar month using voucher_date)"

        # "this year" / "current year" → financial year
        if re.search(r"\b(this year|current year)\b", lowered):
            question = re.sub(
                r"\b(this year|current year)\b",
                "current financial year",
                question,
                flags=re.IGNORECASE,
            )

        # "pending bills/expenses/vouchers" → status filter hint
        if re.search(r"\bpending\b", lowered) and re.search(r"\b(bills|expenses|vouchers|claims)\b", lowered):
            question = re.sub(
                r"\bpending\b",
                "pending (filter by status = pending)",
                question,
                flags=re.IGNORECASE,
                count=1,
            )

        # "approved" similar pattern
        if re.search(r"\bapproved\b", lowered) and re.search(r"\b(bills|expenses|vouchers|claims)\b", lowered):
            question = re.sub(
                r"\bapproved\b",
                "approved (filter by status = approved)",
                question,
                flags=re.IGNORECASE,
                count=1,
            )

        return question

    # ADDED: extract entity hints (names, voucher refs) to inject into prompt
    def _extract_entity_hints(self, question: str) -> str:
        hints = []

        # Possessives like "Rahul's" or "John's"
        possessives = re.findall(r"\b([A-Z][a-z]+)'s\b", question)
        for name in possessives:
            hints.append(f"-- '{name}' likely maps to employee_name LIKE '%{name}%'")

        # Standalone capitalized names not part of possessives (e.g. "show Rahul expenses")
        # Only trigger when no possessive already captured the same name
        possessive_names = {n.lower() for n in possessives}
        standalone = re.findall(r"\b([A-Z][a-z]{2,})\b", question)
        skip_words = {
            "show", "list", "get", "find", "fetch", "select", "display",
            "what", "which", "who", "when", "where", "how", "give", "tell",
            "all", "top", "last", "this", "current", "financial", "year",
            "month", "week", "today", "pending", "approved", "rejected",
            "employee", "voucher", "bill", "expense", "invoice", "amount",
            "total", "count", "status", "date", "name", "code", "id",
        }
        for name in standalone:
            if name.lower() not in skip_words and name.lower() not in possessive_names:
                hints.append(f"-- '{name}' likely maps to employee_name LIKE '%{name}%'")

        # Voucher number patterns like V-1023, VCH/2024/001, or plain V1023
        voucher_refs = re.findall(r"\b(V[-/]?\d{3,}|VCH[/\w]+)\b", question, flags=re.IGNORECASE)
        for ref in voucher_refs:
            hints.append(f"-- '{ref}' likely maps to voucher_no or invoice_no")

        return "\n".join(hints)

    def _generate_sql(
        self,
        schema: str,
        question: str,
        previous_error: str | None,
        conversation_context: str,
    ) -> str:
        prompt = self._build_prompt(
            schema=schema,
            question=question,
            previous_error=previous_error,
            conversation_context=conversation_context,
        )
        raw_sql = self.llm_service.ask_for_sql(prompt)
        mysql_sql = _normalize_to_mysql_sql(raw_sql)
        return enforce_safe_sql(mysql_sql, SQL_DEFAULT_LIMIT)

    def _build_prompt(
        self,
        schema: str,
        question: str,
        previous_error: str | None,
        conversation_context: str,
    ) -> str:
        extras: list[str] = []
        if conversation_context:
            extras.append(
                "RECENT CHAT CONTEXT (for follow-up references only):\n"
                f"{conversation_context}"
            )

        explicit_start, explicit_end = _extract_explicit_date_range(question)
        if explicit_start and explicit_end:
            extras.append(
                "NORMALIZED DATE RANGE:\n"
                f"{explicit_start} to {explicit_end}\n"
                "Use this exact range when the user asks for records between dates."
            )

        # ADDED: inject entity hints into prompt so LLM maps names correctly
        entity_hints = self._extract_entity_hints(question)
        if entity_hints:
            extras.append(
                "ENTITY HINTS (use these in WHERE clauses):\n"
                f"{entity_hints}"
            )

        if previous_error:
            extras.append(
                "PREVIOUS SQL ERROR (fix and regenerate SQL only):\n"
                f"{previous_error}"
            )

        extra_section = ""
        if extras:
            extra_section = "\n\nADDITIONAL CONTEXT:\n" + "\n\n".join(extras)

        # CHANGED: added casual phrasing examples to the prompt
        return f"""
You are an AI assistant that converts natural language into safe and optimized MySQL queries.

DATABASE SCHEMA:
{schema}

RELATIONSHIPS:
- Infer relationship keys from the provided schema (example pattern: parent.id = child.parent_id).

RULES:
1. Only generate READ-ONLY queries (SELECT).
2. NEVER generate DELETE, UPDATE, INSERT, DROP, or ALTER queries.
3. Always use proper JOINs when needed.
4. Use table aliases for clarity.
5. Add LIMIT {SQL_DEFAULT_LIMIT} unless the user specifies otherwise.
6. Use WHERE clauses appropriately based on user request.
7. Format SQL cleanly and correctly for MySQL.
8. If intent is partially unclear, make a safe best-effort SELECT using conservative filters instead of refusing.
9. Prevent SQL injection by NOT including raw user input directly.
10. Return ONLY the SQL query, no explanation.
11. For text lookup fields (name/code/title), prefer case-insensitive matching:
    - use LOWER(column) LIKE '%value%' for names/titles
    - include OR LOWER(code_column) = 'value' when a paired *_code column exists.
12. For phrasing like "code of X" or "currency of US Dollar", map X as a lookup value and retrieve the requested code/name.
13. For casual phrasing like "how much did X spend", generate a SUM(claimed_amount) query grouped by employee.
14. For "last month", use: voucher_date >= DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m-01') AND voucher_date < DATE_FORMAT(CURDATE(), '%Y-%m-01').
15. For "this year" or "current financial year", filter: voucher_date BETWEEN DATE(CONCAT(YEAR(CURDATE()),'-04-01')) AND DATE(CONCAT(YEAR(CURDATE())+1,'-03-31')).
16. For "pending", "approved", or "rejected" bills/expenses, add WHERE LOWER(status) LIKE '%pending%' (or approved/rejected accordingly).
17. Use MySQL syntax only. NEVER use SQLite syntax like DATE('now', ...), datetime('now', ...), or strftime(...).
18. For "last quarter", use YEAR(date_col) = YEAR(CURDATE() - INTERVAL 3 MONTH) AND QUARTER(date_col) = QUARTER(CURDATE() - INTERVAL 3 MONTH).

EXAMPLES:

User: show all users
SQL:
SELECT * FROM users LIMIT {SQL_DEFAULT_LIMIT};

User: show orders from last 7 days
SQL:
SELECT * FROM orders
WHERE order_date >= CURDATE() - INTERVAL 7 DAY
LIMIT {SQL_DEFAULT_LIMIT};

User: get users who placed orders
SQL:
SELECT DISTINCT u.*
FROM users u
JOIN orders o ON u.id = o.user_id
LIMIT {SQL_DEFAULT_LIMIT};

User: show me department code of Marketing
SQL:
SELECT d.department_code
FROM department d
WHERE LOWER(d.department_name) LIKE '%marketing%'
   OR LOWER(d.department_code) = 'marketing'
LIMIT {SQL_DEFAULT_LIMIT};

User: find out the currency of US Dollar
SQL:
SELECT cm.currency_code
FROM currency_master cm
WHERE LOWER(cm.currency_name) LIKE '%us dollar%'
   OR LOWER(cm.currency_code) = 'usd'
LIMIT {SQL_DEFAULT_LIMIT};

User: how much did John spend last month
SQL:
SELECT e.employee_name, ROUND(SUM(v.claimed_amount), 2) AS total_spent
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
WHERE LOWER(e.employee_name) LIKE '%john%'
  AND v.voucher_date >= DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m-01')
  AND v.voucher_date < DATE_FORMAT(CURDATE(), '%Y-%m-01')
  AND (v.is_deleted = 'N' OR v.is_deleted IS NULL)
GROUP BY e.employee_id, e.employee_name
LIMIT {SQL_DEFAULT_LIMIT};

User: who spent the most this year
SQL:
SELECT e.employee_name, ROUND(SUM(v.claimed_amount), 2) AS total_spent
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
WHERE v.voucher_date BETWEEN DATE(CONCAT(YEAR(CURDATE()), '-04-01'))
  AND DATE(CONCAT(YEAR(CURDATE()) + 1, '-03-31'))
  AND (v.is_deleted = 'N' OR v.is_deleted IS NULL)
GROUP BY e.employee_id, e.employee_name
ORDER BY total_spent DESC
LIMIT {SQL_DEFAULT_LIMIT};

User: show me pending bills
SQL:
SELECT v.voucher_id, v.voucher_no, e.employee_name, v.claimed_amount, v.status
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
WHERE LOWER(v.status) LIKE '%pending%'
  AND (v.is_deleted = 'N' OR v.is_deleted IS NULL)
LIMIT {SQL_DEFAULT_LIMIT};

User: show Rahul's expenses
SQL:
SELECT v.voucher_id, v.voucher_no, v.voucher_date, v.claimed_amount, v.status
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
WHERE LOWER(e.employee_name) LIKE '%rahul%'
  AND (v.is_deleted = 'N' OR v.is_deleted IS NULL)
ORDER BY v.voucher_date DESC
LIMIT {SQL_DEFAULT_LIMIT};

User: how many bills were submitted last week
SQL:
SELECT COUNT(*) AS bill_count
FROM voucher v
WHERE v.voucher_date >= CURDATE() - INTERVAL 7 DAY
  AND (v.is_deleted = 'N' OR v.is_deleted IS NULL);

User: give total expenses grade-wise and expense-wise in last quarter
SQL:
SELECT
  g.grade AS grade_name,
  etm.expense_type,
  ROUND(SUM(COALESCE(v.claimed_amount, v.total_amount, 0)), 2) AS total_expense
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
LEFT JOIN grade g ON g.grade_id = e.grade_id
LEFT JOIN expense_type_master etm ON etm.expense_type_id = v.expense_type_id
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)
  AND YEAR(v.voucher_date) = YEAR(CURDATE() - INTERVAL 3 MONTH)
  AND QUARTER(v.voucher_date) = QUARTER(CURDATE() - INTERVAL 3 MONTH)
GROUP BY g.grade, etm.expense_type
ORDER BY total_expense DESC
LIMIT {SQL_DEFAULT_LIMIT};
{extra_section}

---

Now convert the following user request into a MySQL query:

User: {question}
SQL:
""".strip()

    def _build_user_answer(self, question: str, sql: str, rows: list[dict[str, Any]]) -> str:
        if not rows:
            if _has_liquor_bill_intent(question):
                return (
                    "I could not find any liquor-tagged bill records in the connected database. "
                    "I checked submitted, draft, and original voucher tables using liquor flags and bill text fields."
                )
            explicit_start, explicit_end = _extract_explicit_date_range(question)
            if explicit_start and explicit_end:
                return (
                    f"I could not find matching records between {explicit_start} and {explicit_end}. "
                    "Try broadening the date range or adding filters like employee name, voucher type, or status."
                )
            return (
                "I could not find matching records for that request. "
                "Try adding specific filters like employee name, date range, voucher type, or status."
            )

        sample_rows = rows[: min(5, len(rows))]
        prompt = f"""
You are an ExpenseDesk assistant.

Write a concise, business-friendly answer to the user's question based only on SQL result data.
Do not mention SQL syntax. Do not invent values not present in the sample.
Do not mention entities that are not present in result columns.

USER QUESTION:
{question}

RESULT COLUMNS:
{', '.join(str(col) for col in sample_rows[0].keys()) if sample_rows else '-'}

ROW COUNT:
{len(rows)}

SAMPLE ROWS (JSON):
{json.dumps(sample_rows, ensure_ascii=True)}

OUTPUT:
Plain text answer in 1-3 sentences.
""".strip()

        try:
            response = self.llm_service.ask_for_answer(prompt)
            normalized = " ".join((response or "").split()).strip()
            if normalized and self._is_grounded_answer(normalized, sample_rows):
                return normalized
        except Exception:
            pass

        return self._build_heuristic_answer(rows, sql)

    @staticmethod
    def _is_grounded_answer(answer: str, sample_rows: list[dict[str, Any]]) -> bool:
        if not sample_rows:
            return True
        columns = {str(key).lower() for key in sample_rows[0].keys()}
        text = (answer or "").lower()
        if "employee" in text and not any("employee" in col for col in columns):
            return False
        if "manager" in text and not any("manager" in col for col in columns):
            return False
        return True

    def _build_heuristic_answer(self, rows: list[dict[str, Any]], sql: str) -> str:
        row_count = len(rows)
        if row_count == 0:
            return "No matching records found."

        first = rows[0]
        columns = list(first.keys())
        if row_count == 1:
            summary = ", ".join(
                f"{key}={_value_to_text(first.get(key))}" for key in columns[:4]
            )
            return f"I found 1 matching record: {summary}."

        label_col = _pick_label_column(columns)
        metric_col = _pick_metric_column(columns)
        if label_col and metric_col:
            top_items = []
            for row in rows[:3]:
                top_items.append(
                    f"{_value_to_text(row.get(label_col))} ({_value_to_text(row.get(metric_col))})"
                )
            top_text = ", ".join(top_items)
            return (
                f"I found {row_count} matching records. "
                f"Top results: {top_text}. Detailed rows are shown in the table."
            )

        if "limit " in sql.lower() and row_count >= SQL_DEFAULT_LIMIT:
            return (
                f"I found at least {row_count} records and displayed the first {SQL_DEFAULT_LIMIT}. "
                "Refine filters if you need a narrower result."
            )
        return f"I found {row_count} matching records. Detailed rows are shown in the table."

    def _normalize_history(self, history: list[dict[str, Any]] | None) -> list[dict[str, str]]:
        if not history:
            return []

        normalized: list[dict[str, str]] = []
        for item in history[-6:]:
            role = str(item.get("role", "")).strip().lower()
            content = " ".join(str(item.get("content", "")).split()).strip()
            if not content:
                continue
            if role == "bot":
                role = "assistant"
            if role not in {"user", "assistant"}:
                continue
            normalized.append({"role": role, "content": _trim(content, 350)})
        return normalized

    def _build_conversation_context(self, history: list[dict[str, str]]) -> str:
        if not history:
            return ""

        lines = []
        for item in history:
            speaker = "USER" if item["role"] == "user" else "ASSISTANT"
            lines.append(f"{speaker}: {item['content']}")
        return "\n".join(lines)

    def _get_schema_text(self, compact: bool, question: str, conversation_context: str) -> str:
        if self._merged_schema is None:
            self.refresh_schema()

        assert self._merged_schema is not None
        selected_schema = self._select_relevant_schema(
            question=question,
            conversation_context=conversation_context,
            table_limit=max(settings.schema_table_limit * 2, 24),
        )
        if compact:
            return format_schema_for_prompt(
                selected_schema,
                table_limit=max(8, settings.schema_table_limit // 2),
                columns_per_table=max(6, settings.schema_columns_per_table // 2),
                char_limit=max(3500, settings.schema_char_limit // 2),
            )

        return format_schema_for_prompt(
            selected_schema,
            table_limit=settings.schema_table_limit,
            columns_per_table=settings.schema_columns_per_table,
            char_limit=settings.schema_char_limit,
        )

    def _select_relevant_schema(
        self,
        question: str,
        conversation_context: str,
        table_limit: int,
    ) -> dict[str, list[str]]:
        assert self._merged_schema is not None
        source_schema = self._merged_schema

        search_text = f"{question} {conversation_context}".lower()
        keywords = _extract_keywords(search_text)
        boosted_tokens = _extract_intent_tokens(search_text)

        scored_tables: list[tuple[int, str]] = []
        for table_name, columns in source_schema.items():
            table_lower = table_name.lower()
            column_blob = " ".join(columns).lower()
            score = 0

            for token in keywords:
                if token in table_lower:
                    score += 6
                elif token in column_blob:
                    score += 2

            for token in boosted_tokens:
                if token in table_lower:
                    score += 10
                elif token in column_blob:
                    score += 3

            if _is_core_table(table_name) and boosted_tokens:
                score += 5

            if score > 0:
                scored_tables.append((score, table_name))

        scored_tables.sort(key=lambda item: (-item[0], item[1]))

        selected_names: list[str] = []
        for _, table_name in scored_tables:
            if table_name not in selected_names:
                selected_names.append(table_name)
            if len(selected_names) >= table_limit:
                break

        for table_name in source_schema.keys():
            if len(selected_names) >= table_limit:
                break
            if _is_core_table(table_name) and table_name not in selected_names:
                selected_names.append(table_name)

        if not selected_names:
            selected_names = list(source_schema.keys())[:table_limit]

        return {name: source_schema[name] for name in selected_names if name in source_schema}

    def _build_merged_schema(self) -> dict[str, list[str]]:
        db_schema = self.db_service.fetch_db_schema(
            table_limit=max(settings.schema_table_limit * 8, 200),
            columns_per_table=max(settings.schema_columns_per_table * 3, 30),
        )
        return db_schema

    def _build_rule_based_sql(self, question: str, known_tables: set[str]) -> str | None:
        lowered = question.lower()
        lower_tables = {table.lower() for table in known_tables}
        reference_lookup_sql = self._build_reference_lookup_sql(question, lower_tables)
        if reference_lookup_sql:
            return reference_lookup_sql

        if _has_liquor_bill_intent(lowered):
            liquor_sql = self._build_liquor_bill_search_sql(question, lower_tables)
            if liquor_sql:
                return liquor_sql

        has_total_intent = any(
            token in lowered for token in ("total", "sum", "incurred", "spend", "spent", "overall")
        )
        has_grade_wise_intent = any(token in lowered for token in ("grade-wise", "grade wise", "grade wise,", "grade"))
        has_expense_wise_intent = any(
            token in lowered for token in ("expense-wise", "expense wise", "expense type", "category-wise", "category wise")
        )

        fy_filter = self._build_financial_year_sql_filter(question, column_name="v.voucher_date")

        if (
            has_total_intent
            and has_grade_wise_intent
            and has_expense_wise_intent
            and {"voucher", "employee", "grade", "expense_type_master"}.issubset(lower_tables)
        ):
            return f"""
SELECT
  COALESCE(g.grade, 'Unassigned') AS grade_name,
  COALESCE(etm.expense_type, 'Unmapped') AS expense_type,
  ROUND(SUM(COALESCE(v.claimed_amount, v.total_amount, 0)), 2) AS total_expense
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
LEFT JOIN grade g ON g.grade_id = e.grade_id
LEFT JOIN expense_type_master etm ON etm.expense_type_id = v.expense_type_id
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)
  {fy_filter}
GROUP BY COALESCE(g.grade, 'Unassigned'), COALESCE(etm.expense_type, 'Unmapped')
ORDER BY total_expense DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        if (
            has_total_intent
            and ("food" in lowered)
            and any(token in lowered for token in ("employee", "staff", "associate"))
            and {"voucher", "food_voucher", "employee"}.issubset(lower_tables)
        ):
            employee_filter = _build_employee_filter_clause(question, "e")
            return f"""
SELECT
  e.employee_id,
  e.employee_code,
  e.employee_name,
  ROUND(SUM(COALESCE(v.claimed_amount, v.total_amount, 0)), 2) AS total_food_expense,
  COUNT(DISTINCT v.voucher_id) AS voucher_count
FROM voucher v
JOIN food_voucher fv ON fv.voucher_id = v.voucher_id
JOIN employee e ON e.employee_id = v.employee_id
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (fv.is_deleted = 'N' OR fv.is_deleted IS NULL)
  AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)
  AND {employee_filter}
  {fy_filter}
GROUP BY e.employee_id, e.employee_code, e.employee_name
ORDER BY total_food_expense DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        has_generic_record_intent = any(
            token in lowered
            for token in (
                "show all records",
                "all records",
                "show records",
                "list records",
                "all data",
                "show data",
            )
        )

        explicit_start, explicit_end = _extract_explicit_date_range(question)
        if explicit_start and explicit_end:
            date_sql = self._build_date_range_records_sql(
                start_date=explicit_start,
                end_date=explicit_end,
                known_tables_lower=lower_tables,
            )
            if date_sql:
                return date_sql

        if has_generic_record_intent:
            default_sql = self._build_default_records_sql(known_tables_lower=lower_tables)
            if default_sql:
                return default_sql

        has_duplicate_intent = _has_duplicate_submission_intent(lowered)
        has_eligibility_intent = any(token in lowered for token in ("eligibility", "eligible", "limit", "exceed"))
        has_approver_intent = any(token in lowered for token in ("approver", "manager", "first level"))
        has_employee_intent = "employee" in lowered

        if not (has_duplicate_intent and has_eligibility_intent and has_approver_intent and has_employee_intent):
            pass

        if (
            has_duplicate_intent
            and has_eligibility_intent
            and has_approver_intent
            and has_employee_intent
            and {"employee", "voucher", "duplicate_voucher_info_detail", "eligibility_rule"}.issubset(lower_tables)
        ):
            return f"""
SELECT
  e.employee_id,
  e.employee_code,
  e.employee_name,
  mgr.employee_name AS first_level_approver,
  COUNT(DISTINCT dvid.voucher_id) AS duplicate_voucher_count,
  ROUND(SUM(COALESCE(v.claimed_amount, 0)), 2) AS total_claimed_amount,
  ROUND(MAX(COALESCE(er.max_amount, 0)), 2) AS eligibility_limit
FROM duplicate_voucher_info_detail dvid
JOIN voucher v ON v.voucher_id = dvid.voucher_id
JOIN employee e ON e.employee_id = v.employee_id
LEFT JOIN employee mgr ON mgr.employee_id = e.manager_id
LEFT JOIN eligibility_rule er ON er.expense_type_id = v.expense_type_id
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)
  {fy_filter}
GROUP BY e.employee_id, e.employee_code, e.employee_name, mgr.employee_name
HAVING COUNT(DISTINCT dvid.voucher_id) > 1
   AND SUM(COALESCE(v.claimed_amount, 0)) > MAX(COALESCE(er.max_amount, 0))
ORDER BY total_claimed_amount DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        if has_eligibility_intent and has_employee_intent and {"employee", "voucher", "eligibility_rule"}.issubset(
            lower_tables
        ):
            return f"""
SELECT
  e.employee_id,
  e.employee_code,
  e.employee_name,
  mgr.employee_name AS first_level_approver,
  ROUND(SUM(COALESCE(v.claimed_amount, 0)), 2) AS total_claimed_amount,
  ROUND(MAX(COALESCE(er.max_amount, 0)), 2) AS eligibility_limit
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
LEFT JOIN employee mgr ON mgr.employee_id = e.manager_id
LEFT JOIN eligibility_rule er ON er.expense_type_id = v.expense_type_id
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)
  {fy_filter}
GROUP BY e.employee_id, e.employee_code, e.employee_name, mgr.employee_name
HAVING SUM(COALESCE(v.claimed_amount, 0)) > MAX(COALESCE(er.max_amount, 0))
ORDER BY total_claimed_amount DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        if has_duplicate_intent and {"employee", "voucher"}.issubset(lower_tables):
            return f"""
SELECT
  e.employee_id,
  e.employee_code,
  e.employee_name,
  COALESCE(NULLIF(v.hash_text, ''), NULLIF(v.invoice_no, '')) AS duplicate_key,
  COUNT(*) AS duplicate_count,
  ROUND(SUM(COALESCE(v.claimed_amount, 0)), 2) AS total_claimed_amount
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)
  AND COALESCE(NULLIF(v.hash_text, ''), NULLIF(v.invoice_no, '')) IS NOT NULL
  {fy_filter}
GROUP BY
  e.employee_id,
  e.employee_code,
  e.employee_name,
  COALESCE(NULLIF(v.hash_text, ''), NULLIF(v.invoice_no, ''))
HAVING COUNT(*) > 1
ORDER BY duplicate_count DESC, total_claimed_amount DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        if has_employee_intent and has_approver_intent and "employee" in lower_tables:
            return f"""
SELECT
  e.employee_id,
  e.employee_code,
  e.employee_name,
  mgr.employee_id AS manager_id,
  mgr.employee_name AS manager_name
FROM employee e
LEFT JOIN employee mgr ON mgr.employee_id = e.manager_id
WHERE (e.is_deleted = 'N' OR e.is_deleted IS NULL)
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        if (
            has_employee_intent
            and any(token in lowered for token in ("top", "highest", "most"))
            and any(token in lowered for token in ("claim", "amount", "expense", "spend"))
            and {"employee", "voucher"}.issubset(lower_tables)
        ):
            return f"""
SELECT
  e.employee_id,
  e.employee_code,
  e.employee_name,
  ROUND(SUM(COALESCE(v.claimed_amount, 0)), 2) AS total_claimed_amount
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)
  {fy_filter}
GROUP BY e.employee_id, e.employee_code, e.employee_name
ORDER BY total_claimed_amount DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        return None

    def _build_financial_year_sql_filter(self, question: str, column_name: str) -> str:
        explicit_start, explicit_end = _extract_explicit_date_range(question)
        if explicit_start and explicit_end:
            return f"AND DATE({column_name}) BETWEEN '{explicit_start}' AND '{explicit_end}'"

        start_date, end_date = _extract_financial_year_range(question)
        if not start_date or not end_date:
            lowered = (question or "").lower()
            normalized_column = f"DATE({column_name})"

            if "last quarter" in lowered or "previous quarter" in lowered:
                return (
                    f"AND YEAR({normalized_column}) = YEAR(CURDATE() - INTERVAL 3 MONTH) "
                    f"AND QUARTER({normalized_column}) = QUARTER(CURDATE() - INTERVAL 3 MONTH)"
                )

            if "this quarter" in lowered or "current quarter" in lowered:
                return (
                    f"AND YEAR({normalized_column}) = YEAR(CURDATE()) "
                    f"AND QUARTER({normalized_column}) = QUARTER(CURDATE())"
                )

            if "last month" in lowered:
                return (
                    f"AND {normalized_column} >= DATE_FORMAT(CURDATE() - INTERVAL 1 MONTH, '%Y-%m-01') "
                    f"AND {normalized_column} < DATE_FORMAT(CURDATE(), '%Y-%m-01')"
                )

            if "this month" in lowered or "current month" in lowered:
                return (
                    f"AND {normalized_column} >= DATE_FORMAT(CURDATE(), '%Y-%m-01') "
                    f"AND {normalized_column} < DATE_FORMAT(CURDATE() + INTERVAL 1 MONTH, '%Y-%m-01')"
                )

            if "last week" in lowered:
                return f"AND YEARWEEK({normalized_column}, 1) = YEARWEEK(CURDATE() - INTERVAL 1 WEEK, 1)"

            if "this week" in lowered or "current week" in lowered:
                return f"AND YEARWEEK({normalized_column}, 1) = YEARWEEK(CURDATE(), 1)"

            if "today" in lowered:
                return f"AND {normalized_column} = CURDATE()"

            if "yesterday" in lowered:
                return f"AND {normalized_column} = CURDATE() - INTERVAL 1 DAY"

            return "AND 1 = 1"
        return f"AND {column_name} BETWEEN '{start_date}' AND '{end_date}'"

    def _build_date_range_records_sql(
        self,
        start_date: str,
        end_date: str,
        known_tables_lower: set[str],
    ) -> str | None:
        if "voucher" not in known_tables_lower:
            return None

        voucher_columns = self._get_columns_lower("voucher")
        if not voucher_columns:
            return None

        date_column = self._pick_first_existing_column(
            voucher_columns,
            (
                "voucher_date",
                "invoice_date",
                "bill_date",
                "transaction_date",
                "submitted_date",
                "created_date",
                "created_at",
            ),
        )
        if not date_column:
            return None

        select_parts: list[str] = []
        id_column = self._pick_first_existing_column(voucher_columns, ("voucher_id", "id"))
        if id_column:
            select_parts.append(f"v.{id_column}")

        number_column = self._pick_first_existing_column(
            voucher_columns,
            ("voucher_no", "voucher_number", "invoice_no", "invoice_number"),
        )
        if number_column:
            select_parts.append(f"v.{number_column}")

        select_parts.append(f"DATE(v.{date_column}) AS record_date")

        for column in ("claimed_amount", "approved_amount", "status", "expense_type_id"):
            if column in voucher_columns:
                select_parts.append(f"v.{column}")

        join_clause = ""
        if "employee" in known_tables_lower and "employee_id" in voucher_columns:
            employee_columns = self._get_columns_lower("employee")
            if "employee_id" in employee_columns:
                join_clause = "LEFT JOIN employee e ON e.employee_id = v.employee_id"
                if "employee_code" in employee_columns:
                    select_parts.append("e.employee_code")
                if "employee_name" in employee_columns:
                    select_parts.append("e.employee_name")

        where_parts = [f"DATE(v.{date_column}) BETWEEN '{start_date}' AND '{end_date}'"]
        if "is_deleted" in voucher_columns:
            where_parts.insert(0, "(v.is_deleted = 'N' OR v.is_deleted IS NULL)")

        select_sql = ",\n  ".join(select_parts) if select_parts else "v.*"
        where_sql = "\n  AND ".join(where_parts)

        join_sql = f"\n{join_clause}" if join_clause else ""
        return f"""
SELECT
  {select_sql}
FROM voucher v{join_sql}
WHERE {where_sql}
ORDER BY v.{date_column} DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

    def _build_default_records_sql(self, known_tables_lower: set[str]) -> str | None:
        if "voucher" in known_tables_lower:
            voucher_columns = self._get_columns_lower("voucher")
            if voucher_columns:
                select_parts: list[str] = []
                id_column = self._pick_first_existing_column(voucher_columns, ("voucher_id", "id"))
                if id_column:
                    select_parts.append(f"v.{id_column}")

                number_column = self._pick_first_existing_column(
                    voucher_columns,
                    ("voucher_no", "voucher_number", "invoice_no", "invoice_number"),
                )
                if number_column:
                    select_parts.append(f"v.{number_column}")

                date_column = self._pick_first_existing_column(
                    voucher_columns,
                    ("voucher_date", "invoice_date", "bill_date", "created_date", "created_at"),
                )
                if date_column:
                    select_parts.append(f"DATE(v.{date_column}) AS record_date")

                for column in ("claimed_amount", "approved_amount", "status", "expense_type_id"):
                    if column in voucher_columns:
                        select_parts.append(f"v.{column}")

                join_clause = ""
                if "employee" in known_tables_lower and "employee_id" in voucher_columns:
                    employee_columns = self._get_columns_lower("employee")
                    if "employee_id" in employee_columns:
                        join_clause = "LEFT JOIN employee e ON e.employee_id = v.employee_id"
                        if "employee_code" in employee_columns:
                            select_parts.append("e.employee_code")
                        if "employee_name" in employee_columns:
                            select_parts.append("e.employee_name")

                where_sql = "(v.is_deleted = 'N' OR v.is_deleted IS NULL)" if "is_deleted" in voucher_columns else "1 = 1"
                order_column = date_column or id_column or "voucher_id"
                join_sql = f"\n{join_clause}" if join_clause else ""
                select_sql = ",\n  ".join(select_parts) if select_parts else "v.*"

                return f"""
SELECT
  {select_sql}
FROM voucher v{join_sql}
WHERE {where_sql}
ORDER BY v.{order_column} DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        if "employee" in known_tables_lower:
            employee_columns = self._get_columns_lower("employee")
            if employee_columns:
                select_parts = []
                for column in ("employee_id", "employee_code", "employee_name", "email_id", "manager_id"):
                    if column in employee_columns:
                        select_parts.append(f"e.{column}")
                select_sql = ",\n  ".join(select_parts) if select_parts else "e.*"
                where_sql = "(e.is_deleted = 'N' OR e.is_deleted IS NULL)" if "is_deleted" in employee_columns else "1 = 1"
                return f"""
SELECT
  {select_sql}
FROM employee e
WHERE {where_sql}
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        return None

    def _build_liquor_bill_search_sql(self, question: str, known_tables_lower: set[str]) -> str | None:
        has_any_voucher_table = any(
            table in known_tables_lower for table in ("voucher", "voucher_draft", "voucher_original")
        )
        if not has_any_voucher_table:
            return None

        include_employee = "employee" in known_tables_lower
        employee_columns = self._get_columns_lower("employee")
        employee_join = "LEFT JOIN employee e ON e.employee_id = v.employee_id" if include_employee else ""
        employee_code = "e.employee_code AS employee_code" if include_employee else "NULL AS employee_code"
        employee_name = "e.employee_name AS employee_name" if include_employee else "NULL AS employee_name"
        employee_deleted_filter = (
            "AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)"
            if include_employee and "is_deleted" in employee_columns
            else ""
        )
        fy_filter_live = self._build_financial_year_sql_filter(question, "v.voucher_date")
        fy_filter_invoice = self._build_financial_year_sql_filter(question, "v.invoice_date")
        liquor_regex = "liquor|liqour|alcohol|alcoholic|booze|whiskey|whisky|vodka|gin|beer|cocktail|wine|rum"

        parts: list[str] = []
        live_voucher_liquor_text_filter = (
            f"LOWER(COALESCE(v.voucher_description, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.remarks, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.merchant_name, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.invoice_no, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.hash_text, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.file_name, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.file_url, '')) REGEXP '{liquor_regex}'"
        )
        draft_voucher_liquor_text_filter = (
            f"LOWER(COALESCE(v.voucher_description, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.remarks, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.merchant_name, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.invoice_no, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.hash_text, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.file_name, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.file_url, '')) REGEXP '{liquor_regex}'"
        )
        original_voucher_liquor_text_filter = (
            f"LOWER(COALESCE(v.merchant_name, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.invoice_no, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.hash_text, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.file_name, '')) REGEXP '{liquor_regex}' OR "
            f"LOWER(COALESCE(v.file_url, '')) REGEXP '{liquor_regex}'"
        )

        if {"food_voucher_detail", "food_voucher", "voucher"}.issubset(known_tables_lower):
            food_sql = f"""
SELECT
  'food_voucher_detail' AS source_table,
  'submitted' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.voucher_date) AS voucher_date,
  {employee_code},
  {employee_name},
  fvd.bill_type,
  fvd.description AS item_description,
  COALESCE(CAST(fvd.is_liquor AS CHAR), CAST(fv.contains_liquor AS CHAR)) AS liquor_flag,
  COALESCE(fvd.claimed_amount, fvd.amount, v.claimed_amount, v.total_amount) AS amount
FROM food_voucher_detail fvd
JOIN food_voucher fv ON fv.food_voucher_id = fvd.food_voucher_id
JOIN voucher v ON v.voucher_id = fv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (fv.is_deleted = 'N' OR fv.is_deleted IS NULL)
  AND (fvd.is_deleted = 'N' OR fvd.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(CAST(fvd.is_liquor AS CHAR), 'n')) IN ('y', 'yes', 'true', '1')
    OR LOWER(COALESCE(CAST(fv.contains_liquor AS CHAR), 'n')) IN ('y', 'yes', 'true', '1')
    OR LOWER(COALESCE(fvd.description, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(fvd.bill_type, '')) REGEXP '{liquor_regex}'
    OR {live_voucher_liquor_text_filter}
  )
  {fy_filter_live}
""".strip()
            parts.append(food_sql)

        if {"miscellaneous_voucher_detail", "miscellaneous_voucher", "voucher"}.issubset(known_tables_lower):
            misc_sql = f"""
SELECT
  'miscellaneous_voucher_detail' AS source_table,
  'submitted' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.voucher_date) AS voucher_date,
  {employee_code},
  {employee_name},
  mvd.bill_type,
  mvd.description AS item_description,
  NULL AS liquor_flag,
  COALESCE(mvd.claimed_amount, mvd.amount, v.claimed_amount, v.total_amount) AS amount
FROM miscellaneous_voucher_detail mvd
JOIN miscellaneous_voucher mv ON mv.miscellaneous_voucher_id = mvd.miscellaneous_voucher_id
JOIN voucher v ON v.voucher_id = mv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (mv.is_deleted = 'N' OR mv.is_deleted IS NULL)
  AND (mvd.is_deleted = 'N' OR mvd.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(mvd.description, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(mvd.bill_type, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(mv.voucher_particulars, '')) REGEXP '{liquor_regex}'
    OR {live_voucher_liquor_text_filter}
  )
  {fy_filter_live}
""".strip()
            parts.append(misc_sql)

        if {"hotel_voucher_detail", "hotel_voucher", "voucher"}.issubset(known_tables_lower):
            hotel_sql = f"""
SELECT
  'hotel_voucher_detail' AS source_table,
  'submitted' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.voucher_date) AS voucher_date,
  {employee_code},
  {employee_name},
  hvd.bill_type,
  hvd.description AS item_description,
  NULL AS liquor_flag,
  COALESCE(hvd.claimed_amount, hvd.amount, v.claimed_amount, v.total_amount) AS amount
FROM hotel_voucher_detail hvd
JOIN hotel_voucher hv ON hv.hotel_voucher_id = hvd.hotel_voucher_id
JOIN voucher v ON v.voucher_id = hv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (hv.is_deleted = 'N' OR hv.is_deleted IS NULL)
  AND (hvd.is_deleted = 'N' OR hvd.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(hvd.description, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(hvd.bill_type, '')) REGEXP '{liquor_regex}'
    OR {live_voucher_liquor_text_filter}
  )
  {fy_filter_live}
""".strip()
            parts.append(hotel_sql)

        if {"food_voucher", "voucher"}.issubset(known_tables_lower):
            food_header_sql = f"""
SELECT
  'food_voucher' AS source_table,
  'submitted' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.voucher_date) AS voucher_date,
  {employee_code},
  {employee_name},
  NULL AS bill_type,
  COALESCE(v.voucher_description, v.remarks, v.merchant_name, v.invoice_no) AS item_description,
  CAST(fv.contains_liquor AS CHAR) AS liquor_flag,
  COALESCE(v.claimed_amount, v.total_amount) AS amount
FROM food_voucher fv
JOIN voucher v ON v.voucher_id = fv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (fv.is_deleted = 'N' OR fv.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(CAST(fv.contains_liquor AS CHAR), 'n')) IN ('y', 'yes', 'true', '1')
    OR {live_voucher_liquor_text_filter}
  )
  {fy_filter_live}
""".strip()
            parts.append(food_header_sql)

        if {"food_voucher_detail_draft", "food_voucher_draft", "voucher_draft"}.issubset(known_tables_lower):
            draft_food_sql = f"""
SELECT
  'food_voucher_detail_draft' AS source_table,
  'draft' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.invoice_date) AS voucher_date,
  {employee_code},
  {employee_name},
  fvd.bill_type,
  fvd.description AS item_description,
  COALESCE(CAST(fvd.is_liquor AS CHAR), CAST(fv.contains_liquor AS CHAR)) AS liquor_flag,
  COALESCE(fvd.claimed_amount, fvd.amount, v.claimed_amount, v.total_amount) AS amount
FROM food_voucher_detail_draft fvd
JOIN food_voucher_draft fv ON fv.food_voucher_id = fvd.food_voucher_id
JOIN voucher_draft v ON v.voucher_id = fv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (fv.is_deleted = 'N' OR fv.is_deleted IS NULL)
  AND (fvd.is_deleted = 'N' OR fvd.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(CAST(fvd.is_liquor AS CHAR), 'n')) IN ('y', 'yes', 'true', '1')
    OR LOWER(COALESCE(CAST(fv.contains_liquor AS CHAR), 'n')) IN ('y', 'yes', 'true', '1')
    OR LOWER(COALESCE(fvd.description, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(fvd.bill_type, '')) REGEXP '{liquor_regex}'
    OR {draft_voucher_liquor_text_filter}
  )
  {fy_filter_invoice}
""".strip()
            parts.append(draft_food_sql)

        if {"food_voucher_draft", "voucher_draft"}.issubset(known_tables_lower):
            draft_food_header_sql = f"""
SELECT
  'food_voucher_draft' AS source_table,
  'draft' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.invoice_date) AS voucher_date,
  {employee_code},
  {employee_name},
  NULL AS bill_type,
  COALESCE(v.voucher_description, v.remarks, v.merchant_name, v.invoice_no) AS item_description,
  CAST(fv.contains_liquor AS CHAR) AS liquor_flag,
  COALESCE(v.claimed_amount, v.total_amount) AS amount
FROM food_voucher_draft fv
JOIN voucher_draft v ON v.voucher_id = fv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (fv.is_deleted = 'N' OR fv.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(CAST(fv.contains_liquor AS CHAR), 'n')) IN ('y', 'yes', 'true', '1')
    OR {draft_voucher_liquor_text_filter}
  )
  {fy_filter_invoice}
""".strip()
            parts.append(draft_food_header_sql)

        if {"miscellaneous_voucher_detail_draft", "miscellaneous_voucher_draft", "voucher_draft"}.issubset(
            known_tables_lower
        ):
            draft_misc_sql = f"""
SELECT
  'miscellaneous_voucher_detail_draft' AS source_table,
  'draft' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.invoice_date) AS voucher_date,
  {employee_code},
  {employee_name},
  mvd.bill_type,
  mvd.description AS item_description,
  NULL AS liquor_flag,
  COALESCE(mvd.claimed_amount, mvd.amount, v.claimed_amount, v.total_amount) AS amount
FROM miscellaneous_voucher_detail_draft mvd
JOIN miscellaneous_voucher_draft mv ON mv.miscellaneous_voucher_id = mvd.miscellaneous_voucher_id
JOIN voucher_draft v ON v.voucher_id = mv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (mv.is_deleted = 'N' OR mv.is_deleted IS NULL)
  AND (mvd.is_deleted = 'N' OR mvd.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(mvd.description, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(mvd.bill_type, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(mv.voucher_particulars, '')) REGEXP '{liquor_regex}'
    OR {draft_voucher_liquor_text_filter}
  )
  {fy_filter_invoice}
""".strip()
            parts.append(draft_misc_sql)

        if {"hotel_voucher_detail_draft", "hotel_voucher_draft", "voucher_draft"}.issubset(known_tables_lower):
            draft_hotel_sql = f"""
SELECT
  'hotel_voucher_detail_draft' AS source_table,
  'draft' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.invoice_date) AS voucher_date,
  {employee_code},
  {employee_name},
  hvd.bill_type,
  hvd.description AS item_description,
  NULL AS liquor_flag,
  COALESCE(hvd.claimed_amount, hvd.amount, v.claimed_amount, v.total_amount) AS amount
FROM hotel_voucher_detail_draft hvd
JOIN hotel_voucher_draft hv ON hv.hotel_voucher_id = hvd.hotel_voucher_id
JOIN voucher_draft v ON v.voucher_id = hv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (hv.is_deleted = 'N' OR hv.is_deleted IS NULL)
  AND (hvd.is_deleted = 'N' OR hvd.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(hvd.description, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(hvd.bill_type, '')) REGEXP '{liquor_regex}'
    OR {draft_voucher_liquor_text_filter}
  )
  {fy_filter_invoice}
""".strip()
            parts.append(draft_hotel_sql)

        if {"food_voucher_detail_original", "food_voucher_original", "voucher_original"}.issubset(known_tables_lower):
            original_food_sql = f"""
SELECT
  'food_voucher_detail_original' AS source_table,
  'original' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.invoice_date) AS voucher_date,
  {employee_code},
  {employee_name},
  fvd.bill_type,
  fvd.description AS item_description,
  COALESCE(CAST(fvd.is_liquor AS CHAR), CAST(fv.contains_liquor AS CHAR)) AS liquor_flag,
  COALESCE(fvd.amount, v.claimed_amount, v.total_amount) AS amount
FROM food_voucher_detail_original fvd
JOIN food_voucher_original fv ON fv.food_voucher_id = fvd.food_voucher_id
JOIN voucher_original v ON v.voucher_id = fv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (fv.is_deleted = 'N' OR fv.is_deleted IS NULL)
  AND (fvd.is_deleted = 'N' OR fvd.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(CAST(fvd.is_liquor AS CHAR), 'n')) IN ('y', 'yes', 'true', '1')
    OR LOWER(COALESCE(CAST(fv.contains_liquor AS CHAR), 'n')) IN ('y', 'yes', 'true', '1')
    OR LOWER(COALESCE(fvd.description, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(fvd.bill_type, '')) REGEXP '{liquor_regex}'
    OR {original_voucher_liquor_text_filter}
  )
  {fy_filter_invoice}
""".strip()
            parts.append(original_food_sql)

        if {"food_voucher_original", "voucher_original"}.issubset(known_tables_lower):
            original_food_header_sql = f"""
SELECT
  'food_voucher_original' AS source_table,
  'original' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.invoice_date) AS voucher_date,
  {employee_code},
  {employee_name},
  NULL AS bill_type,
  COALESCE(v.merchant_name, v.invoice_no) AS item_description,
  CAST(fv.contains_liquor AS CHAR) AS liquor_flag,
  COALESCE(v.claimed_amount, v.total_amount) AS amount
FROM food_voucher_original fv
JOIN voucher_original v ON v.voucher_id = fv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (fv.is_deleted = 'N' OR fv.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(CAST(fv.contains_liquor AS CHAR), 'n')) IN ('y', 'yes', 'true', '1')
    OR {original_voucher_liquor_text_filter}
  )
  {fy_filter_invoice}
""".strip()
            parts.append(original_food_header_sql)

        if {"miscellaneous_voucher_detail_original", "miscellaneous_voucher_original", "voucher_original"}.issubset(
            known_tables_lower
        ):
            original_misc_sql = f"""
SELECT
  'miscellaneous_voucher_detail_original' AS source_table,
  'original' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.invoice_date) AS voucher_date,
  {employee_code},
  {employee_name},
  mvd.bill_type,
  mvd.description AS item_description,
  NULL AS liquor_flag,
  COALESCE(mvd.amount, v.claimed_amount, v.total_amount) AS amount
FROM miscellaneous_voucher_detail_original mvd
JOIN miscellaneous_voucher_original mv ON mv.miscellaneous_voucher_id = mvd.miscellaneous_voucher_id
JOIN voucher_original v ON v.voucher_id = mv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (mv.is_deleted = 'N' OR mv.is_deleted IS NULL)
  AND (mvd.is_deleted = 'N' OR mvd.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(mvd.description, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(mvd.bill_type, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(mv.voucher_particulars, '')) REGEXP '{liquor_regex}'
    OR {original_voucher_liquor_text_filter}
  )
  {fy_filter_invoice}
""".strip()
            parts.append(original_misc_sql)

        if {"hotel_voucher_detail_original", "hotel_voucher_original", "voucher_original"}.issubset(known_tables_lower):
            original_hotel_sql = f"""
SELECT
  'hotel_voucher_detail_original' AS source_table,
  'original' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.invoice_date) AS voucher_date,
  {employee_code},
  {employee_name},
  hvd.bill_type,
  hvd.description AS item_description,
  NULL AS liquor_flag,
  COALESCE(hvd.amount, v.claimed_amount, v.total_amount) AS amount
FROM hotel_voucher_detail_original hvd
JOIN hotel_voucher_original hv ON hv.hotel_voucher_id = hvd.hotel_voucher_id
JOIN voucher_original v ON v.voucher_id = hv.voucher_id
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (hv.is_deleted = 'N' OR hv.is_deleted IS NULL)
  AND (hvd.is_deleted = 'N' OR hvd.is_deleted IS NULL)
  {employee_deleted_filter}
  AND (
    LOWER(COALESCE(hvd.description, '')) REGEXP '{liquor_regex}'
    OR LOWER(COALESCE(hvd.bill_type, '')) REGEXP '{liquor_regex}'
    OR {original_voucher_liquor_text_filter}
  )
  {fy_filter_invoice}
""".strip()
            parts.append(original_hotel_sql)

        if parts:
            union_sql = "\nUNION ALL\n".join(parts)
            return f"""
SELECT *
FROM (
{union_sql}
) liquor_hits
ORDER BY voucher_date DESC, voucher_id DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        fallback_parts: list[str] = []

        if "voucher" in known_tables_lower:
            fallback_parts.append(
                f"""
SELECT
  'voucher' AS source_table,
  'submitted' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.voucher_date) AS voucher_date,
  {employee_code},
  {employee_name},
  v.voucher_description AS item_description,
  v.claimed_amount AS amount
FROM voucher v
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  {employee_deleted_filter}
  AND ({live_voucher_liquor_text_filter})
  {fy_filter_live}
""".strip()
            )

        if "voucher_draft" in known_tables_lower:
            fallback_parts.append(
                f"""
SELECT
  'voucher_draft' AS source_table,
  'draft' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.invoice_date) AS voucher_date,
  {employee_code},
  {employee_name},
  v.voucher_description AS item_description,
  v.claimed_amount AS amount
FROM voucher_draft v
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  {employee_deleted_filter}
  AND ({draft_voucher_liquor_text_filter})
  {fy_filter_invoice}
""".strip()
            )

        if "voucher_original" in known_tables_lower:
            fallback_parts.append(
                f"""
SELECT
  'voucher_original' AS source_table,
  'original' AS record_stage,
  v.voucher_id,
  v.invoice_no,
  DATE(v.invoice_date) AS voucher_date,
  {employee_code},
  {employee_name},
  v.merchant_name AS item_description,
  v.claimed_amount AS amount
FROM voucher_original v
{employee_join}
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  {employee_deleted_filter}
  AND ({original_voucher_liquor_text_filter})
  {fy_filter_invoice}
""".strip()
            )

        if fallback_parts:
            fallback_union_sql = "\nUNION ALL\n".join(fallback_parts)
            return f"""
SELECT *
FROM (
{fallback_union_sql}
) fallback_liquor_hits
ORDER BY voucher_date DESC, voucher_id DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        return None

    def _build_reference_lookup_sql(self, question: str, known_tables_lower: set[str]) -> str | None:
        lookup = _extract_lookup_request(question)
        if not lookup:
            return None

        subject = lookup["subject"]
        value = lookup["value"]
        if not value:
            return None

        escaped_value = _escape_sql_literal(value.lower())
        if subject == "country_iso" and "country" in known_tables_lower:
            country_columns = self._get_columns_lower("country")
            if {"country_name", "iso_code"}.issubset(country_columns):
                return f"""
SELECT
  c.country_name,
  c.iso_code
FROM country c
WHERE LOWER(c.country_name) LIKE '%{escaped_value}%'
   OR LOWER(c.iso_code) = '{escaped_value}'
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        if subject in {"department", "department_lookup"} and "department" in known_tables_lower:
            department_columns = self._get_columns_lower("department")
            if {"department_code", "department_name"}.issubset(department_columns):
                acronym = _acronym_from_phrase(value).lower()
                escaped_acronym = _escape_sql_literal(acronym)
                conditions = [
                    f"LOWER(d.department_name) LIKE '%{escaped_value}%'",
                    f"LOWER(d.department_code) = '{escaped_value}'",
                ]
                if escaped_acronym and escaped_acronym != escaped_value:
                    conditions.append(f"LOWER(d.department_code) = '{escaped_acronym}'")
                where_sql = "\n   OR ".join(dict.fromkeys(conditions))
                return f"""
SELECT
  d.department_code,
  d.department_name
FROM department d
WHERE {where_sql}
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        if subject == "currency":
            table_name: str | None = None
            if "currency_master" in known_tables_lower:
                table_name = "currency_master"
            elif "currency" in known_tables_lower:
                table_name = "currency"

            if table_name:
                columns = self._get_columns_lower(table_name)
                code_column = "currency_code" if "currency_code" in columns else ("code" if "code" in columns else None)
                name_column = "currency_name" if "currency_name" in columns else ("name" if "name" in columns else None)
                if code_column and name_column:
                    acronym = _acronym_from_phrase(value).lower()
                    escaped_acronym = _escape_sql_literal(acronym)
                    return f"""
SELECT
  c.{code_column},
  c.{name_column}
FROM {table_name} c
WHERE LOWER(c.{name_column}) LIKE '%{escaped_value}%'
   OR LOWER(c.{code_column}) = '{escaped_value}'
   OR LOWER(c.{code_column}) = '{escaped_acronym}'
LIMIT {SQL_DEFAULT_LIMIT}
""".strip()

        return None

    def _attempt_empty_result_recovery(
        self,
        question: str,
        sql: str,
        rows: list[dict[str, Any]],
        known_tables: set[str],
    ) -> tuple[str, list[dict[str, Any]]]:
        if rows:
            return sql, rows

        retry_sqls = self._build_empty_result_retry_sql_candidates(question, sql)
        seen = {sql.lower().strip()}
        for retry_sql in retry_sqls[:3]:
            normalized = retry_sql.lower().strip()
            if not normalized or normalized in seen:
                continue
            seen.add(normalized)
            try:
                safe_retry_sql = enforce_safe_sql(retry_sql, SQL_DEFAULT_LIMIT)
                self._validate_table_names(safe_retry_sql, known_tables)
                retry_rows = self.db_service.execute_select(safe_retry_sql)
                if retry_rows:
                    return safe_retry_sql, retry_rows
            except Exception:
                continue
        return sql, rows

    def _build_empty_result_retry_sql_candidates(self, question: str, sql: str) -> list[str]:
        candidates: list[str] = []
        alias_map = _extract_alias_table_map(sql)
        focus_term = _extract_focus_term(question)
        focus_term_lower = focus_term.lower()
        escaped_focus_term = _escape_sql_literal(focus_term_lower) if focus_term_lower else ""
        escaped_focus_acronym = _escape_sql_literal(_acronym_from_phrase(focus_term).lower()) if focus_term else ""

        for match in TEXT_EQ_PREDICATE_PATTERN.finditer(sql):
            alias = (match.group("alias") or "").strip()
            column = (match.group("column") or "").strip()
            literal = (match.group("literal") or "").strip()
            if not column or not literal:
                continue
            column_lower = column.lower()
            if column_lower in {"is_deleted", "is_active"}:
                continue
            if len(literal) <= 1 and not column_lower.endswith("_code"):
                continue

            alias_prefix = f"{alias}." if alias else ""
            ref = f"{alias_prefix}{column}"
            escaped_literal = _escape_sql_literal(literal.lower())

            table_name = alias_map.get(alias.lower()) if alias else None
            if table_name is None and len(alias_map) == 1:
                table_name = list(alias_map.values())[0]
            table_columns = self._get_columns_lower(table_name) if table_name else set()

            replacement_parts = [f"LOWER({ref}) LIKE '%{escaped_literal}%'"]
            if focus_term_lower and focus_term_lower != literal.lower():
                replacement_parts.append(f"LOWER({ref}) LIKE '%{escaped_focus_term}%'")

            if column_lower.endswith("_name"):
                sibling = f"{column_lower[:-5]}_code"
                if sibling in table_columns:
                    sibling_ref = f"{alias_prefix}{sibling}"
                    replacement_parts.append(f"LOWER({sibling_ref}) = '{escaped_literal}'")
                    if escaped_focus_acronym:
                        replacement_parts.append(f"LOWER({sibling_ref}) = '{escaped_focus_acronym}'")
            elif column_lower.endswith("_code"):
                sibling = f"{column_lower[:-5]}_name"
                if sibling in table_columns:
                    sibling_ref = f"{alias_prefix}{sibling}"
                    replacement_parts.append(f"LOWER({sibling_ref}) LIKE '%{escaped_literal}%'")
                    if focus_term_lower:
                        replacement_parts.append(f"LOWER({sibling_ref}) LIKE '%{escaped_focus_term}%'")

            replacement = "(" + " OR ".join(dict.fromkeys(replacement_parts)) + ")"
            candidate = sql[: match.start()] + replacement + sql[match.end() :]
            candidates.append(candidate)

            if focus_term_lower and focus_term_lower != literal.lower():
                focus_replacement = f"LOWER({ref}) LIKE '%{escaped_focus_term}%'"
                focus_candidate = sql[: match.start()] + focus_replacement + sql[match.end() :]
                candidates.append(focus_candidate)

        for match in TEXT_LIKE_PREDICATE_PATTERN.finditer(sql):
            alias = (match.group("alias") or "").strip()
            column = (match.group("column") or "").strip()
            literal = (match.group("literal") or "").strip()
            if not column or not literal:
                continue

            column_lower = column.lower()
            if column_lower in {"is_deleted", "is_active"}:
                continue
            if len(literal) <= 1 and not column_lower.endswith("_code"):
                continue

            alias_prefix = f"{alias}." if alias else ""
            ref = f"{alias_prefix}{column}"
            escaped_literal = _escape_sql_literal(literal.lower())

            table_name = alias_map.get(alias.lower()) if alias else None
            if table_name is None and len(alias_map) == 1:
                table_name = list(alias_map.values())[0]
            table_columns = self._get_columns_lower(table_name) if table_name else set()

            replacement_parts = [f"LOWER({ref}) LIKE '%{escaped_literal}%'"]
            if len(literal) <= 4:
                replacement_parts.append(f"LOWER({ref}) = '{escaped_literal}'")
            if focus_term_lower and focus_term_lower != literal.lower():
                replacement_parts.append(f"LOWER({ref}) LIKE '%{escaped_focus_term}%'")

            if column_lower.endswith("_name"):
                sibling = f"{column_lower[:-5]}_code"
                if sibling in table_columns:
                    sibling_ref = f"{alias_prefix}{sibling}"
                    replacement_parts.append(f"LOWER({sibling_ref}) = '{escaped_literal}'")
                    if escaped_focus_acronym:
                        replacement_parts.append(f"LOWER({sibling_ref}) = '{escaped_focus_acronym}'")
            elif column_lower.endswith("_code"):
                sibling = f"{column_lower[:-5]}_name"
                if sibling in table_columns:
                    sibling_ref = f"{alias_prefix}{sibling}"
                    replacement_parts.append(f"LOWER({sibling_ref}) LIKE '%{escaped_literal}%'")
                    if focus_term_lower:
                        replacement_parts.append(f"LOWER({sibling_ref}) LIKE '%{escaped_focus_term}%'")

            replacement = "(" + " OR ".join(dict.fromkeys(replacement_parts)) + ")"
            candidate = sql[: match.start()] + replacement + sql[match.end() :]
            candidates.append(candidate)

        return candidates

    def _get_columns_lower(self, table_name: str) -> set[str]:
        if self._merged_schema is None:
            return set()

        for current_table_name, columns in self._merged_schema.items():
            if current_table_name.lower() == table_name.lower():
                return {column.lower() for column in columns}
        return set()

    @staticmethod
    def _pick_first_existing_column(available_columns: set[str], candidates: tuple[str, ...]) -> str | None:
        for candidate in candidates:
            if candidate in available_columns:
                return candidate
        return None

    def _run_deep_search_for_high_risk_query(
        self,
        question: str,
        known_tables: set[str],
    ) -> dict[str, Any] | None:
        if not _is_high_risk_duplicate_eligibility_query(question):
            return None

        lower_tables = {table.lower() for table in known_tables}
        required_tables = {"employee", "voucher", "eligibility_rule"}
        if not required_tables.issubset(lower_tables):
            return None

        fy_filter = self._build_financial_year_sql_filter(question, "v.voucher_date")
        candidates = [
            (
                "strict_duplicate_table",
                f"""
SELECT
  e.employee_id,
  e.employee_code,
  e.employee_name,
  mgr.employee_name AS first_level_approver,
  COUNT(DISTINCT dvid.voucher_id) AS duplicate_voucher_count,
  ROUND(SUM(COALESCE(v.claimed_amount, 0)), 2) AS total_claimed_amount,
  ROUND(MAX(COALESCE(er.max_amount, 0)), 2) AS eligibility_limit
FROM duplicate_voucher_info_detail dvid
JOIN voucher v ON v.voucher_id = dvid.voucher_id
JOIN employee e ON e.employee_id = v.employee_id
LEFT JOIN employee mgr ON mgr.employee_id = e.manager_id
LEFT JOIN eligibility_rule er ON er.expense_type_id = v.expense_type_id
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)
  {fy_filter}
GROUP BY e.employee_id, e.employee_code, e.employee_name, mgr.employee_name
HAVING COUNT(DISTINCT dvid.voucher_id) > 1
   AND SUM(COALESCE(v.claimed_amount, 0)) > MAX(COALESCE(er.max_amount, 0))
ORDER BY total_claimed_amount DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip(),
            ),
            (
                "invoice_hash_duplicate_scan",
                f"""
SELECT
  e.employee_id,
  e.employee_code,
  e.employee_name,
  mgr.employee_name AS first_level_approver,
  COALESCE(NULLIF(v.hash_text, ''), NULLIF(v.invoice_no, '')) AS duplicate_key,
  COUNT(*) AS duplicate_voucher_count,
  ROUND(SUM(COALESCE(v.claimed_amount, 0)), 2) AS total_claimed_amount,
  ROUND(MAX(COALESCE(er.max_amount, 0)), 2) AS eligibility_limit
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
LEFT JOIN employee mgr ON mgr.employee_id = e.manager_id
LEFT JOIN eligibility_rule er ON er.expense_type_id = v.expense_type_id
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)
  AND COALESCE(NULLIF(v.hash_text, ''), NULLIF(v.invoice_no, '')) IS NOT NULL
  {fy_filter}
GROUP BY
  e.employee_id,
  e.employee_code,
  e.employee_name,
  mgr.employee_name,
  COALESCE(NULLIF(v.hash_text, ''), NULLIF(v.invoice_no, ''))
HAVING COUNT(*) > 1
   AND SUM(COALESCE(v.claimed_amount, 0)) > MAX(COALESCE(er.max_amount, 0))
ORDER BY total_claimed_amount DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip(),
            ),
            (
                "eligibility_breach_with_approver",
                f"""
SELECT
  e.employee_id,
  e.employee_code,
  e.employee_name,
  mgr.employee_name AS first_level_approver,
  ROUND(SUM(COALESCE(v.claimed_amount, 0)), 2) AS total_claimed_amount,
  ROUND(MAX(COALESCE(er.max_amount, 0)), 2) AS eligibility_limit
FROM voucher v
JOIN employee e ON e.employee_id = v.employee_id
LEFT JOIN employee mgr ON mgr.employee_id = e.manager_id
LEFT JOIN eligibility_rule er ON er.expense_type_id = v.expense_type_id
WHERE (v.is_deleted = 'N' OR v.is_deleted IS NULL)
  AND (e.is_deleted = 'N' OR e.is_deleted IS NULL)
  {fy_filter}
GROUP BY e.employee_id, e.employee_code, e.employee_name, mgr.employee_name
HAVING SUM(COALESCE(v.claimed_amount, 0)) > MAX(COALESCE(er.max_amount, 0))
ORDER BY total_claimed_amount DESC
LIMIT {SQL_DEFAULT_LIMIT}
""".strip(),
            ),
        ]

        last_sql = candidates[-1][1]
        for stage_name, sql in candidates:
            try:
                rows = self.db_service.execute_select(sql)
            except Exception:
                continue
            last_sql = sql
            if rows:
                answer = self._build_user_answer(question, sql, rows)
                answer = f"{answer} (Deep search stage: {stage_name}.)"
                return {
                    "success": True,
                    "message": "Query processed successfully",
                    "answer": answer,
                    "rowCount": len(rows),
                    "data": rows,
                    "sql": sql,
                }

        return {
            "success": True,
            "message": "No records found",
            "answer": (
                "I ran a deep search across duplicate mapping, invoice/hash duplicate scan, "
                "and eligibility-breach checks with first-level approvers, but found no matches in current data."
            ),
            "rowCount": 0,
            "data": [],
            "sql": last_sql,
        }

    def _validate_table_names(self, sql: str, known_tables: set[str]) -> None:
        if not known_tables:
            return

        known_by_lower = {table.lower(): table for table in known_tables}
        cte_names = _extract_cte_names(sql)
        unknown: set[str] = set()
        for token in _extract_table_refs(sql):
            candidate = token.split(".")[-1].strip("`\"[]").lower()
            if candidate and candidate not in known_by_lower and candidate not in cte_names:
                unknown.add(candidate)

        if unknown:
            available = ", ".join(sorted(known_tables)[:20])
            bad = ", ".join(sorted(unknown))
            raise ValueError(
                f"Unknown table(s) referenced: {bad}. Use only available tables: {available}."
            )

    def _autocorrect_table_names(self, sql: str, known_tables: set[str]) -> str:
        if not sql or not known_tables:
            return sql

        corrected_sql = sql
        known_by_lower = {table.lower(): table for table in known_tables}
        cte_names = _extract_cte_names(sql)
        explicit_map = {
            "expense_type": "expense_type_master",
            "expense_types": "expense_type_master",
            "employee_master": "employee",
            "voucher_master": "voucher",
        }

        for token in _extract_table_refs(sql):
            raw_candidate = token.split(".")[-1].strip("`\"[]")
            candidate = raw_candidate.lower()
            if not candidate or candidate in known_by_lower or candidate in cte_names:
                continue

            replacement = None
            if candidate in explicit_map and explicit_map[candidate].lower() in known_by_lower:
                replacement = known_by_lower[explicit_map[candidate].lower()]
            else:
                closest = difflib.get_close_matches(candidate, list(known_by_lower.keys()), n=1, cutoff=0.72)
                if closest:
                    replacement = known_by_lower[closest[0]]

            if not replacement:
                continue

            pattern = re.compile(
                rf"(?i)\b(from|join)\s+([`\"\[]?){re.escape(raw_candidate)}([`\"\]]?)\b"
            )
            corrected_sql = pattern.sub(rf"\1 {replacement}", corrected_sql)

        return corrected_sql

    @staticmethod
    def _build_sql_error_hint(error: Exception, known_tables: set[str]) -> str:
        base = _trim(str(error), 260)
        lowered_error = base.lower()
        syntax_hint = ""
        if "date('now" in lowered_error or "strftime(" in lowered_error or "sqlite" in lowered_error:
            syntax_hint = " Use MySQL syntax only (CURDATE, DATE_SUB, YEAR, QUARTER)."
        if not known_tables:
            return f"{base}{syntax_hint}"
        available = ", ".join(sorted(known_tables)[:35])
        return f"{base}{syntax_hint} Available tables: {available}"

    @staticmethod
    def _is_context_overflow(exc: Exception) -> bool:
        text = str(exc).lower()
        return (
            "context size" in text
            or "maximum context length" in text
            or "too many tokens" in text
            or "exceeds the available context size" in text
        )


def _trim(text: str, max_len: int) -> str:
    normalized = " ".join((text or "").split())
    return normalized[:max_len]


def _value_to_text(value: Any) -> str:
    if value is None:
        return "-"
    return str(value)


def _pick_label_column(columns: list[str]) -> str | None:
    priorities = (
        "employee_name",
        "name",
        "employee",
        "manager",
        "voucher_no",
        "voucher_number",
        "code",
        "id",
    )
    lowered = {column.lower(): column for column in columns}
    for token in priorities:
        for key, original in lowered.items():
            if token in key:
                return original
    return columns[0] if columns else None


def _pick_metric_column(columns: list[str]) -> str | None:
    priorities = (
        "amount",
        "total",
        "count",
        "eligible",
        "consumed",
        "limit",
        "date",
    )
    lowered = {column.lower(): column for column in columns}
    for token in priorities:
        for key, original in lowered.items():
            if token in key:
                return original
    if len(columns) > 1:
        return columns[1]
    return None


WORD_PATTERN = re.compile(r"[a-zA-Z_]{3,}")

INTENT_TOKEN_GROUPS: dict[str, tuple[str, ...]] = {
    "voucher": (
        "voucher",
        "conveyance_voucher",
        "food_voucher",
        "hotel_voucher",
        "miscellaneous_voucher",
        "voucher_workflow",
    ),
    "duplicate": ("duplicate_voucher_info", "duplicate_voucher_info_detail"),
    "eligibility": (
        "eligibility_consumption",
        "eligibility_rule",
        "eligibility_factor",
        "eligibility_period",
    ),
    "employee": (
        "employee",
        "employee_role_mapping",
        "employee_workflow_role_mapping",
    ),
    "manager": ("manager_assistant_bill_access_mapper", "employee"),
    "trip": ("trip", "trip_employee_mapping"),
    "analytics": ("grade", "expense_type_master", "employee", "voucher"),
    # ADDED: item/detail tables for line-item content queries
    "item": (
        "voucher_item",
        "voucher_detail",
        "bill_item",
        "bill_detail",
        "food_voucher_item",
        "food_voucher_detail",
        "expense_item",
        "expense_detail",
        "invoice_item",
        "invoice_detail",
    ),
}

INTENT_KEYWORD_MAP: dict[str, tuple[str, ...]] = {
    "voucher": ("voucher", "bill", "expense", "claim", "invoice"),
    "duplicate": ("duplicate", "duplicates", "repeat", "repeated"),
    "eligibility": ("eligibility", "eligible", "limit", "exceed", "exceeding"),
    "employee": ("employee", "employees", "staff"),
    "manager": ("manager", "approver", "approval", "hierarchy", "reporting"),
    "trip": ("trip", "travel"),
    "analytics": ("grade", "grade-wise", "grade wise", "expense-wise", "expense wise", "expense type", "quarter"),
    # ADDED: item/description intent so voucher line-item tables are included in schema
    "item": ("item", "items", "description", "details", "liquor", "alcohol", "food", "contain", "containing"),
}

CORE_TABLES = {
    "employee",
    "voucher",
    "voucher_workflow",
    "duplicate_voucher_info",
    "duplicate_voucher_info_detail",
    "eligibility_consumption",
    "eligibility_rule",
    "manager_assistant_bill_access_mapper",
}


def _extract_keywords(text: str) -> set[str]:
    words = {word.lower() for word in WORD_PATTERN.findall(text or "")}
    stop_words = {
        "the", "and", "for", "with", "from", "that", "this", "show",
        "list", "down", "have", "their", "your", "about", "who", "are",
        "was", "were", "into", "what",
    }
    return {word for word in words if word not in stop_words}


def _extract_intent_tokens(text: str) -> set[str]:
    lowered = (text or "").lower()
    tokens: set[str] = set()
    for intent, keywords in INTENT_KEYWORD_MAP.items():
        if any(keyword in lowered for keyword in keywords):
            tokens.update(INTENT_TOKEN_GROUPS.get(intent, ()))
    return tokens


def _is_core_table(table_name: str) -> bool:
    return table_name.lower() in CORE_TABLES


def _extract_financial_year_range(question: str) -> tuple[str | None, str | None]:
    lowered = (question or "").lower()
    match = re.search(
        r"(?:fy|financial\s*year)\s*(\d{4})\s*[-/]\s*(\d{2,4})",
        lowered,
        flags=re.IGNORECASE,
    )
    if match:
        start_year = int(match.group(1))
        end_token = match.group(2)
        if len(end_token) == 2:
            end_year = int(str(start_year)[:2] + end_token)
        else:
            end_year = int(end_token)
        return f"{start_year:04d}-04-01", f"{end_year:04d}-03-31"

    if "current financial year" in lowered or "current fy" in lowered:
        today = date.today()
        if today.month >= 4:
            start_year = today.year
        else:
            start_year = today.year - 1
        return f"{start_year:04d}-04-01", f"{start_year + 1:04d}-03-31"

    return None, None


DATE_TOKEN_PATTERN = re.compile(r"(?<!\d)(\d{1,4}[/-]\d{1,2}[/-]\d{2,4})(?!\d)")


def _extract_explicit_date_range(question: str) -> tuple[str | None, str | None]:
    tokens = DATE_TOKEN_PATTERN.findall(question or "")
    parsed_dates = [_parse_human_date_token(token) for token in tokens]
    normalized_dates = [value for value in parsed_dates if value is not None]
    if len(normalized_dates) < 2:
        return None, None

    start = normalized_dates[0]
    end = normalized_dates[1]
    if end < start:
        start, end = end, start
    return start.isoformat(), end.isoformat()


def _parse_human_date_token(token: str) -> date | None:
    normalized = (token or "").strip().replace("/", "-")
    parts = normalized.split("-")
    if len(parts) != 3:
        return None

    try:
        first = int(parts[0])
        second = int(parts[1])
        third = int(parts[2])
    except ValueError:
        return None

    if len(parts[0]) == 4:
        year, month, day = first, second, third
    else:
        day, month, year = first, second, third
        if year < 100:
            year += 2000

    try:
        return date(year, month, day)
    except ValueError:
        return None


def _is_high_risk_duplicate_eligibility_query(question: str) -> bool:
    lowered = (question or "").lower()
    duplicate_intent = _has_duplicate_submission_intent(lowered)
    eligibility_intent = any(
        token in lowered for token in ("eligibility", "eligible", "limit", "exceed", "exceeding")
    )
    employee_intent = "employee" in lowered
    approver_intent = any(token in lowered for token in ("approver", "manager", "first level"))
    voucher_intent = any(token in lowered for token in ("voucher", "bill", "invoice", "expense"))
    return duplicate_intent and eligibility_intent and employee_intent and approver_intent and voucher_intent


def _has_duplicate_submission_intent(text: str) -> bool:
    lowered = (text or "").lower()
    explicit_tokens = (
        "duplicate", "duplicates", "repeat", "repeated", "repeatedly",
        "same bill", "same bills", "same voucher", "same vouchers",
        "same invoice", "same invoices", "habitual offender", "habitual offenders",
    )
    if any(token in lowered for token in explicit_tokens):
        return True

    has_same = "same" in lowered
    has_doc_keyword = any(
        token in lowered for token in ("bill", "bills", "voucher", "vouchers", "invoice", "invoices", "expense")
    )
    has_repeat_phrase = any(token in lowered for token in ("again and again", "multiple times", "many times"))
    return (has_same and has_doc_keyword) or has_repeat_phrase


def _has_liquor_bill_intent(text: str) -> bool:
    lowered = (text or "").lower()
    has_liquor = any(
        token in lowered
        for token in (
            "liquor",
            "liqour",
            "alcohol",
            "alcoholic",
            "booze",
            "wine",
            "beer",
            "whisky",
            "whiskey",
            "vodka",
            "rum",
            "gin",
            "cocktail",
        )
    )
    has_bill_context = any(
        token in lowered
        for token in ("bill", "bills", "voucher", "vouchers", "expense", "expenses", "record", "records", "food")
    )
    return has_liquor and has_bill_context


TABLE_REF_PATTERN = re.compile(
    r"\b(?:from|join)\s+([`\"\[]?[A-Za-z0-9_$.]+[`\"\]]?)",
    flags=re.IGNORECASE,
)

TABLE_ALIAS_PATTERN = re.compile(
    r"\b(?:from|join)\s+([`\"\[]?[A-Za-z0-9_$.]+[`\"\]]?)"
    r"(?:\s+(?:as\s+)?([A-Za-z_][A-Za-z0-9_]*))?",
    flags=re.IGNORECASE,
)

TEXT_EQ_PREDICATE_PATTERN = re.compile(
    r"(?i)(?P<alias>[A-Za-z_][A-Za-z0-9_]*)?\s*\.?\s*(?P<column>[A-Za-z_][A-Za-z0-9_]*)\s*=\s*'(?P<literal>[^']+)'"
)

TEXT_LIKE_PREDICATE_PATTERN = re.compile(
    r"(?i)(?:LOWER\(\s*)?(?P<alias>[A-Za-z_][A-Za-z0-9_]*)?\s*\.?\s*(?P<column>[A-Za-z_][A-Za-z0-9_]*)\s*\)?\s+LIKE\s+'%(?P<literal>[^']+)%'"
)

LOOKUP_REQUEST_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    (
        "country_iso",
        re.compile(
            r"\b(?:country\s+)?iso(?:\s+code)?\s+(?:of|for)\s+(?P<value>.+)$",
            flags=re.IGNORECASE,
        ),
    ),
    (
        "country_iso",
        re.compile(r"\bcountry\s+code\s+(?:of|for)\s+(?P<value>.+)$", flags=re.IGNORECASE),
    ),
    (
        "department",
        re.compile(r"\bdepartment\s+code\s+(?:of|for)\s+(?P<value>.+)$", flags=re.IGNORECASE),
    ),
    (
        "department_lookup",
        re.compile(r"\bdepartment(?:\s+name)?\s+(?:of|for)\s+(?P<value>.+)$", flags=re.IGNORECASE),
    ),
    (
        "department_lookup",
        re.compile(r"\bshow\s+department\s+(?P<value>.+)$", flags=re.IGNORECASE),
    ),
    (
        "currency",
        re.compile(r"\bcurrency(?:\s+code)?\s+(?:of|for)\s+(?P<value>.+)$", flags=re.IGNORECASE),
    ),
)

GREETING_PATTERN = re.compile(
    r"^\s*(hi|hey|hello|hii|yo|good\s+morning|good\s+afternoon|good\s+evening)\b",
    flags=re.IGNORECASE,
)


def _extract_table_refs(sql: str) -> list[str]:
    return [match.strip() for match in TABLE_REF_PATTERN.findall(sql or "")]


def _extract_alias_table_map(sql: str) -> dict[str, str]:
    mapping: dict[str, str] = {}
    for match in TABLE_ALIAS_PATTERN.finditer(sql or ""):
        table_name = match.group(1).strip("`\"[]").lower()
        alias = (match.group(2) or "").strip().lower()
        if alias:
            mapping[alias] = table_name
    return mapping


def _extract_lookup_request(question: str) -> dict[str, str] | None:
    text = " ".join((question or "").split()).strip().strip("?.")
    if not text:
        return None
    for subject, pattern in LOOKUP_REQUEST_PATTERNS:
        match = pattern.search(text)
        if match:
            value = (match.group("value") or "").strip(" '\"")
            if value:
                return {"subject": subject, "value": value}
    return None


def _extract_focus_term(question: str) -> str:
    text = " ".join((question or "").split()).strip().strip("?.")
    quoted = re.findall(r"'([^']+)'|\"([^\"]+)\"", text)
    for left, right in quoted:
        candidate = (left or right or "").strip()
        if candidate:
            return candidate

    of_for = re.search(r"\b(?:of|for)\s+([A-Za-z][A-Za-z0-9\s._-]{1,80})$", text, flags=re.IGNORECASE)
    if of_for:
        return of_for.group(1).strip(" .")

    return text


def _acronym_from_phrase(value: str) -> str:
    words = re.findall(r"[A-Za-z]+", value or "")
    if not words:
        return ""
    if len(words) == 1 and len(words[0]) <= 5:
        return words[0].upper()
    if len(words) == 2 and len(words[0]) <= 3:
        return (words[0] + words[1][0]).upper()
    acronym = "".join(word[0] for word in words[:5]).upper()
    return acronym


def _escape_sql_literal(value: str) -> str:
    return (value or "").replace("\\", "\\\\").replace("'", "''")


def _extract_employee_search_term(question: str) -> str | None:
    text = " ".join((question or "").split()).strip().strip("?.")
    if not text:
        return None

    patterns = (
        r"\bemployee\s*[-:=]?\s*([A-Za-z0-9_.@-]{2,50}(?:\s+[A-Za-z0-9_.@-]{2,50}){0,2})$",
        r"\bemployee\s+(?:name|code)?\s*[-:=]?\s*([A-Za-z0-9_.@-]{2,50}(?:\s+[A-Za-z0-9_.@-]{2,50}){0,2})",
        r"\bof\s+employee\s+([A-Za-z0-9_.@-]{2,50}(?:\s+[A-Za-z0-9_.@-]{2,50}){0,2})",
    )
    for pattern in patterns:
        match = re.search(pattern, text, flags=re.IGNORECASE)
        if match:
            term = match.group(1).strip(" -:,.")
            if term and term.lower() not in {"name", "code", "employee"}:
                return term

    # Fallback: take last phrase after "of" or "for" if user asks employee-centric query.
    if "employee" in text.lower():
        fallback = re.search(r"\b(?:of|for)\s+([A-Za-z0-9_.@-]{2,50}(?:\s+[A-Za-z0-9_.@-]{2,50}){0,2})$", text)
        if fallback:
            term = fallback.group(1).strip(" -:,.")
            if term and term.lower() not in {"employee", "employees", "food", "expense", "expenses", "bill", "bills"}:
                return term

    return None


def _build_employee_filter_clause(question: str, alias: str) -> str:
    term = _extract_employee_search_term(question)
    if not term:
        return "1 = 1"

    escaped = _escape_sql_literal(term.lower())
    acronym = _escape_sql_literal(_acronym_from_phrase(term).lower())
    conditions = [
        f"LOWER({alias}.employee_name) LIKE '%{escaped}%'",
        f"LOWER({alias}.employee_code) = '{escaped}'",
    ]
    if acronym and acronym != escaped:
        conditions.append(f"LOWER({alias}.employee_code) = '{acronym}'")
    return "(" + " OR ".join(dict.fromkeys(conditions)) + ")"


def _extract_cte_names(sql: str) -> set[str]:
    names: set[str] = set()
    for match in re.finditer(r"(?i)(?:\bwith\b|,)\s*([A-Za-z_][A-Za-z0-9_]*)\s+as\s*\(", sql or ""):
        names.add(match.group(1).lower())
    return names


def _normalize_to_mysql_sql(raw_sql: str) -> str:
    sql = (raw_sql or "").strip()
    if not sql:
        return sql

    replacements = [
        (r"(?i)\bdate\s*\(\s*'now'\s*\)", "CURDATE()"),
        (r"(?i)\bdatetime\s*\(\s*'now'\s*\)", "NOW()"),
        (
            r"(?i)\bdate\s*\(\s*'now'\s*,\s*'-\s*(\d+)\s+day[s]?\s*'\s*\)",
            r"DATE_SUB(CURDATE(), INTERVAL \1 DAY)",
        ),
        (
            r"(?i)\bdate\s*\(\s*'now'\s*,\s*'-\s*(\d+)\s+week[s]?\s*'\s*\)",
            r"DATE_SUB(CURDATE(), INTERVAL \1 WEEK)",
        ),
        (
            r"(?i)\bdate\s*\(\s*'now'\s*,\s*'-\s*(\d+)\s+month[s]?\s*'\s*\)",
            r"DATE_SUB(CURDATE(), INTERVAL \1 MONTH)",
        ),
        (
            r"(?i)\bdate\s*\(\s*'now'\s*,\s*'-\s*(\d+)\s+year[s]?\s*'\s*\)",
            r"DATE_SUB(CURDATE(), INTERVAL \1 YEAR)",
        ),
    ]

    normalized = sql
    for pattern, replacement in replacements:
        normalized = re.sub(pattern, replacement, normalized)

    return normalized


def _is_greeting_query(question: str) -> bool:
    text = (question or "").strip().lower()
    if not text:
        return False
    if GREETING_PATTERN.match(text):
        return True
    return text in {"hi", "hey", "hello", "hii", "yo"}
