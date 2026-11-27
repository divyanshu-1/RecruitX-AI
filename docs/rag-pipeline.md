# RecruitX AI – Retrieval-Augmented Generation (RAG) Pipeline

## Why True RAG Instead of Full-Resume Prompting?

Sending an entire raw resume into an LLM prompt does not scale cleanly, wastes tokens, mixes unrelated text, and lacks retrieval citations. RecruitX AI implements a genuine, persistent RAG workflow:

### Step 1: Ingestion & Indexing (Resume Upload)
1. **Validation**: Spring Boot checks file extension (`.pdf`), MIME type, 5 MB limit, and `%PDF-` magic byte signature.
2. **Text Extraction**: FastAPI uses **PyMuPDF (`pymupdf`)** to extract text page-by-page, preserving `page_number`.
3. **Chunking**: `RecursiveCharacterTextSplitter` splits each page into overlapping chunks (`RAG_CHUNK_SIZE=800`, `RAG_CHUNK_OVERLAP=150`).
4. **Embeddings**: `SentenceTransformer("all-MiniLM-L6-v2")` generates L2-normalized 384-dimensional embeddings locally.
5. **Vector Persistence**: Chunks, embeddings, and metadata (`resume_id`, `candidate_id`, `resume_version`, `chunk_index`, `page_number`) are stored in **ChromaDB** (`PersistentClient`) using cosine similarity (`hnsw:space: cosine`).

### Step 2: Retrieval & Grounded Analysis
1. **Query Construction**: The selected job's title, required skills, experience requirement, description, responsibilities, and qualifications form the semantic search query.
2. **Scoped Retrieval**: ChromaDB retrieves the **top 5 (`RAG_TOP_K=5`)** chunks strictly filtered by `resume_id` AND `candidate_id` so candidates can never access another candidate's vectors.
3. **PII Redaction & Grounded Gemini Call**: Email addresses and phone numbers are redacted before sending the retrieved chunks and job requirements to **Google Gemini** (`response_mime_type="application/json"`, `response_schema=GeminiStructuredAnalysis`).
4. **Anti-Hallucination & Unavailable Info**: Gemini is constrained to cite `chunk_index` and `page_number` for every matched skill, experience, education, or project item, and to mark missing sections as `UNAVAILABLE`.

### Step 3: Transparent Deterministic Scoring (60 / 20 / 10 / 10)
Instead of letting the LLM invent an arbitrary score:
- **Skills Match (60%)**: Verified against retrieved chunk text (`(full_matches + 0.5 * partial_matches) / total_required_skills * 100`). Any hallucinated skill not evidenced in the retrieved chunks is discarded.
- **Experience Relevance (20%)**: Deterministic mapping from evidenced experience fit level and years evidenced vs `min_experience_years`.
- **Education Relevance (10%)**: Deterministic mapping from `HIGH`, `MODERATE`, `LOW`, or `UNAVAILABLE`.
- **Project Relevance (10%)**: Deterministic mapping from `HIGH`, `MODERATE`, `LOW`, or `UNAVAILABLE`.
- **Caching**: Results are persisted in MySQL `resume_analyses` and cached by `(resume_id, job_id, resume_version, job_version)`.
