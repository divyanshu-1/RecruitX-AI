# RecruitX AI – Deployment Guide

## Recommended Production Architecture

| Component | Recommended Hosting | Notes |
|---|---|---|
| Frontend (`frontend/`) | **Vercel** or **Netlify** | Set `VITE_API_BASE_URL` to your Spring Boot HTTPS API URL (`https://api.yourdomain.com/api`). |
| Spring Boot Backend (`backend/`) | **Render**, **Railway**, or **AWS ECS/EC2** | Build with `mvn clean package -DskipTests` and run `java -jar target/hiresense-backend-1.0.0.jar`. Attach persistent volume for `UPLOAD_DIR` or swap `FileStorageService` to S3/GCS. |
| MySQL Database | **Railway MySQL**, **Aiven MySQL**, or **AWS RDS** | Use TLS JDBC connection string and strong DB password. |
| FastAPI AI Microservice (`ai-service/`) | **Render**, **Railway**, or **Docker VM (2+ GB RAM)** | Mount persistent disk at `/app/chroma_data` (`CHROMA_PERSIST_DIRECTORY`) so embeddings survive restarts. Keep service private or enforce `AI_SERVICE_SECRET` over TLS. |

## Environment Checklist for Production

1. **Secrets**:
   - Generate a random 64-character `JWT_SECRET`.
   - Generate a random 64-character `AI_SERVICE_SECRET` shared between Spring Boot and FastAPI.
   - Set `GEMINI_API_KEY` only on the FastAPI AI microservice.
2. **CORS**:
   - Set `FRONTEND_URL` on Spring Boot to the exact production frontend domain (e.g., `https://hiresense.vercel.app`).
3. **Database**:
   - Set `SEED_DATA_ENABLED=false` in production after initial verification or remove demo accounts.
4. **Storage**:
   - Configure persistent disk volume for both `UPLOAD_DIR` (PDFs) and `CHROMA_PERSIST_DIRECTORY` (ChromaDB SQLite/HNSW files).
