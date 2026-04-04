/**
 * Library builder.
 *
 * Takes the scored cluster list produced by the pipeline and:
 *  1. Groups clusters by category.
 *  2. Writes /public/data/<category>.json for each category.
 *  3. Writes /public/data/topics.json (all categories merged, sorted by coverageScore).
 *  4. Saves a dated snapshot to /data/snapshots/<YYYY-MM-DD>.json.
 *
 * Each cluster entry in the JSON files has the shape:
 * {
 *   id: number,
 *   topic: string,
 *   category: string,
 *   summary: string,
 *   mentions: number,
 *   spectrum: { r, c, l },
 *   biasLabel: string,
 *   asymmetry: boolean,
 *   coverageScore: number,
 *   velocity: number,
 *   sources: [{ name, url, spectrum, publishedAt }],
 *   timeline: number[]   // mention count per day for last 7 days (approximated from publishedAt)
 * }
 */

import fs from 'fs';
import path from 'path';

const PUBLIC_DIR = 'public/data';
const SNAPSHOT_DIR = 'data/snapshots';

/* ─── Helpers ───────────────────────────────────────────────────── */

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function writeJSON(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

/**
 * Build a 7-day timeline array from article publishedAt timestamps.
 * Index 0 = 6 days ago, index 6 = today.
 */
const MS_PER_DAY = 86_400_000;

function buildTimeline(articles) {
  const buckets = new Array(7).fill(0);
  const now = Date.now();

  for (const a of articles) {
    const ts = a.publishedAt ? new Date(a.publishedAt).getTime() : now;
    const daysAgo = Math.floor((now - ts) / MS_PER_DAY);
    if (daysAgo >= 0 && daysAgo < 7) {
      buckets[6 - daysAgo]++;
    }
  }

  return buckets;
}

/**
 * Generate a human-readable summary for a cluster.
 */
function generateSummary(cluster) {
  const { spectrum, biasLabel, asymmetry, volume, topic } = cluster;

  const sides = [
    spectrum.l > 0 ? `${spectrum.l}% esquerda` : null,
    spectrum.c > 0 ? `${spectrum.c}% centro` : null,
    spectrum.r > 0 ? `${spectrum.r}% direita` : null
  ].filter(Boolean).join(', ');

  const asym = asymmetry
    ? ' Cobertura assimétrica detectada: um dos espectros tem representação abaixo de 10%.'
    : '';

  return (
    `O tema "${topic}" foi coberto por ${volume} artigo${volume !== 1 ? 's' : ''} ` +
    `com distribuição: ${sides || 'sem dados de espectro'}. ` +
    `Tendência predominante: ${biasLabel}.${asym}`
  );
}

/**
 * Serialise a scored cluster to the library format.
 */
function serialise(cluster, id) {
  return {
    id,
    topic: cluster.topic,
    category: cluster.category || 'geral',
    summary: generateSummary(cluster),
    mentions: cluster.volume,
    spectrum: cluster.spectrum,
    biasLabel: cluster.biasLabel,
    asymmetry: cluster.asymmetry,
    coverageScore: cluster.coverageScore,
    velocity: cluster.velocity,
    sources: cluster.articles.slice(0, 8).map(a => ({
      name: a.source,
      url: a.url,
      spectrum: a.spectrum,
      publishedAt: a.publishedAt
    })),
    timeline: buildTimeline(cluster.articles)
  };
}

/* ─── Public API ────────────────────────────────────────────────── */

/**
 * Build and persist all JSON libraries from a list of scored clusters.
 *
 * @param {ScoredCluster[]} clusters
 */
export function buildLibrary(clusters) {
  ensureDir(PUBLIC_DIR);
  ensureDir(SNAPSHOT_DIR);

  // Determine dominant category for each cluster
  // (use the category that appears most in the cluster's articles)
  const categorised = clusters.map((c, i) => {
    const freq = {};
    for (const a of c.articles) {
      const cat = a.category || 'geral';
      freq[cat] = (freq[cat] || 0) + 1;
    }
    const dominantCategory = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] || 'geral';

    return { ...c, category: dominantCategory };
  });

  // Sort by coverageScore descending
  const sorted = [...categorised].sort((a, b) => b.coverageScore - a.coverageScore);

  // 1. topics.json — all clusters
  const topicsLib = sorted.map((c, i) => serialise(c, i + 1));
  writeJSON(`${PUBLIC_DIR}/topics.json`, topicsLib);
  console.log(`[builder] Wrote ${topicsLib.length} topics to ${PUBLIC_DIR}/topics.json`);

  // 2. Per-category files
  const byCategory = {};
  for (const entry of topicsLib) {
    const cat = entry.category;
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(entry);
  }

  for (const [cat, entries] of Object.entries(byCategory)) {
    writeJSON(`${PUBLIC_DIR}/${cat}.json`, entries);
    console.log(`[builder] Wrote ${entries.length} topics to ${PUBLIC_DIR}/${cat}.json`);
  }

  // 3. Dated snapshot
  const date = new Date().toISOString().split('T')[0];
  writeJSON(`${SNAPSHOT_DIR}/${date}.json`, topicsLib);
  console.log(`[builder] Snapshot saved to ${SNAPSHOT_DIR}/${date}.json`);

  return topicsLib;
}
