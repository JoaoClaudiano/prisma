/**
 * Bias & coverage scoring for topic clusters.
 *
 * Produces for each cluster:
 *  - spectrum: { r, c, l }     — % of articles per ideological lean
 *  - volume: number             — total article count
 *  - velocity: number           — articles published in the last 6 hours
 *  - asymmetry: boolean         — true when one side < 10 % (flag)
 *  - biasLabel: string          — 'Direita' | 'Centro' | 'Esquerda' | 'Equilibrado'
 *  - coverageScore: number      — 0-100 composite score
 */

const ASYMMETRY_THRESHOLD = 0.10; // a side with < 10 % share triggers asymmetry flag
const VELOCITY_WINDOW_MS = 6 * 60 * 60 * 1000; // 6 hours

export function scoreBias(cluster) {
  const { articles } = cluster;
  const total = articles.length || 1;

  let left = 0, center = 0, right = 0;

  for (const a of articles) {
    const s = a.spectrum;
    if (s === 'left') left++;
    else if (s === 'right') right++;
    else center++;
  }

  const lPct = left / total;
  const cPct = center / total;
  const rPct = right / total;

  // Bias label based on dominant lean
  let biasLabel = 'Equilibrado';
  if (rPct - lPct > 0.25) biasLabel = 'Direita';
  else if (lPct - rPct > 0.25) biasLabel = 'Esquerda';
  else if (cPct >= 0.6) biasLabel = 'Centro';

  // Velocity: articles published within the last 6 h
  const now = Date.now();
  const velocity = articles.filter(a => {
    const ts = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    return now - ts <= VELOCITY_WINDOW_MS;
  }).length;

  // Asymmetry: a present side is below threshold
  const activeSides = [
    lPct > 0 ? lPct : null,
    cPct > 0 ? cPct : null,
    rPct > 0 ? rPct : null
  ].filter(x => x !== null);

  const asymmetry =
    activeSides.length > 1 &&
    activeSides.some(p => p < ASYMMETRY_THRESHOLD);

  // Coverage score: rewards volume + balance + recent velocity
  const balance = 1 - Math.max(lPct, cPct, rPct); // 0 = all same side, ~0.33 = perfect balance
  const coverageScore = Math.min(
    100,
    Math.round(total * 4 + balance * 40 + velocity * 3)
  );

  return {
    spectrum: {
      r: Math.round(rPct * 100),
      c: Math.round(cPct * 100),
      l: Math.round(lPct * 100)
    },
    volume: total,
    velocity,
    asymmetry,
    biasLabel,
    coverageScore
  };
}

/**
 * Apply bias scoring to every cluster in the list.
 */
export function scoreClusters(clusters) {
  return clusters.map(c => ({
    ...c,
    ...scoreBias(c)
  }));
}
