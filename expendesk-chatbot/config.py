import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import find_dotenv, load_dotenv

load_dotenv(find_dotenv(".env"), override=True)


def _as_int(name: str, default: int) -> int:
    value = os.getenv(name, str(default)).strip()
    try:
        return int(value)
    except ValueError:
        return default


def _as_float(name: str, default: float) -> float:
    value = os.getenv(name, str(default)).strip()
    try:
        return float(value)
    except ValueError:
        return default


def _as_bool(name: str, default: bool) -> bool:
    value = os.getenv(name, "true" if default else "false").strip().lower()
    return value in {"1", "true", "yes", "y", "on"}


@dataclass(frozen=True)
class Settings:
    host: str = os.getenv("CHATBOT_HOST", "0.0.0.0")
    port: int = _as_int("CHATBOT_PORT", 8500)

    db_host: str = os.getenv("CHATBOT_DB_HOST", "localhost")
    db_port: int = _as_int("CHATBOT_DB_PORT", 3306)
    db_user: str = os.getenv("CHATBOT_DB_USER", "root")
    db_password: str = os.getenv("CHATBOT_DB_PASSWORD", "")
    db_name: str = os.getenv("CHATBOT_DB_NAME", "")
    uploads_dir: Path = Path(os.getenv("CHATBOT_UPLOADS_DIR", "uploads"))
    auto_bootstrap_from_uploads: bool = _as_bool("CHATBOT_AUTO_BOOTSTRAP_FROM_UPLOADS", False)

    llm_chat_url: str = os.getenv(
        "CHATBOT_LLM_CHAT_URL",
        "http://localhost:1234/v1/chat/completions",
    )
    llm_models_url: str = os.getenv(
        "CHATBOT_LLM_MODELS_URL",
        "http://localhost:1234/v1/models",
    )
    # CHANGED: updated default model from google/gemma-3-1b to defog/sqlcoder-7b-2
    llm_model: str = os.getenv("CHATBOT_LLM_MODEL", "defog/sqlcoder-7b-2")
    llm_temperature: float = _as_float("CHATBOT_LLM_TEMPERATURE", 0.1)
    llm_timeout_seconds: int = _as_int("CHATBOT_LLM_TIMEOUT_SECONDS", 60)

    sql_result_limit: int = _as_int("CHATBOT_SQL_RESULT_LIMIT", 100)
    sql_timeout_seconds: int = _as_int("CHATBOT_SQL_TIMEOUT_SECONDS", 12)
    schema_table_limit: int = _as_int("CHATBOT_SCHEMA_TABLE_LIMIT", 18)
    schema_columns_per_table: int = _as_int("CHATBOT_SCHEMA_COLUMNS_PER_TABLE", 10)
    schema_char_limit: int = _as_int("CHATBOT_SCHEMA_CHAR_LIMIT", 3500)


settings = Settings()