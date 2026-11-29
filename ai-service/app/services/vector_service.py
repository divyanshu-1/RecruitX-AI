import logging
from pathlib import Path
from typing import List
import chromadb
from chromadb.config import Settings as ChromaSettings
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.core.config import get_settings
from app.schemas.models import RetrievedChunk
from app.services.pdf_service import PageText

logger = logging.getLogger("hiresense.vector")


class VectorStoreService:
    def __init__(self) -> None:
        self.settings = get_settings()
        persist_dir = Path(self.settings.CHROMA_PERSIST_DIRECTORY)
        if not persist_dir.is_absolute():
            persist_dir = Path(__file__).resolve().parents[2] / persist_dir
        persist_dir.mkdir(parents=True, exist_ok=True)

        self._persist_dir = str(persist_dir)
        self._client = chromadb.PersistentClient(
            path=self._persist_dir,
            settings=ChromaSettings(anonymized_telemetry=False),
        )
        self._collection = self._client.get_or_create_collection(
            name=self.settings.CHROMA_COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )
        self._embedder = None
        self._backend_used = None

    def get_embedder(self):
        if self._embedder is not None:
            return self._embedder

        backend = (self.settings.EMBEDDING_BACKEND or "auto").lower()
        if backend in ("auto", "sentence_transformers"):
            try:
                from sentence_transformers import SentenceTransformer

                logger.info("Loading SentenceTransformer model: %s", self.settings.EMBEDDING_MODEL)
                self._embedder = SentenceTransformer(self.settings.EMBEDDING_MODEL)
                self._backend_used = "sentence_transformers"
                return self._embedder
            except ImportError:
                if backend == "sentence_transformers":
                    raise
                logger.info("sentence-transformers not installed; falling back to ChromaDB ONNX all-MiniLM-L6-v2")

        from chromadb.utils.embedding_functions import DefaultEmbeddingFunction

        logger.info("Loading ChromaDB ONNX DefaultEmbeddingFunction (all-MiniLM-L6-v2)")
        self._embedder = DefaultEmbeddingFunction()
        self._backend_used = "onnx"
        return self._embedder

    def _encode_texts(self, texts: List[str]) -> List[List[float]]:
        embedder = self.get_embedder()
        if self._backend_used == "sentence_transformers":
            return embedder.encode(texts, normalize_embeddings=True).tolist()
        vectors = embedder(texts)
        return [v.tolist() if hasattr(v, "tolist") else list(v) for v in vectors]

    def index_resume(
        self,
        resume_id: int,
        candidate_id: int,
        resume_version: int,
        pages: List[PageText],
    ) -> int:
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.settings.RAG_CHUNK_SIZE,
            chunk_overlap=self.settings.RAG_CHUNK_OVERLAP,
            separators=["\n\n", "\n", ". ", " ", ""],
        )

        chunk_texts: List[str] = []
        chunk_metadatas: List[dict] = []
        chunk_ids: List[str] = []

        chunk_counter = 0
        for page in pages:
            split_docs = splitter.split_text(page.text)
            for chunk in split_docs:
                normalized = chunk.strip()
                if not normalized:
                    continue
                chunk_ids.append(f"cand_{candidate_id}_res_{resume_id}_chunk_{chunk_counter}")
                chunk_texts.append(normalized)
                chunk_metadatas.append(
                    {
                        "resume_id": int(resume_id),
                        "candidate_id": int(candidate_id),
                        "resume_version": int(resume_version),
                        "chunk_index": int(chunk_counter),
                        "page_number": int(page.page_number),
                    }
                )
                chunk_counter += 1

        if not chunk_texts:
            return 0

        self.delete_resume_vectors(resume_id=resume_id, candidate_id=candidate_id)
        embeddings = self._encode_texts(chunk_texts)

        self._collection.upsert(
            ids=chunk_ids,
            documents=chunk_texts,
            embeddings=embeddings,
            metadatas=chunk_metadatas,
        )
        logger.info(
            "Indexed %d chunks in ChromaDB for resume_id=%s candidate_id=%s (backend=%s)",
            len(chunk_texts),
            resume_id,
            candidate_id,
            self._backend_used,
        )
        return len(chunk_texts)

    def retrieve_relevant_chunks(
        self,
        resume_id: int,
        candidate_id: int,
        query_text: str,
        top_k: int | None = None,
    ) -> List[RetrievedChunk]:
        k = top_k or self.settings.RAG_TOP_K
        where_filter = {
            "$and": [
                {"resume_id": {"$eq": int(resume_id)}},
                {"candidate_id": {"$eq": int(candidate_id)}},
            ]
        }

        existing = self._collection.get(where=where_filter, include=[])
        existing_count = len(existing.get("ids", []))
        if existing_count == 0:
            return []

        n_results = min(k, existing_count)
        query_embedding = self._encode_texts([query_text])

        results = self._collection.query(
            query_embeddings=query_embedding,
            n_results=n_results,
            where=where_filter,
            include=["documents", "metadatas", "distances"],
        )

        docs = (results.get("documents") or [[]])[0]
        metas = (results.get("metadatas") or [[]])[0]
        dists = (results.get("distances") or [[]])[0]

        retrieved: List[RetrievedChunk] = []
        for doc, meta, dist in zip(docs, metas, dists):
            similarity = max(0.0, min(1.0, 1.0 - float(dist)))
            retrieved.append(
                RetrievedChunk(
                    chunk_index=int(meta.get("chunk_index", 0)),
                    page_number=int(meta.get("page_number", 1)),
                    similarity_score=round(similarity, 4),
                    text=doc,
                )
            )
        return retrieved

    def delete_resume_vectors(self, resume_id: int, candidate_id: int) -> int:
        where_filter = {
            "$and": [
                {"resume_id": {"$eq": int(resume_id)}},
                {"candidate_id": {"$eq": int(candidate_id)}},
            ]
        }
        existing = self._collection.get(where=where_filter, include=[])
        ids = existing.get("ids", [])
        if ids:
            self._collection.delete(ids=ids)
            logger.info("Deleted %d ChromaDB vectors for resume_id=%s candidate_id=%s", len(ids), resume_id, candidate_id)
        return len(ids)

    def health_info(self) -> dict:
        return {
            "persist_directory": self._persist_dir,
            "collection_name": self.settings.CHROMA_COLLECTION_NAME,
            "total_vectors": self._collection.count(),
            "embedding_model": self.settings.EMBEDDING_MODEL,
            "embedding_backend": self._backend_used or self.settings.EMBEDDING_BACKEND,
        }


_vector_service: VectorStoreService | None = None


def get_vector_service() -> VectorStoreService:
    global _vector_service
    if _vector_service is None:
        _vector_service = VectorStoreService()
    return _vector_service
