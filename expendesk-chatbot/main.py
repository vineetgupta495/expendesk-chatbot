from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from models.request_response import AskRequest, AskResponse, ChatRequest, ChatResponse
from services.chat_orchestrator import ChatOrchestrator, QUERY_FLOW_STEPS
from services.llm_service import REQUIRED_LM_STUDIO_MODEL
from services.sql_chat_pipeline import SQLChatPipeline, SQL_DEFAULT_LIMIT

app = FastAPI(title="ExpenseDesk SQL Chatbot", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pipeline = SQLChatPipeline()
orchestrator = ChatOrchestrator(pipeline)


@app.on_event("startup")
def startup_event():
    # Load SQL schema
    try:
        pipeline.refresh_schema()
    except Exception as exc:
        print(f"SQL schema preload skipped: {exc}")

    # ADDED: index uploaded bill documents for RAG on every startup
    try:
        from services.rag_pipeline import index_uploaded_files
        result = index_uploaded_files(str(settings.uploads_dir))
        print(f"[Startup] RAG indexing: {result['message']}")
    except Exception as exc:
        print(f"[Startup] RAG indexing skipped: {exc}")


@app.get("/health")
def health():
    from services.vector_store import get_documents
    return {
        "status": "ok",
        "backend": "sql_backed",
        "dataSourceMode": "database_only",
        "llmModel": REQUIRED_LM_STUDIO_MODEL,
        "dbName": settings.db_name,
        "sqlDefaultLimit": SQL_DEFAULT_LIMIT,
        "promptProfile": "mysql_safe_v2",
        "queryFlow": " -> ".join(QUERY_FLOW_STEPS),
        # ADDED: show how many bill chunks are indexed
        "ragIndexedChunks": len(get_documents()),
    }


@app.post("/schema/refresh")
def refresh_schema():
    try:
        data = pipeline.refresh_schema()
        return {"success": True, "message": "Schema refreshed", "meta": data}
    except Exception:
        raise HTTPException(status_code=500, detail="Schema refresh failed")


# ADDED: endpoint to reindex uploaded bills without restarting the server
@app.post("/rag/reindex")
def rag_reindex():
    try:
        from services.rag_pipeline import index_uploaded_files
        result = index_uploaded_files(str(settings.uploads_dir))
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"RAG reindex failed: {exc}")


# ADDED: endpoint to check what's currently indexed
@app.get("/rag/status")
def rag_status():
    from services.vector_store import get_documents
    docs = get_documents()
    preview = docs[0][:200] if docs else "No documents indexed"
    return {
        "indexedChunks": len(docs),
        "firstChunkPreview": preview,
    }


@app.post("/db/bootstrap-from-uploads")
def bootstrap_from_uploads():
    return {
        "success": False,
        "message": "Uploads bootstrap is disabled. Chatbot queries are served directly from the configured database.",
    }


@app.post("/ask", response_model=AskResponse)
def ask(req: AskRequest):
    return _execute_chat_query(req.question, req.showSql, req.history)


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    result = _execute_chat_query(req.message, req.showSql, req.history)
    answer_text = result.answer or result.message
    return ChatResponse(
        success=result.success,
        response=answer_text,
        message=result.message,
        sql=result.sql,
        rowCount=result.rowCount,
        data=result.data,
        flow=result.flow,
    )


def _execute_chat_query(question: str, show_sql: bool, history) -> AskResponse:
    history_payload = [{"role": item.role, "content": item.content} for item in history]
    return orchestrator.execute(
        question=question,
        show_sql=show_sql,
        history_payload=history_payload,
    )