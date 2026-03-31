from contextlib import contextmanager
from datetime import date, datetime
from decimal import Decimal
from typing import Any

import pymysql
from pymysql.cursors import DictCursor

from config import settings


class DatabaseService:
    def __init__(self) -> None:
        if not settings.db_name:
            raise RuntimeError("CHATBOT_DB_NAME is required in environment.")

    @contextmanager
    def _connection(self):
        conn = pymysql.connect(
            host=settings.db_host,
            port=settings.db_port,
            user=settings.db_user,
            password=settings.db_password,
            database=settings.db_name,
            cursorclass=DictCursor,
            autocommit=True,
            connect_timeout=8,
            read_timeout=settings.sql_timeout_seconds,
            write_timeout=settings.sql_timeout_seconds,
        )
        try:
            yield conn
        finally:
            conn.close()

    def fetch_db_schema(
        self,
        table_limit: int,
        columns_per_table: int,
    ) -> dict[str, list[str]]:
        sql = """
            SELECT table_name, column_name
            FROM information_schema.columns
            WHERE table_schema = %s
            ORDER BY table_name, ordinal_position
        """
        output: dict[str, list[str]] = {}

        with self._connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute(sql, (settings.db_name,))
                rows = cursor.fetchall()

        for row in rows:
            table_name = row.get("table_name")
            column_name = row.get("column_name")
            if not table_name or not column_name:
                continue

            if table_name not in output:
                if len(output) >= table_limit:
                    continue
                output[table_name] = []

            if len(output[table_name]) < columns_per_table:
                output[table_name].append(column_name)
        return output

    def execute_select(self, sql: str) -> list[dict[str, Any]]:
        with self._connection() as conn:
            with conn.cursor() as cursor:
                self._apply_statement_timeout(cursor)
                cursor.execute(sql)
                rows = cursor.fetchall()
        return [self._json_safe_row(row) for row in rows]

    def execute_statement(self, sql: str) -> None:
        with self._connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute(sql)

    def _apply_statement_timeout(self, cursor) -> None:
        timeout_ms = max(1000, settings.sql_timeout_seconds * 1000)
        try:
            cursor.execute("SET SESSION MAX_EXECUTION_TIME = %s", (timeout_ms,))
        except Exception:
            # Some MariaDB setups do not support this variable; read_timeout still protects us.
            pass

    def _json_safe_row(self, row: dict[str, Any]) -> dict[str, Any]:
        safe: dict[str, Any] = {}
        for key, value in row.items():
            if isinstance(value, Decimal):
                safe[key] = float(value)
            elif isinstance(value, (datetime, date)):
                safe[key] = value.isoformat()
            else:
                safe[key] = value
        return safe
