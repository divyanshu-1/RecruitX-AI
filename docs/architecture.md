# RecruitX AI – System Architecture

## Overview

RecruitX AI uses a decoupled three-tier architecture:

1. **Frontend (`frontend/`)**: React + Vite + Tailwind CSS single-page application using Axios for REST API calls, React Router DOM for role-based routing, Lucide React for icons, and Recharts for score & hiring pipeline visualizations.
2. **Core Backend (`backend/`)**: Java 21 + Spring Boot 3.4 REST API server handling authentication (JWT + BCrypt), role-based authorization (RBAC), MySQL persistence (Spring Data JPA + Hibernate), local PDF file storage, rate limiting, and internal orchestration with the Python AI service.
3. **AI / RAG Microservice (`ai-service/`)**: Python + FastAPI service handling PDF parsing (PyMuPDF), overlapping chunking (`RecursiveCharacterTextSplitter`), local embeddings (`SentenceTransformer: all-MiniLM-L6-v2`), persistent vector storage & retrieval (`ChromaDB`), deterministic 60/20/10/10 scoring, and evidence-grounded structured JSON analysis (`Google Gemini API`).

## Request Flow

```text
[React Frontend :5173]
       │  HTTPS / REST + Bearer JWT
       ▼
[Spring Boot Backend :8080] ───────► [MySQL 8+/9+ :3306]
       │                              (Users, Jobs, Resumes,
       │  REST + X-AI-Service-Secret   Applications, Analyses, History)
       ▼
[FastAPI AI Microservice :8000]
       ├── PyMuPDF (PDF text extraction)
       ├── LangChain RecursiveCharacterTextSplitter (800 chars, 150 overlap)
       ├── SentenceTransformers (all-MiniLM-L6-v2)
       ├── ChromaDB PersistentClient (./chroma_data)
       └── Google Gemini API (structured JSON grounded in retrieved chunks)
```

## Security Boundaries

- **Public vs Protected**: Only `/api/auth/register`, `/api/auth/login`, `/api/jobs` (GET), and `/actuator/health` are public.
- **Role Isolation**: Spring Security restricts `/api/hr/**` to `ROLE_HR` and `/api/candidate/**` + resume uploads/applications to `ROLE_CANDIDATE`.
- **Ownership Verification**: Every resume download, resume deletion, analysis lookup, job edit, and applicant status update verifies resource ownership against the authenticated JWT principal ID.
- **Internal Service Protection**: FastAPI requires the shared `X-AI-Service-Secret` header on all `/api/v1/**` endpoints and is never called directly by the browser.
- **Vector Isolation**: Every ChromaDB chunk carries `resume_id` and `candidate_id` metadata; retrieval queries always enforce `$and` equality filters on both IDs.
