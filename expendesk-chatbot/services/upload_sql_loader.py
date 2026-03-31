from pathlib import Path
import re
from typing import Any

from config import settings
from services.db_service import DatabaseService

IMPORT_KEYWORDS = (
    "create table",
    "insert into",
    "alter table",
    "create database",
    "drop table",
    "truncate table",
)

BLOCK_COMMENT_PATTERN = re.compile(r"/\*.*?\*/", flags=re.DOTALL)
LINE_COMMENT_PATTERN = re.compile(r"^\s*(--|#).*$", flags=re.MULTILINE)


class SQLUploadBootstrapper:
    def __init__(self, db_service: DatabaseService | None = None) -> None:
        self.db_service = db_service or DatabaseService()

    def bootstrap_latest_sql_file(self) -> dict[str, Any]:
        sql_file = self._find_latest_sql_file(settings.uploads_dir)
        if sql_file is None:
            return {
                "success": True,
                "message": "No SQL file found in uploads; skipped bootstrap.",
                "executedStatements": 0,
                "file": None,
            }

        try:
            script = sql_file.read_text(encoding="utf-8", errors="ignore")
        except OSError as exc:
            return {
                "success": False,
                "message": f"Unable to read SQL file: {exc}",
                "executedStatements": 0,
                "file": str(sql_file),
            }

        normalized = script.lower()
        if not any(keyword in normalized for keyword in IMPORT_KEYWORDS):
            return {
                "success": True,
                "message": (
                    "SQL file detected, but it looks like a query file (no CREATE/INSERT statements). "
                    "Skipped bootstrap."
                ),
                "executedStatements": 0,
                "file": str(sql_file),
            }

        statements = _split_sql_statements(script)
        if not statements:
            return {
                "success": True,
                "message": "SQL file parsed but no executable statements found.",
                "executedStatements": 0,
                "file": str(sql_file),
            }

        executed = 0
        for statement in statements:
            cleaned = statement.strip()
            if not cleaned:
                continue
            self.db_service.execute_statement(cleaned)
            executed += 1

        return {
            "success": True,
            "message": "SQL bootstrap completed from uploads.",
            "executedStatements": executed,
            "file": str(sql_file),
        }

    @staticmethod
    def _find_latest_sql_file(directory: Path) -> Path | None:
        if not directory.exists() or not directory.is_dir():
            return None

        sql_files = [path for path in directory.glob("*.sql") if path.is_file()]
        if not sql_files:
            return None

        sql_files.sort(key=lambda item: item.stat().st_mtime, reverse=True)
        return sql_files[0]


def _split_sql_statements(script: str) -> list[str]:
    without_block_comments = BLOCK_COMMENT_PATTERN.sub(" ", script or "")
    without_line_comments = LINE_COMMENT_PATTERN.sub("", without_block_comments)

    statements: list[str] = []
    buffer: list[str] = []
    in_single = False
    in_double = False
    escaped = False

    for ch in without_line_comments:
        if escaped:
            buffer.append(ch)
            escaped = False
            continue

        if ch == "\\":
            buffer.append(ch)
            escaped = True
            continue

        if ch == "'" and not in_double:
            in_single = not in_single
            buffer.append(ch)
            continue

        if ch == '"' and not in_single:
            in_double = not in_double
            buffer.append(ch)
            continue

        if ch == ";" and not in_single and not in_double:
            candidate = "".join(buffer).strip()
            if candidate:
                statements.append(candidate)
            buffer = []
            continue

        buffer.append(ch)

    tail = "".join(buffer).strip()
    if tail:
        statements.append(tail)
    return statements
