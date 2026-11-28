import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router
from app.core.config import get_settings
from app.services.vector_service import get_vector_service

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("hiresense.ai")


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    logger.info("Initializing RecruitX AI service (model=%s, embedder=%s)", settings.GEMINI_MODEL, settings.EMBEDDING_MODEL)
    # Initialize ChromaDB persistent client and warm up embedding model
    vector_service = get_vector_service()
    vector_service.get_embedder()
    yield
    logger.info("Shutting down RecruitX AI service")


settings = get_settings()
app = FastAPI(
    title="RecruitX AI - RAG Microservice",
    version="1.0.0",
    description="Internal FastAPI service for PDF extraction, SentenceTransformer embeddings, ChromaDB retrieval, and Gemini grounded analysis.",
    lifespan=lifespan,
)

# Restrict CORS; service is intended for internal Spring Boot communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", settings.FRONTEND_URL],
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["X-AI-Service-Secret", "Content-Type"],
)

app.include_router(api_router)


@app.get("/")
async def root():
    return {"status": "UP", "service": "recruitx-ai-service", "health": "/health"}


@app.get("/health")
async def health_check():
    vector_service = get_vector_service()
    info = vector_service.health_info()
    return {
        "status": "UP",
        "service": "recruitx-ai-service",
        "gemini_configured": bool(
            settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "your_google_gemini_api_key_here"
        ),
        "gemini_model": settings.GEMINI_MODEL,
        "rag_config": {
            "chunk_size": settings.RAG_CHUNK_SIZE,
            "chunk_overlap": settings.RAG_CHUNK_OVERLAP,
            "top_k": settings.RAG_TOP_K,
        },
        "vector_store": info,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.AI_SERVICE_PORT, reload=False)
