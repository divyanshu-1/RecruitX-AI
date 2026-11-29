# RecruitX AI – 100% Free-Tier Production Deployment Guide

This guide deploys **RecruitX AI** across 100% free cloud tiers (**no credit card required**):

| Component | Free Hosting | Specs | Notes |
|---|---|---|---|
| **Database** | **TiDB Cloud Serverless** (`tidbcloud.com`) | MySQL-compatible, 5 GiB storage | TLS enabled on port `4000` |
| **AI Service (`ai-service/`)** | **Render Free Web Service (Docker)** | 512 MB RAM | `ai-service/Dockerfile` uses `requirements-render.txt` + ONNX `all-MiniLM-L6-v2` (~120 MB RAM) |
| **Backend (`backend/`)** | **Render Free Web Service (Docker)** | 512 MB RAM | Uses `JAVA_TOOL_OPTIONS` heap limits in `backend/Dockerfile` |
| **Frontend (`frontend/`)** | **Vercel (Hobby)** | Global CDN + HTTPS | Uses `frontend/vercel.json` for React Router SPA rewrites |

## Step 1: TiDB Cloud Serverless (MySQL Database)
1. Create a free Starter cluster on https://tidbcloud.com (`recruitx-ai-db`).
2. Under **Settings → Networking**, allow `0.0.0.0/0` so Render can connect.
3. Click **Connect → Generate Password** and save Host, Port (`4000`), Username, Password.
4. Run `CREATE DATABASE IF NOT EXISTS ai_job_db;` in **SQL Editor**.

## Step 2: Render Free Web Service (`ai-service/`)
1. On https://dashboard.render.com, click **New + → Web Service** and connect your GitHub repo.
2. Set **Name** = `recruitx-ai-service`, **Root Directory** = `ai-service`, **Language** = `Docker`, **Instance Type** = `Free`.
3. Add Environment Variables:
   - `GEMINI_API_KEY`
   - `AI_SERVICE_SECRET` (random 64-char secret)
   - `GEMINI_MODEL=gemini-3.5-flash-lite`
   - `EMBEDDING_BACKEND=onnx`
4. Verify `https://<your-ai-service>.onrender.com/health` returns `{"status":"UP","gemini_configured":true}`.

## Step 3: Render Free Web Service (`backend/`)
1. Click **New + → Web Service** and connect the same GitHub repo.
2. Set **Name** = `recruitx-backend`, **Root Directory** = `backend`, **Language** = `Docker`, **Instance Type** = `Free`.
3. Add Environment Variables:
   - `DB_HOST`, `DB_PORT=4000`, `DB_NAME=ai_job_db`, `DB_USERNAME`, `DB_PASSWORD`, `DB_SSL=true`
   - `JWT_SECRET` (64-char random secret)
   - `AI_SERVICE_URL=https://<your-ai-service>.onrender.com`
   - `AI_SERVICE_SECRET` (exact same secret set in Step 2)
   - `AI_TIMEOUT_SECONDS=90`
   - `FRONTEND_URL=https://<your-vercel-app>.vercel.app`
   - `SEED_DATA_ENABLED=true`
4. Verify `https://<your-backend>.onrender.com/actuator/health` returns `{"status":"UP"}`.

## Step 4: Vercel (`frontend/`)
1. Import your GitHub repo on https://vercel.com/new.
2. Set **Root Directory** = `frontend`, Framework = `Vite`.
3. Add Environment Variable: `VITE_API_BASE_URL=https://<your-backend>.onrender.com/api`.
4. Deploy and update `FRONTEND_URL` on Render `recruitx-backend` to your exact Vercel URL.
