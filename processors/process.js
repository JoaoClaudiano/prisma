import fs from "fs";

function clusterByTitle(articles) {
  const clusters = {};

  for (const a of articles) {
    const key = a.title.toLowerCase().slice(0, 50);

    if (!clusters[key]) clusters[key] = [];
    clusters[key].push(a);
  }

  return Object.values(clusters);
}

function computeMetrics(cluster) {
  const total = cluster.length;

  let left = 0, center = 0, right = 0;

  for (const a of cluster) {
    if (a.spectrum === "left") left++;
    if (a.spectrum === "center") center++;
    if (a.spectrum === "right") right++;
  }

  return {
    volume: total,
    leftPct: left / total,
    centerPct: center / total,
    rightPct: right / total,
    consensus: total / 40,
    asymmetry: left === 0 || right === 0
  };
}

export function processData(file) {
  const raw = JSON.parse(fs.readFileSync(file));

  const clusters = clusterByTitle(raw);

  const result = clusters.map(cluster => ({
    topic: cluster[0].title,
    metrics: computeMetrics(cluster),
    articles: cluster
  }));

  return result;
}
