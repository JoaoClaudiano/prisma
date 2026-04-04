export function computeMetrics(cluster: any[]) {
  const total = cluster.length;

  let left = 0, center = 0, right = 0;

  for (const a of cluster) {
    if (a.source.spectrum === "left") left++;
    if (a.source.spectrum === "center") center++;
    if (a.source.spectrum === "right") right++;
  }

  return {
    consensus: total / 50,
    leftPct: left / total,
    centerPct: center / total,
    rightPct: right / total,
    volume: total,
    trend: Math.random() * 2 - 1
  };
}
