import re
from pathlib import Path


TABLE_PATTERN = re.compile(r'@Table\s*\(\s*name\s*=\s*"([^"]+)"', flags=re.IGNORECASE)
COLUMN_PATTERN = re.compile(r'@Column\s*\(\s*name\s*=\s*"([^"]+)"', flags=re.IGNORECASE)
JOIN_COLUMN_PATTERN = re.compile(r'@JoinColumn\s*\(\s*name\s*=\s*"([^"]+)"', flags=re.IGNORECASE)


def parse_java_model_schema(model_dir: Path) -> dict[str, set[str]]:
    schema: dict[str, set[str]] = {}
    if not model_dir.exists():
        return schema

    for file_path in model_dir.glob("*.java"):
        try:
            content = file_path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue

        table_match = TABLE_PATTERN.search(content)
        if not table_match:
            continue

        table_name = table_match.group(1).strip()
        if not table_name:
            continue

        columns = set(COLUMN_PATTERN.findall(content))
        columns.update(JOIN_COLUMN_PATTERN.findall(content))
        schema.setdefault(table_name, set()).update(c.strip() for c in columns if c.strip())

    return schema


def merge_schemas(
    java_schema: dict[str, set[str]],
    db_schema: dict[str, list[str]],
) -> dict[str, list[str]]:
    merged: dict[str, list[str]] = {}
    # Prefer live DB metadata as source of truth to avoid suggesting
    # model tables that do not physically exist in the tenant DB.
    all_tables = set(db_schema.keys()) if db_schema else set(java_schema.keys())

    for table in sorted(all_tables):
        java_columns = java_schema.get(table, set())
        db_columns = set(db_schema.get(table, []))
        merged_columns = sorted(java_columns | db_columns)
        merged[table] = merged_columns

    return merged


def format_schema_for_prompt(
    merged_schema: dict[str, list[str]],
    table_limit: int,
    columns_per_table: int,
    char_limit: int,
) -> str:
    lines: list[str] = []
    table_count = 0

    for table_name, columns in merged_schema.items():
        if table_count >= table_limit:
            break

        sliced_cols = columns[:columns_per_table]
        col_text = ", ".join(sliced_cols)
        if len(columns) > columns_per_table:
            col_text += ", ..."

        lines.append(f"TABLE {table_name} ({col_text})")
        table_count += 1

        if sum(len(line) + 1 for line in lines) >= char_limit:
            break

    lines.extend(_build_business_hints(lines))

    formatted = "\n".join(lines).strip()
    if len(formatted) > char_limit:
        return formatted[: char_limit - 40] + "\n... schema truncated ..."
    return formatted


def _build_business_hints(schema_lines: list[str]) -> list[str]:
    schema_text = " ".join(schema_lines).lower()

    def has_any(*keywords: str) -> bool:
        return any(keyword in schema_text for keyword in keywords)

    hints = ["", "BUSINESS_HINTS:"]
    hints.append(
        "- Employees exceeding eligibility limits: "
        + ("Use eligibility/consumption tables and compare consumed vs allowed amounts"
           if has_any("eligibility", "consumption", "limit")
           else "Use relevant employee, rule, and amount columns")
    )
    hints.append(
        "- Duplicate bill submissions: "
        + ("Use duplicate/invoice/hash tables and invoice fields"
           if has_any("duplicate", "invoice", "hash")
           else "Use voucher number/date/merchant/hash overlap checks")
    )
    hints.append(
        "- Reporting hierarchy (employee -> manager): "
        + ("Use employee.manager_id-style joins or equivalent mapping tables"
           if has_any("manager", "employee")
           else "Use reporting relationship columns where available")
    )
    hints.append(
        "- Financial year filtering: Use Apr 1 to Mar 31 unless user specifies different dates."
    )
    return hints
