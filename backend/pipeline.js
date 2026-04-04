/**
 * Pipeline orchestrator.
 *
 * Execution order:
 *  1. Scrape all sources
 *  2. Clean + deduplicate articles
 *  3. Classify articles by category
 *  4. Cluster articles by topic (TF-IDF + cosine similarity)
 *  5. Score bias & coverage for each cluster
 *  6. Build JSON libraries and snapshots
 *
 * Returns the final topic list (also written to public/data/).
 */

import { scrapeAll } from './scraper/scraper.js';
import { cleanArticles } from './processing/cleaner.js';
import { classifyArticles } from './processing/classifier.js';
import { clusterArticles } from './processing/clusterer.js';
import { scoreClusters } from './processing/biasScore.js';
import { buildLibrary } from './builder/buildLibrary.js';
import fs from 'fs';

const RAW_DIR = 'data/raw';

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

/**
 * Run the full pipeline.
 * @returns {Promise<TopicEntry[]>} The built topic library.
 */
export async function runPipeline() {
  const start = Date.now();
  console.log('[pipeline] Starting...');

  ensureDir(RAW_DIR);
  ensureDir('data/snapshots');
  ensureDir('public/data');

  // 1. Scrape
  const rawArticles = await scrapeAll();

  if (rawArticles.length === 0) {
    console.warn('[pipeline] No articles scraped. Aborting.');
    return [];
  }

  // 2. Save raw snapshot for debugging / replay
  const rawFile = `${RAW_DIR}/news-${Date.now()}.json`;
  fs.writeFileSync(rawFile, JSON.stringify(rawArticles, null, 2));

  // 3. Clean
  const cleanedArticles = cleanArticles(rawArticles);

  // 4. Classify
  const classifiedArticles = classifyArticles(cleanedArticles);

  // 5. Cluster
  const clusters = clusterArticles(classifiedArticles);
  console.log(`[pipeline] Formed ${clusters.length} clusters`);

  // 6. Score
  const scoredClusters = scoreClusters(clusters);

  // 7. Build library
  const topics = buildLibrary(scoredClusters);

  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`[pipeline] Done in ${elapsed}s — ${topics.length} topics published`);

  return topics;
}

