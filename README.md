# Prisma — Media Intelligence Pipeline

Production-ready news aggregation, clustering, and bias-analysis backend.

---

## Architecture

```
/backend
  /scraper
    sources.js        — 6 news sources with ideological spectrum labels
    scraper.js        — RSS + Cheerio multi-source scraper

  /processing
    cleaner.js        — dedup (Jaccard similarity) + text normalisation
    classifier.js     — keyword-based category classifier (5 categories)
    clusterer.js      — TF-IDF + cosine similarity topic clustering
    biasScore.js      — per-cluster bias, coverage score, asymmetry flag

  /builder
    buildLibrary.js   — JSON library generator (/public/data/*.json)

  /api
    server.js         — Express REST API

  /scheduler
    cron.js           — Hourly pipeline runner (node-cron)

  pipeline.js         — Full pipeline orchestrator

/data
  /raw               — Raw scraped JSON (one file per run)
  /snapshots         — Daily snapshots (YYYY-MM-DD.json)

/public/data         — Frontend-ready JSON libraries
  topics.json        — All topics sorted by coverage score
  politica.json      — Topics by category
  economia.json
  tecnologia.json
  ciencia.json
  mundo.json
  geral.json
```

---

## Setup

```bash
npm install
```

---

## Running

### Start the API server (serves /public/data as-is)

```bash
npm start
# → http://localhost:3000
```

### Run the pipeline once (scrape → process → build library)

```bash
npm run run-once
```

### Start the server + hourly scheduler together

```bash
npm run pipeline
```

---

## API Endpoints

| Method | Path                  | Description                        |
|--------|-----------------------|------------------------------------|
| GET    | `/api/topics`         | All topics (sorted by score)       |
| GET    | `/api/topics?limit=N` | First N topics                     |
| GET    | `/api/topic/:id`      | Single topic by numeric id         |
| GET    | `/api/category/:name` | Topics filtered by category        |
| GET    | `/api/status`         | Health check + metadata            |

---

## Topic JSON shape

```json
{
  "id": 1,
  "topic": "Reforma ministerial: 18 nomes...",
  "category": "politica",
  "summary": "O tema foi coberto por 7 artigos com distribuição...",
  "mentions": 7,
  "spectrum": { "r": 28, "c": 44, "l": 28 },
  "biasLabel": "Equilibrado",
  "asymmetry": false,
  "coverageScore": 72,
  "velocity": 3,
  "sources": [
    { "name": "G1", "url": "...", "spectrum": "center", "publishedAt": "..." }
  ],
  "timeline": [0, 1, 2, 4, 7, 12, 3]
}
```

---

## Environment variables

| Variable         | Description                     |
|------------------|---------------------------------|
| `PORT`           | API server port (default: 3000) |
| `OPENAI_KEY`     | OpenAI key (optional, for AI clustering / summaries) |

---

## Extending

- **Add a source**: edit `backend/scraper/sources.js`
- **Tune clustering**: adjust `SIMILARITY_THRESHOLD` in `backend/processing/clusterer.js`
- **Tune dedup**: adjust `JACCARD_THRESHOLD` in `backend/processing/cleaner.js`
- **Add LLM summaries**: implement `backend/ai/summarize.js` and call it from `backend/builder/buildLibrary.js`
