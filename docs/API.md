# API Documentation

Base URL: `http://localhost:8000/api/v1`

Interactive docs: [Swagger UI](http://localhost:8000/docs) · [ReDoc](http://localhost:8000/redoc)

---

## Health

### `GET /health`

Check API status and OpenAI configuration.

**Response 200**

```json
{
  "status": "healthy",
  "app": "AI Content Summarizer",
  "openai_configured": true
}
```

---

## Summaries

### `POST /summaries/analyze`

Generate an AI summary with NLP metadata. Saves to database by default.

**Rate limit:** 20 requests/minute per IP (configurable via `RATE_LIMIT_PER_MINUTE`)

**Request body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `content` | string | yes | Source text (50–100,000 chars) |
| `mode` | string | no | `short`, `detailed`, `bullet`, `key_insights` (default: `short`) |
| `title` | string | no | Custom title for saved record |
| `save` | boolean | no | Persist to DB (default: `true`) |

**Example**

```bash
curl -X POST http://localhost:8000/api/v1/summaries/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Your long article or transcript text here...",
    "mode": "bullet",
    "title": "Weekly Tech Digest",
    "save": true
  }'
```

**Response 200**

```json
{
  "summary": "• First takeaway\n• Second takeaway",
  "mode": "bullet",
  "metadata": {
    "keywords": ["technology", "innovation", "market"],
    "reading_time_minutes": 4.2,
    "word_count": 840,
    "sentiment_label": "positive",
    "sentiment_score": 0.15
  },
  "saved_id": 1
}
```

**Errors**

| Status | Description |
|--------|-------------|
| 422 | Validation error (content too short, etc.) |
| 429 | Rate limit exceeded |
| 503 | OpenAI API error or missing API key |

---

### `POST /summaries/nlp-only`

Run keyword extraction, reading time, and sentiment **without** calling OpenAI.

**Request body:** Same as `/analyze`

**Response 200:** `NLPMetadata` object only

---

### `GET /summaries`

List and search saved summaries.

**Query parameters**

| Param | Type | Description |
|-------|------|-------------|
| `q` | string | Search in title, summary, content, keywords |
| `mode` | string | Filter by summary mode |
| `page` | int | Page number (default: 1) |
| `page_size` | int | Items per page (1–50, default: 10) |

**Example**

```bash
curl "http://localhost:8000/api/v1/summaries?q=research&page=1&page_size=10"
```

**Response 200**

```json
{
  "items": [
    {
      "id": 1,
      "title": "Short — Article preview...",
      "original_content": "...",
      "summary_text": "...",
      "summary_mode": "short",
      "keywords": "ai, summary, nlp",
      "reading_time_minutes": 3.5,
      "sentiment_label": "neutral",
      "sentiment_score": 0.02,
      "created_at": "2026-05-22T10:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 10
}
```

---

### `GET /summaries/{id}`

Retrieve a single saved summary by ID.

**Response 200:** `SummaryResponse`  
**Response 404:** Summary not found

---

### `DELETE /summaries/{id}`

Delete a saved summary.

**Response 204:** No content  
**Response 404:** Summary not found

---

## Summary Modes

| Mode | Value | Output style |
|------|-------|--------------|
| Short Summary | `short` | 2–4 sentences |
| Detailed Summary | `detailed` | 2–3 paragraphs |
| Bullet Points | `bullet` | 5–8 bullet items |
| Key Insights | `key_insights` | 4–6 numbered insights |
