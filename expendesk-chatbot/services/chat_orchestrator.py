import traceback
from typing import Any

from models.request_response import AskResponse
from services.sql_chat_pipeline import SQLChatPipeline
from services.rag_pipeline import ask_rag, is_bill_content_question


QUERY_FLOW_STEPS = [
    "User",
    "Chatbot",
    "Backend (logic)",
    "MySQL",
    "Backend",
    "Chatbot",
    "User",
]

RAG_FLOW_STEPS = [
    "User",
    "Chatbot",
    "Backend (bill content check)",
    "Vector Store",
    "LLM",
    "Chatbot",
    "User",
]


class ChatOrchestrator:
    def __init__(self, pipeline: SQLChatPipeline) -> None:
        self.pipeline = pipeline

    def execute(self, question: str, show_sql: bool, history_payload: list[dict[str, Any]]) -> AskResponse:

        # ADDED: route bill-content questions to RAG pipeline instead of SQL
        if is_bill_content_question(question):
            return self._execute_rag(question)

        return self._execute_sql(question, show_sql, history_payload)

    def _execute_rag(self, question: str) -> AskResponse:
        """Answer questions about what items are inside uploaded bills."""
        try:
            print(f"[Orchestrator] RAG route for: {question!r}")
            answer = ask_rag(question)
            return AskResponse(
                success=True,
                message="Bill content search completed",
                answer=answer,
                sql=None,
                rowCount=0,
                data=[],
                flow=RAG_FLOW_STEPS,
            )
        except RuntimeError as exc:
            error_msg = str(exc)
            print(f"[Orchestrator] RAG error: {error_msg}")
            return AskResponse(
                success=False,
                message="Bill content search failed",
                answer=(
                    "I could not search the bill contents right now. "
                    "Make sure bill documents have been uploaded and indexed. "
                    f"Detail: {error_msg[:200]}"
                ),
                sql=None,
                rowCount=0,
                data=[],
                flow=RAG_FLOW_STEPS,
            )
        except Exception as exc:
            print(f"[Orchestrator] RAG unexpected error for: {question!r}")
            traceback.print_exc()
            return AskResponse(
                success=False,
                message="Bill content search failed",
                answer=f"Unexpected error during bill content search: {str(exc)[:200]}",
                sql=None,
                rowCount=0,
                data=[],
                flow=RAG_FLOW_STEPS,
            )

    def _execute_sql(self, question: str, show_sql: bool, history_payload: list[dict[str, Any]]) -> AskResponse:
        """Answer structured data questions via SQL pipeline."""
        try:
            result = self.pipeline.ask(
                question=question,
                show_sql=show_sql,
                history=history_payload,
            )
            return AskResponse(
                success=bool(result.get("success", False)),
                message=str(result.get("message", "Query could not be processed")),
                answer=result.get("answer"),
                sql=result.get("sql"),
                rowCount=int(result.get("rowCount", 0)),
                data=result.get("data", []),
                flow=QUERY_FLOW_STEPS,
            )

        except ValueError as exc:
            error_msg = str(exc)
            print(f"[Orchestrator] SQL validation error: {error_msg}")
            return AskResponse(
                success=False,
                message="SQL validation failed",
                answer=f"I could not build a valid query for that request. {error_msg[:200]}",
                sql=None,
                rowCount=0,
                data=[],
                flow=QUERY_FLOW_STEPS,
            )

        except RuntimeError as exc:
            error_msg = str(exc)
            print(f"[Orchestrator] LLM error: {error_msg}")
            return AskResponse(
                success=False,
                message="LLM unavailable",
                answer=(
                    "I was unable to generate a response — the AI model may be busy or not loaded. "
                    "Please try again in a moment."
                ),
                sql=None,
                rowCount=0,
                data=[],
                flow=QUERY_FLOW_STEPS,
            )

        except Exception as exc:
            print(f"[Orchestrator] Unexpected error for question: {question!r}")
            traceback.print_exc()
            return AskResponse(
                success=False,
                message="Query could not be processed",
                answer=(
                    f"I encountered an unexpected error: {str(exc)[:300]}. "
                    "Please check the server logs for details."
                ),
                sql=None,
                rowCount=0,
                data=[],
                flow=QUERY_FLOW_STEPS,
            )