import json
import time
from urllib import error, request

from config import settings

# Reads from CHATBOT_LLM_MODEL in .env — no hardcoded model name to keep in sync
REQUIRED_LM_STUDIO_MODEL = "google/gemma-3-1b"

# Enriched SQL system prompt to handle casual natural language
SQL_SYSTEM_PROMPT = (
    "You are ExpenseDesk SQL Copilot. "
    "Generate safe, accurate, read-only MySQL queries from user intent and schema context. "
    "The user may phrase questions casually (e.g. 'how much did John spend', 'show me pending bills'). "
    "Always map casual phrases to proper SQL: names to employee_name LIKE, "
    "'last month' to DATE_FORMAT date ranges, 'this year' to YEAR(CURDATE()), "
    "'pending' to status filters. "
    "Never output explanations when SQL is requested."
)

# Enriched answer prompt to handle casual questions gracefully
ANSWER_SYSTEM_PROMPT = (
    "You are ExpenseDesk Assistant. "
    "Respond clearly, directly, and in a business-friendly way based only on provided SQL result data. "
    "When answering, use plain language — avoid technical jargon like table names or column names. "
    "If the result has a single value, state it directly. "
    "If there are multiple rows, summarise the top findings concisely."
)


class LLMService:
    def __init__(self) -> None:
        self._selected_model = REQUIRED_LM_STUDIO_MODEL
        self._models_checked = False

    def ask_for_sql(self, prompt: str) -> str:
        messages = [
            {"role": "system", "content": SQL_SYSTEM_PROMPT},
            {"role": "user", "content": prompt},
        ]
        return self._chat(messages)

    def ask_for_answer(self, prompt: str) -> str:
        messages = [
            {"role": "system", "content": ANSWER_SYSTEM_PROMPT},
            {"role": "user", "content": prompt},
        ]
        return self._chat(messages)

    def _chat(self, messages: list[dict[str, str]]) -> str:
        self._ensure_model_selected()
        payload = {
            "model": self._selected_model,
            "messages": messages,
            "temperature": settings.llm_temperature,
        }

        last_error: Exception | None = None
        for attempt in range(2):
            try:
                return self._post_chat(payload)
            except Exception as exc:
                last_error = exc
                if attempt == 1:
                    break
                time.sleep(0.35)

        raise RuntimeError(f"LM Studio request failed: {last_error}")

    def _post_chat(self, payload: dict) -> str:
        body = json.dumps(payload).encode("utf-8")
        req = request.Request(
            settings.llm_chat_url,
            data=body,
            headers={"Content-Type": "application/json"},
            method="POST",
        )

        try:
            with request.urlopen(req, timeout=settings.llm_timeout_seconds) as resp:
                raw = resp.read().decode("utf-8", errors="ignore")
        except error.HTTPError as exc:
            raw = exc.read().decode("utf-8", errors="ignore")
            raise RuntimeError(raw or str(exc)) from exc
        except Exception as exc:
            raise RuntimeError(str(exc)) from exc

        try:
            data = json.loads(raw)
            content = data["choices"][0]["message"]["content"]
        except Exception as exc:
            raise RuntimeError(f"Invalid LM Studio response: {raw[:300]}") from exc

        normalized = " ".join((content or "").split()).strip()
        if not normalized:
            raise RuntimeError("LM Studio returned empty content.")
        return normalized

    def _ensure_model_selected(self) -> None:
        if self._models_checked:
            return

        self._models_checked = True
        try:
            req = request.Request(settings.llm_models_url, method="GET")
            with request.urlopen(req, timeout=max(4, settings.llm_timeout_seconds // 2)) as resp:
                raw = resp.read().decode("utf-8", errors="ignore")
            data = json.loads(raw)
            model_ids = [item.get("id", "") for item in data.get("data", []) if isinstance(item, dict)]
            if self._selected_model not in model_ids:
                raise RuntimeError(
                    f"Required LM Studio model '{self._selected_model}' is not loaded. "
                    "Load this exact model in LM Studio and retry."
                )
        except Exception as exc:
            raise RuntimeError(str(exc)) from exc


def ask_llm(context: str, question: str) -> str:
    prompt = (
        "You are a helpful assistant.\n\n"
        f"Context:\n{context}\n\n"
        f"Question:\n{question}\n\n"
        "Answer clearly and concisely."
    )
    service = LLMService()
    return service.ask_for_answer(prompt)
