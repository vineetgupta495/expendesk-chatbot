import re
from services.embedding_service import embed_query
from services.vector_store import search, get_documents
from services.llm_service import ask_llm

# Only truly unstructured content questions go to RAG
# Liquor/spa/laundry are now handled by SQL pipeline via _has_liquor_bill_intent
BILL_CONTENT_KEYWORDS = (
    "spa", "massage", "salon",
    "laundry", "dry clean",
    "tobacco", "cigarette", "cigar",
    "gambling", "casino",
    "minibar", "mini bar",
    "what items", "which items",
    "bill content", "bill items",
)

BILL_CONTENT_QUESTION_PATTERNS = (
    re.compile(r"what (items?|products?|things?) (are in|in|on) (the|this|a)? ?bill", re.IGNORECASE),
    re.compile(r"bill.*(has|have|having|with)\s+(spa|laundry|tobacco|casino|minibar)", re.IGNORECASE),
)


def is_bill_content_question(question: str) -> bool:
    """
    Return True ONLY for questions about bill contents that have no DB column to query.
    Liquor is intentionally excluded — it is handled by sql_chat_pipeline via
    _has_liquor_bill_intent and _build_liquor_bill_search_sql using contains_liquor / is_liquor columns.
    """
    lowered = question.lower()
    if any(kw in lowered for kw in BILL_CONTENT_KEYWORDS):
        return True
    if any(p.search(question) for p in BILL_CONTENT_QUESTION_PATTERNS):
        return True
    return False


def ask_rag(question: str, top_k: int = 8) -> str:
    docs = get_documents()
    if not docs:
        return (
            "No bill documents have been indexed yet. "
            "Please upload bill PDFs or text files first so I can search their contents."
        )

    query_embedding = embed_query(question)
    scores, indices = search(query_embedding, top_k)

    retrieved_chunks = [docs[i] for i in indices[0] if 0 <= i < len(docs)]
    if not retrieved_chunks:
        return "I could not find relevant content in the uploaded bills for that query."

    context = "\n\n---\n\n".join(retrieved_chunks)

    prompt = f"""You are an ExpenseDesk bill content analyst.

A user has asked about the contents of submitted expense bills.
Search the bill text excerpts below and answer DIRECTLY and SPECIFICALLY.

Rules:
- If the user asks whether bills contain a specific item (e.g. spa, laundry), say YES or NO clearly first.
- Then list the specific item names found, with any amounts if visible.
- If you cannot find the item, say clearly: "No such items were found in the uploaded bills."
- Do NOT make up items. Only report what is present in the excerpts.
- Keep the answer concise — 2 to 5 sentences maximum.

BILL EXCERPTS:
{context}

USER QUESTION:
{question}

ANSWER:"""

    return ask_llm(context="", question=prompt)


def index_uploaded_files(uploads_dir: str = "uploads") -> dict:
    import os
    from services.data_loader import load_documents, chunk_text
    from services.vector_store import build_index, clear_index

    try:
        clear_index()
        documents = load_documents()
        if not documents:
            return {"success": True, "message": "No documents found in uploads.", "chunks": 0}

        all_chunks = []
        for doc in documents:
            if doc.strip():
                all_chunks.extend(chunk_text(doc))

        if not all_chunks:
            return {"success": True, "message": "Documents were empty after chunking.", "chunks": 0}

        build_index(all_chunks)
        return {
            "success": True,
            "message": f"Indexed {len(all_chunks)} chunks from {len(documents)} documents.",
            "chunks": len(all_chunks),
        }
    except Exception as exc:
        return {"success": False, "message": f"Indexing failed: {exc}", "chunks": 0}