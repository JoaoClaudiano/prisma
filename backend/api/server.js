/**
 * Express API server.
 *
 * Endpoints:
 *   GET /api/topics                — all topics (sorted by coverageScore)
 *   GET /api/topic/:id             — single topic by numeric id
 *   GET /api/category/:name        — topics filtered by category
 *
 * Data is served from /public/data/topics.json (written by the pipeline).
 * If the file doesn't exist, the server responds with an empty array / 404.
 */

import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

const TOPICS_FILE = path.join(ROOT, 'public', 'data', 'topics.json');
const CATEGORY_DIR = path.join(ROOT, 'public', 'data');

const app = express();
app.use(cors());
app.use(express.json());

/* ─── In-memory cache with TTL ──────────────────────────────────── */

let cache = { data: null, loadedAt: 0 };
const CACHE_TTL_MS = 60_000; // re-read file at most every 60 s

function loadTopics() {
  const now = Date.now();
  if (cache.data && now - cache.loadedAt < CACHE_TTL_MS) {
    return cache.data;
  }

  if (!fs.existsSync(TOPICS_FILE)) {
    cache = { data: [], loadedAt: now };
    return [];
  }

  try {
    const raw = fs.readFileSync(TOPICS_FILE, 'utf8');
    cache = { data: JSON.parse(raw), loadedAt: now };
    return cache.data;
  } catch (err) {
    console.error('[api] Failed to read topics file:', err.message);
    return cache.data || [];
  }
}

function invalidateCache() {
  cache = { data: null, loadedAt: 0 };
}

/* ─── Routes ────────────────────────────────────────────────────── */

/**
 * GET /api/topics
 * Optional query params:
 *   ?limit=N      — return first N results (default: all)
 *   ?sort=score   — sort by coverageScore (default behaviour)
 */
app.get('/api/topics', (req, res) => {
  const topics = loadTopics();
  const limit = parseInt(req.query.limit, 10);
  const result = limit > 0 ? topics.slice(0, limit) : topics;
  res.json(result);
});

/**
 * GET /api/topic/:id
 * Returns a single topic object or 404.
 */
app.get('/api/topic/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'id must be a number' });

  const topics = loadTopics();
  const topic = topics.find(t => t.id === id);

  if (!topic) return res.status(404).json({ error: 'Topic not found' });
  res.json(topic);
});

const VALID_CATEGORIES = new Set([
  'politica', 'economia', 'tecnologia', 'ciencia', 'mundo', 'geral'
]);

/** Simple in-process rate limiter: max RATE_LIMIT_MAX requests per window per IP. */
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 60;
const rateLimitMap = new Map(); // ip → { count, resetAt }

function rateLimit(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  let entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    entry = { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS };
  } else {
    entry.count++;
  }

  rateLimitMap.set(ip, entry);

  if (entry.count > RATE_LIMIT_MAX) {
    return res.status(429).json({ error: 'Too many requests' });
  }

  next();
}

/**
 * GET /api/category/:name
 * Returns all topics belonging to a specific category.
 */
app.get('/api/category/:name', rateLimit, (req, res) => {
  const name = req.params.name.toLowerCase();

  // Whitelist validation — prevents path injection
  if (!VALID_CATEGORIES.has(name)) {
    return res.status(400).json({ error: 'Unknown category', valid: [...VALID_CATEGORIES] });
  }

  const categoryFile = path.join(CATEGORY_DIR, `${name}.json`);

  if (fs.existsSync(categoryFile)) {
    try {
      const data = JSON.parse(fs.readFileSync(categoryFile, 'utf8'));
      return res.json(data);
    } catch {
      // fall through to in-memory filter
    }
  }

  const topics = loadTopics();
  const filtered = topics.filter(t => t.category === name);
  res.json(filtered);
});

/**
 * GET /api/status
 * Health-check + pipeline metadata.
 */
app.get('/api/status', (req, res) => {
  const topics = loadTopics();
  res.json({
    ok: true,
    topicCount: topics.length,
    cachedAt: cache.loadedAt ? new Date(cache.loadedAt).toISOString() : null
  });
});

// Expose cache invalidation for the scheduler
export { invalidateCache };

/* ─── Static frontend ───────────────────────────────────────────── */

// Serve the main Index.html at the root route
app.get('/', (req, res) => {
  res.sendFile(path.join(ROOT, 'Index.html'));
});

app.use(express.static(path.join(ROOT, 'frontend')));
app.use('/data', express.static(path.join(ROOT, 'public', 'data')));

/* ─── Start ─────────────────────────────────────────────────────── */

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`[api] Server running at http://localhost:${PORT}`);
});
