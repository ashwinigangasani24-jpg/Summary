# AI Content Summarizer

A full-stack web application that summarizes long-form content using OpenAI, with NLP analytics, history, and a modern React dashboard.

## Features

- **Multi-source input:** Articles, blog posts, research content, YouTube transcripts
- **4 summary modes:** Short, Detailed, Bullet Points, Key Insights
- **NLP analytics:** Keyword extraction, reading time, sentiment analysis
- **Modern UI:** Responsive dashboard, dark/light mode, loading animations
- **Export:** Copy to clipboard, download as PDF
- **History:** SQLite-backed storage with search

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Tailwind CSS, Vite, Context API |
| Backend | FastAPI, SQLAlchemy, SQLite |
| AI | OpenAI API (gpt-4o-mini default) |
| NLP | TextBlob, custom keyword extraction |

## Project Structure

```
summary/
├── backend/
│   ├── app/
│   │   ├── api/routes/      # REST endpoints
│   │   ├── core/            # Exceptions, rate limiting
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic request/response
│   │   ├── services/        # OpenAI, NLP, prompts, repository
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── data/                # SQLite DB (auto-created)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/         # Theme + Summary state
│   │   ├── services/        # API client
│   │   └── utils/           # PDF export
│   └── package.json
├── docs/
│   └── API.md
└── README.md
```

## Prerequisites

- **Python 3.11+**
- **Node.js 18+**
- **OpenAI API key** — [Get one here](https://platform.openai.com/api-keys)

## Setup Instructions

### 1. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# Activate (macOS/Linux)
# source venv/bin/activate

pip install -r requirements.txt

# Configure environment
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux

# Edit .env and set your OpenAI API key:
# OPENAI_API_KEY=sk-...

# Run the API server
python run.py
```

Backend runs at **http://localhost:8000**

- Swagger UI: http://localhost:8000/docs
- Health check: http://localhost:8000/api/v1/health

### 2. Frontend

Open a **new terminal**:

```bash
cd frontend

npm install

# Optional: copy env for direct API URL (proxy works by default in dev)
copy .env.example .env

npm run dev
```

Frontend runs at **http://localhost:5173**

The Vite dev server proxies `/api` requests to the backend automatically.

### 3. Production Build

```bash
# Frontend
cd frontend
npm run build
# Serve dist/ with any static host (Nginx, Vercel, etc.)

# Backend
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Set `CORS_ORIGINS` in `.env` to your production frontend URL.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `OPENAI_API_KEY` | — | **Required** for summarization |
| `OPENAI_MODEL` | `gpt-4o-mini` | OpenAI model name |
| `DATABASE_URL` | `sqlite:///./data/summarizer.db` | SQLite connection |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed origins |
| `RATE_LIMIT_PER_MINUTE` | `20` | API rate limit per IP |
| `DEBUG` | `false` | Debug mode |

### Frontend (`frontend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `/api/v1` (proxied) | Backend API base URL |

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | Health check |
| POST | `/api/v1/summaries/analyze` | Summarize + NLP + save |
| POST | `/api/v1/summaries/nlp-only` | NLP only (no OpenAI) |
| GET | `/api/v1/summaries` | List/search history |
| GET | `/api/v1/summaries/{id}` | Get one summary |
| DELETE | `/api/v1/summaries/{id}` | Delete summary |

Full documentation: [docs/API.md](docs/API.md)

## Architecture Notes

### Backend (Clean Architecture)

- **Routes** — HTTP layer only; no business logic
- **Schemas** — Pydantic validation and serialization
- **Services** — OpenAI calls, NLP, prompt templates, repository
- **Models** — SQLAlchemy ORM entities
- **Core** — Cross-cutting concerns (exceptions, rate limiting)

### Prompt Templates

Reusable prompts live in `backend/app/services/prompts.py`. Each summary mode has optimized instructions for concise, accurate output.

### Rate Limiting

`slowapi` limits the `/analyze` endpoint per client IP. Adjust via `RATE_LIMIT_PER_MINUTE`.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `OpenAI API key not configured` | Set `OPENAI_API_KEY` in `backend/.env` |
| CORS errors in production | Add frontend URL to `CORS_ORIGINS` |
| `429 Too Many Requests` | Wait or increase `RATE_LIMIT_PER_MINUTE` |
| Content too short | Minimum 50 characters required |

## License

MIT — use freely for learning and production projects.
