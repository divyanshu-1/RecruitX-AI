# RecruitX AI – REST API Documentation

Base URL (Spring Boot): `http://localhost:8080/api`

## Authentication
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register as `CANDIDATE` (`name`, `email`, `password`) or `HR` (`name`, `email`, `companyName`, `password`) |
| POST | `/api/auth/login` | Public | Authenticate and receive JWT token + user metadata |
| GET | `/api/auth/me` | Bearer JWT | Get current authenticated user & profile |

## Profiles
| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/profile` | Any Auth | Fetch current user's profile |
| PUT | `/api/profile/candidate` | `CANDIDATE` | Update candidate profile fields |
| PUT | `/api/profile/hr` | `HR` | Update HR & company profile fields |

## Jobs
| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/jobs` | Public | Search/filter active jobs (`q`, `location`, `skill`, `employmentType`, `maxExperience`, `page`, `size`) |
| GET | `/api/jobs/{id}` | Public | Get complete job details |
| GET | `/api/hr/jobs` | `HR` | List HR's own jobs with applicant counts |
| POST | `/api/hr/jobs` | `HR` | Create a new job posting |
| PUT | `/api/hr/jobs/{id}` | `HR` | Edit an existing job posting (increments `version`) |
| PATCH | `/api/hr/jobs/{id}/status` | `HR` | Activate, deactivate, or close a job (`ACTIVE`, `INACTIVE`, `CLOSED`) |

## Resumes & RAG Analysis
| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/api/resumes/upload` | `CANDIDATE` | Multipart PDF upload (<= 5 MB), forwards to FastAPI for ChromaDB indexing |
| GET | `/api/resumes/my` | `CANDIDATE` | List candidate's uploaded resumes |
| GET | `/api/resumes/{id}` | Owner / Reviewing HR | Get resume metadata |
| GET | `/api/resumes/{id}/download` | Owner / Reviewing HR | Download/view stored PDF file |
| DELETE | `/api/resumes/{id}` | `CANDIDATE` | Delete unattached resume and its ChromaDB vectors |
| POST | `/api/resumes/analyze` | `CANDIDATE` | Run or retrieve cached RAG compatibility analysis (`resumeId`, `jobId`, `forceRefresh`) |
| GET | `/api/resumes/analyses/my` | `CANDIDATE` | List candidate's past analysis reports |
| GET | `/api/resumes/analysis/{id}` | Owner / Reviewing HR | Get detailed compatibility report |

## Applications & Dashboards
| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/api/applications` | `CANDIDATE` | Apply to an active job (`jobId`, `resumeId`, `coverNote`); prevents duplicates |
| GET | `/api/applications/my` | `CANDIDATE` | List candidate's applications |
| GET | `/api/applications/{id}/history` | Owner / Reviewing HR | Get chronological status transition history |
| GET | `/api/hr/jobs/{jobId}/applicants` | `HR` | List & rank applicants (`status`, `minScore`, `search`, `sortBy=score|newest`) |
| GET | `/api/hr/applications/{applicationId}` | `HR` | Inspect applicant profile, resume, analysis, and history |
| PATCH | `/api/hr/applications/{applicationId}/status` | `HR` | Update status (`APPLIED`, `UNDER_REVIEW`, `SHORTLISTED`, `INTERVIEW`, `SELECTED`, `REJECTED`) |
| POST | `/api/hr/applications/{applicationId}/analyze` | `HR` | Trigger/refresh RAG analysis for an applicant |
| GET | `/api/candidate/dashboard` | `CANDIDATE` | Candidate metrics, recent applications, and recommended jobs |
| GET | `/api/hr/dashboard` | `HR` | HR metrics, status breakdown chart data, recent jobs, and applicants |

## Internal FastAPI AI Service (`http://localhost:8000`)
All `/api/v1/*` endpoints require header `X-AI-Service-Secret: <AI_SERVICE_SECRET>`.
- `GET /health` – Service health, embedding model, and ChromaDB vector count
- `POST /api/v1/resumes/process` – Extract PDF, chunk, embed, and upsert into ChromaDB
- `POST /api/v1/resumes/analyze` – Retrieve top-k chunks, run Gemini grounded analysis, compute deterministic scores
- `DELETE /api/v1/resumes/{resume_id}/vectors?candidate_id=...` – Delete vectors for a deleted resume
