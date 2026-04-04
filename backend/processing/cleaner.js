/**
 * Cleaner module.
 *
 * Responsibilities:
 *  1. Normalise text (lowercase, strip punctuation and noise).
 *  2. Deduplicate articles whose titles are too similar (Jaccard similarity).
 */

import sw from 'stopword';

const MIN_TITLE_LENGTH = 10;
const JACCARD_THRESHOLD = 0.6; // titles sharing ≥60% tokens are considered duplicates

/* ─── Text normalisation ────────────────────────────────────────── */

/**
 * Tokenise and clean a title string:
 * - lowercase
 * - remove punctuation / special chars
 * - remove Portuguese & English stopwords
 */
export function normalise(text) {
  if (!text) return [];

  const tokens = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents
    .replace(/[^\w\s]/g, ' ')         // replace punctuation with space
    .split(/\s+/)
    .filter(t => t.length > 2);

  return sw.removeStopwords(tokens, [...sw.pt, ...sw.en]);
}

/* ─── Similarity ────────────────────────────────────────────────── */

function jaccardSimilarity(tokensA, tokensB) {
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  const intersection = [...setA].filter(t => setB.has(t)).length;
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

/* ─── Public API ────────────────────────────────────────────────── */

/**
 * Clean and deduplicate an array of raw articles.
 * Returns articles enriched with a `cleanTokens` field.
 */
export function cleanArticles(articles) {
  // 1. Attach tokens + drop trivially short titles
  const enriched = articles
    .filter(a => a.title && a.title.length >= MIN_TITLE_LENGTH)
    .map(a => ({
      ...a,
      cleanTitle: a.title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
      cleanTokens: normalise(a.title)
    }));

  // 2. Deduplicate: keep the first occurrence when Jaccard similarity is high
  const kept = [];
  const usedUrls = new Set();

  for (const article of enriched) {
    // Exact URL dedup
    if (usedUrls.has(article.url)) continue;

    // Title-similarity dedup
    const isDuplicate = kept.some(
      k => jaccardSimilarity(k.cleanTokens, article.cleanTokens) >= JACCARD_THRESHOLD
    );

    if (!isDuplicate) {
      kept.push(article);
      usedUrls.add(article.url);
    }
  }

  console.log(
    `[cleaner] ${articles.length} → ${kept.length} articles after dedup`
  );
  return kept;
}
