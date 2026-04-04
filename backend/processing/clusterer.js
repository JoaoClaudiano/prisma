/**
 * Clusterer — TF-IDF + cosine similarity.
 *
 * Algorithm:
 *  1. Build a TF-IDF vector for each article title (using `natural`).
 *  2. Perform greedy single-pass clustering:
 *     - Each article is compared to the centroid of each existing cluster.
 *     - If cosine similarity ≥ THRESHOLD, the article joins that cluster.
 *     - Otherwise, a new cluster is created.
 *  3. Clusters with only one article are kept as-is (niche coverage matters).
 *
 * Complexity: O(n × k) per pass, where k = number of clusters (k << n).
 */

import natural from 'natural';

const { TfIdf } = natural;

const SIMILARITY_THRESHOLD = 0.22; // lower = more clusters; higher = fewer, bigger clusters

/* ─── Cosine similarity between sparse vectors (plain objects) ─── */

function cosine(vecA, vecB) {
  let dot = 0, normA = 0, normB = 0;

  for (const [term, weightA] of Object.entries(vecA)) {
    const weightB = vecB[term] || 0;
    dot += weightA * weightB;
    normA += weightA * weightA;
  }

  for (const weightB of Object.values(vecB)) {
    normB += weightB * weightB;
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/* ─── Build TF-IDF vectors ──────────────────────────────────────── */

function buildVectors(articles) {
  const tfidf = new TfIdf();
  articles.forEach(a => tfidf.addDocument(a.cleanTitle || a.title));

  return articles.map((_, idx) => {
    const vec = {};
    tfidf.listTerms(idx).forEach(({ term, tfidf: score }) => {
      vec[term] = score;
    });
    return vec;
  });
}

/* ─── Update cluster centroid (running average) ─────────────────── */

function updateCentroid(centroid, newVec, newSize) {
  const updated = { ...centroid };
  const weight = 1 / newSize;

  for (const [term, score] of Object.entries(newVec)) {
    updated[term] = ((updated[term] || 0) * (newSize - 1) + score) / newSize;
  }

  // Scale existing terms to new average
  for (const term of Object.keys(updated)) {
    if (!(term in newVec)) {
      updated[term] = (updated[term] * (newSize - 1)) / newSize;
    }
  }

  return updated;
}

/* ─── Public API ────────────────────────────────────────────────── */

/**
 * Cluster articles by semantic similarity of their titles.
 *
 * @param {Article[]} articles - cleaned, classified articles
 * @returns {{ topic: string, articles: Article[] }[]}
 */
export function clusterArticles(articles) {
  if (articles.length === 0) return [];

  const vectors = buildVectors(articles);

  const clusters = []; // { centroid, articles }

  for (let i = 0; i < articles.length; i++) {
    const vec = vectors[i];
    let bestCluster = null;
    // Must strictly exceed the threshold (epsilon avoids floating-point equality issues)
    const SIMILARITY_EPSILON = 0.001;
    let bestSim = SIMILARITY_THRESHOLD - SIMILARITY_EPSILON;

    for (const cluster of clusters) {
      const sim = cosine(vec, cluster.centroid);
      if (sim > bestSim) {
        bestSim = sim;
        bestCluster = cluster;
      }
    }

    if (bestCluster) {
      bestCluster.articles.push(articles[i]);
      bestCluster.centroid = updateCentroid(
        bestCluster.centroid,
        vec,
        bestCluster.articles.length
      );
    } else {
      clusters.push({ centroid: { ...vec }, articles: [articles[i]] });
    }
  }

  // Sort by volume descending and label each cluster
  return clusters
    .sort((a, b) => b.articles.length - a.articles.length)
    .map(c => ({
      topic: c.articles[0].title, // use title of most prominent article
      articles: c.articles
    }));
}
