# RecruitX AI – Intelligent Job Management & Resume Intelligence Platform

RecruitX AI is a full-stack recruitment platform with an integrated **Retrieval-Augmented Generation (RAG)** resume intelligence pipeline. Candidates upload PDF resumes, explore roles, run evidence-grounded compatibility analyses, and track application timelines. HR teams publish and manage job postings, rank applicants using deterministic weighted scores, and manage hiring stages.

---

## Key Features

### Candidate Portal
- **Role-Based Auth & Profile**: Secure registration, JWT login, and editable candidate profile.
- **Resume Management**: Upload PDF resumes (max 5 MB, verified `%PDF-` signature), view extracted text previews, upload updated versions, download PDFs, and delete unused resumes (along with ChromaDB vectors).
- **Job Exploration**: Search active jobs by title/company/keywords and filter by location, skill, employment type, and experience.
- **AI RAG Resume Analysis**: Run semantic similarity retrieval against any job description, inspect a transparent **60% Skills / 20% Experience / 10% Education / 10% Projects** score breakdown, view missing/partial/matching skills, actionable suggestions, and inspect the exact retrieved ChromaDB chunks and page citations.
- **Application Tracking**: Apply with any uploaded resume, prevent duplicate applications automatically, and view chronological status history.

### HR / Recruiter Portal
- **HR Dashboard**: Hiring metrics and a Recharts pipeline breakdown chart.
- **Job Management**: Create, edit, activate, and deactivate job postings with required skills and deadlines.
- **Applicant Ranking & Review**: Filter applicants by status, minimum score, or search query; rank by AI compatibility score; trigger/refresh RAG analyses; download candidate PDFs; and update statuses (`APPLIED`, `UNDER_REVIEW`, `SHORTLISTED`, `INTERVIEW`, `SELECTED`, `REJECTED`) with remarks.

---

## Technology Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS 4, React Router DOM, Axios, Lucide React, Recharts
- **Backend**: Java 21+, Spring Boot 3.4, Spring Security + JWT (`jjwt`), Spring Data JPA + Hibernate, MySQL
- **AI / RAG Microservice**: Python 3.12+, FastAPI, PyMuPDF (`pymupdf`), LangChain Text Splitters (`RecursiveCharacterTextSplitter`), Sentence Transformers (`all-MiniLM-L6-v2`), ChromaDB (`PersistentClient`), Google Gemini API (`google-genai`)

---

## Project Structure

```text
AIJobPortal/
├── frontend/                   # React + Vite + Tailwind CSS SPA
│   └── src/
│       ├── components/         # AnalysisReportView, ScoreGauge, StatusBadge, etc.
│       ├── context/            # AuthContext, ToastContext
│       ├── layouts/            # PublicLayout, DashboardLayout
│       ├── pages/              # Landing, Auth, Jobs, Candidate/*, HR/*
│       ├── routes/             # ProtectedRoute (RBAC)
│       ├── services/           # Axios API client & endpoint modules
│       └── utils/              # Date, size, score formatters
├── backend/                    # Spring Boot REST API
│   └── src/main/java/com/hiresense/
│       ├── config/             # Security, CORS, RestClient, RateLimitFilter, DataSeeder
│       ├── controller/         # Auth, Profile, Job, Resume, Application, Dashboard
│       ├── dto/                # Request/response DTOs & AI service contracts
│       ├── entity/             # JPA entities (8 relational tables)
│       ├── exception/          # Custom exceptions & GlobalExceptionHandler
│       ├── repository/         # Spring Data JPA repositories
│       ├── security/           # JwtService, JwtAuthenticationFilter, UserPrincipal
│       └── service/            # Business logic, FileStorage, AiClientService
├── ai-service/                 # Python FastAPI RAG Microservice
│   ├── app/
│   │   ├── api/routes.py       # /api/v1/resumes/{process,analyze,vectors}
│   │   ├── core/               # Settings & X-AI-Service-Secret verification
│   │   ├── schemas/            # Pydantic models & Gemini structured schema
│   │   └── services/           # PDF extraction, ChromaDB vectors, Gemini, Scoring, RAG
│   ├── tests/                  # Automated RAG pipeline unit/integration tests
│   ├── chroma_data/            # Persistent ChromaDB storage
│   └── requirements.txt
├── docs/                       # Architecture, SQL schema, RAG, API & Deployment docs
├── .env.example                # Environment variable template
└── README.md
```

---

## Prerequisites

- **Java JDK 21+** and **Apache Maven 3.9+**
- **MySQL 8.0+** (running locally or remote)
- **Node.js 20+** and **npm**
- **Python 3.11+**
- A **Google Gemini API Key** (for live LLM analysis)

---

## Setup & Installation

### 1. Configure Environment Variables

Create a `.env` file in the root directory (`D:\AIJobPortal\.env`) by copying `.env.example`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=ai_job_db
DB_USERNAME=root
DB_PASSWORD=your_mysql_password

SERVER_PORT=8080
JWT_SECRET=replace-with-a-strong-secret-key-at-least-32-characters-long
FRONTEND_URL=http://localhost:5173
UPLOAD_DIR=./uploads/resumes

AI_SERVICE_URL=http://localhost:8000
AI_SERVICE_SECRET=replace-with-a-strong-shared-internal-secret

AI_SERVICE_PORT=8000
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
CHROMA_PERSIST_DIRECTORY=./chroma_data
EMBEDDING_MODEL=all-MiniLM-L6-v2
RAG_CHUNK_SIZE=800
RAG_CHUNK_OVERLAP=150
RAG_TOP_K=5

VITE_API_BASE_URL=http://localhost:8080/api
```

> **Database Note**: Spring Boot connects with `createDatabaseIfNotExist=true` and `ddl-auto=update`, so `ai_job_db` and all 8 tables are created automatically on startup. Reference SQL DDL is available in [docs/database-schema.sql](docs/database-schema.sql).

### 2. Start the Python AI / RAG Microservice (`:8000`)

```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Health check: `GET http://localhost:8000/health`

### 3. Start the Spring Boot Backend (`:8080`)

```powershell
cd backend
mvn spring-boot:run
```

On first startup (`SEED_DATA_ENABLED=true`), sample jobs and two demo accounts are seeded:
- **Candidate**: `candidate@hiresense.ai` / `Password123!`
- **HR Recruiter**: `hr@hiresense.ai` / `Password123!`

### 4. Start the React Frontend (`:5173`)

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Running Automated Tests

- **Backend (Spring Boot + MockMvc + H2 MySQL mode)**:
  ```powershell
  cd backend
  mvn test
  ```
- **AI Service (PyMuPDF + SentenceTransformers + ChromaDB + Deterministic Scoring)**:
  ```powershell
  cd ai-service
  .\.venv\Scripts\python.exe -m unittest discover -s tests -v
  ```
- **Frontend Production Build**:
  ```powershell
  cd frontend
  npm run build
  ```

---

## Documentation

- [System Architecture](docs/architecture.md)
- [MySQL Database Schema](docs/database-schema.sql)
- [RAG Pipeline & Explainable Scoring](docs/rag-pipeline.md)
- [REST API Reference](docs/api-documentation.md)
- [Deployment Instructions](docs/deployment.md)

---

## Security Highlights

- Passwords hashed with **BCrypt (strength 12)**.
- Stateless **JWT** authentication with role-based endpoint restrictions (`ROLE_CANDIDATE`, `ROLE_HR`) and resource ownership checks in every service.
- PDF uploads strictly validated by extension, MIME type, 5 MB size cap, and `%PDF-` magic bytes.
- Sliding-window rate limiting on `/api/auth/login`, `/api/auth/register`, and `/analyze` endpoints.
- Internal FastAPI service protected via `X-AI-Service-Secret`.
- `GEMINI_API_KEY` stays strictly server-side; emails/phone numbers are redacted from chunks before LLM prompts.

---

## Limitations & Estimated Costs

- **Scanned Image PDFs**: PyMuPDF extracts embedded text; image-only scanned PDFs without an OCR text layer return a clear `422` validation error.
- **Gemini API Costs**: Analysis calls use `gemini-2.5-flash` with only the top 5 retrieved chunks (~4,000 characters), keeping token usage low (typically < 2,500 input/output tokens per fresh analysis) and caching repeated `(resume_version, job_version)` pairs in MySQL.
- **Local File Storage**: Resumes are stored on local disk (`UPLOAD_DIR`) during development; swap `FileStorageService` to S3/GCS for multi-instance cloud deployments.
