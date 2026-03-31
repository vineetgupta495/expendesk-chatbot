import os
import pickle
from pathlib import Path

import faiss
import numpy as np

from services.embedding_service import embed_passages

# Persist index to disk so it survives restarts
_STORE_DIR = Path(os.getenv("CHATBOT_VECTOR_STORE_DIR", "vector_store_data"))
_INDEX_PATH = _STORE_DIR / "faiss.index"
_DOCS_PATH  = _STORE_DIR / "documents.pkl"

documents: list[str] = []
index: faiss.Index | None = None


def _load_persisted() -> None:
    """Load index + documents from disk on first import if they exist."""
    global index, documents
    if _INDEX_PATH.exists() and _DOCS_PATH.exists():
        try:
            index = faiss.read_index(str(_INDEX_PATH))
            with open(_DOCS_PATH, "rb") as fh:
                documents = pickle.load(fh)
            print(f"[VectorStore] Loaded {len(documents)} chunks from disk.")
        except Exception as exc:
            print(f"[VectorStore] Could not load persisted index: {exc}")


def _save_persisted() -> None:
    _STORE_DIR.mkdir(parents=True, exist_ok=True)
    if index is not None:
        faiss.write_index(index, str(_INDEX_PATH))
    with open(_DOCS_PATH, "wb") as fh:
        pickle.dump(documents, fh)


def build_index(chunks: list[str], append: bool = False) -> None:
    """
    Build (or append to) the FAISS index from text chunks.
    append=True adds new chunks without wiping existing ones.
    """
    global index, documents

    if not chunks:
        print("[VectorStore] No chunks provided — skipping index build.")
        return

    doc_embeddings = np.array(embed_passages(chunks)).astype("float32")
    if doc_embeddings.size == 0:
        print("[VectorStore] No embeddings produced — skipping.")
        return

    dimension = doc_embeddings.shape[1]

    if append and index is not None and len(documents) > 0:
        documents.extend(chunks)
        index.add(doc_embeddings)
    else:
        documents = list(chunks)
        index = faiss.IndexFlatIP(dimension)
        index.add(doc_embeddings)

    _save_persisted()
    print(f"[VectorStore] Index ready — {len(documents)} total chunks.")


def search(query_embedding: np.ndarray, top_k: int = 5):
    global index
    if index is None or len(documents) == 0:
        raise RuntimeError(
            "Knowledge base index is empty. Upload bill documents first."
        )
    q = np.array([query_embedding]).astype("float32")
    scores, indices = index.search(q, min(top_k, len(documents)))
    return scores, indices


def get_documents() -> list[str]:
    return documents


def clear_index() -> None:
    global index, documents
    index = None
    documents = []
    if _INDEX_PATH.exists():
        _INDEX_PATH.unlink()
    if _DOCS_PATH.exists():
        _DOCS_PATH.unlink()
    print("[VectorStore] Index cleared.")


# Auto-load on import
_load_persisted()