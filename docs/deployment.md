# RecruitX AI – Free-Tier Production Deployment Guide

This guide deploys **RecruitX AI** across 100% free cloud tiers (no credit card required):

| Component | Free Hosting | Specs | Notes |
|---|---|---|---|
| **Database** | **TiDB Cloud Serverless** (`tidbcloud.com`) | MySQL-compatible, 5 GiB storage | TLS enabled on port `4000` |
| **AI Service (`ai-service/`)** | **Hugging Face Spaces (Docker)** | 2 vCPU, **16 GB RAM** | Runs `torch` + `all-MiniLM-L6-v2` + ChromaDB comfortably on port `7860` |
| **Backend (`backend/`)** | **Render Free Web Service (Docker)** | 512 MB RAM | Uses `JAVA_TOOL_OPTIONS` heap limits in `backend/Dockerfile` |
| **Frontend (`frontend/`)** | **Vercel (Hobby)** | Global CDN + HTTPS | Uses `frontend/vercel.json` for React Router SPA rewrites |

## Step 1: TiDB Cloud Serverless (MySQL Database)
1. Create a free cluster on https://tidbcloud.com (Serverless / Starter).
2. Download or note your host (`gateway01...prod.aws.tidbcloud.com`), port (`4000`), username, and password, and create database `ai_job_db`.
3. Use `DB_SSL=true` on Spring Boot.

## Step 2: Hugging Face Spaces (`ai-service/`)
1. Create a new **Docker** Space at https://huggingface.co/new-space (`CPU basic · 2 vCPU · 16 GB · FREE`).
2. Push or upload the contents of `ai-service/` (`Dockerfile`, `requirements.txt`, `app/`) and ensure the Space's `README.md` frontmatter specifies `sdk: docker` and `app_port: 7860`.
3. Add Space **Variables & Secrets**:
   - Secret: `GEMINI_API_KEY`
   - Secret: `AI_SERVICE_SECRET` (random 64-char string)
   - Variable: `GEMINI_MODEL=gemini-3.5-flash-lite`
4. Verify `https://<your-hf-space>.hf.space/health` returns `{"status":"UP","gemini_configured":true}`.

## Step 3: Render Free Web Service (`backend/`)
1. Create a new **Web Service** on https://dashboard.render.com connected to your GitHub repo.
2. Set **Root Directory** = `backend`, **Language/Runtime** = `Docker`, **Instance Type** = `Free`.
3. Add Environment Variables:
   - `DB_HOST`, `DB_PORT=4000`, `DB_NAME=ai_job_db`, `DB_USERNAME`, `DB_PASSWORD`, `DB_SSL=true`
   - `JWT_SECRET` (64-char random secret)
   - `AI_SERVICE_URL=https://<your-hf-space>.hf.space`
   - `AI_SERVICE_SECRET` (exact same secret set in Step 2)
   - `AI_TIMEOUT_SECONDS=90`
   - `FRONTEND_URL=https://<your-vercel-app>.vercel.app`
   - `SEED_DATA_ENABLED=true`
4. Verify `https://<your-render-backend>.onrender.com/actuator/health` returns `{"status":"UP"}`.

## Step 4: Vercel (`frontend/`)
1. Import your GitHub repo on https://vercel.com/new.
2. Set **Root Directory** = `frontend`, Framework = `Vite`.
3. Add Environment Variable: `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com/api`.
4. Deploy and update `FRONTEND_URL` on Render if your Vercel domain differs.
