FROM python:3.12-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

ENV PYTHONUNBUFFERED=1 \
    EMBEDDING_BACKEND=onnx \
    CHROMA_PERSIST_DIRECTORY=/app/chroma_data \
    PORT=8000

WORKDIR /app

# Uses lightweight ONNX all-MiniLM-L6-v2 (~120 MB RAM) instead of PyTorch so it fits in 512 MB Render Free Tier
COPY requirements-render.txt .
RUN pip install --no-cache-dir -r requirements-render.txt

# Pre-download ONNX all-MiniLM-L6-v2 model at build time with retries
RUN python -c "import time; from chromadb.utils.embedding_functions import DefaultEmbeddingFunction; \
for i in range(3): \
    try: \
        ef = DefaultEmbeddingFunction(); ef(['warmup']); break; \
    except Exception as e: \
        print('Retry', i, e); time.sleep(2)"

COPY app ./app
RUN mkdir -p /app/chroma_data

EXPOSE 8000
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
