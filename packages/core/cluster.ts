export function clusterArticles(articles: any[]) {
  const clusters: Record<string, any[]> = {};

  for (const article of articles) {
    const key = article.title.toLowerCase().slice(0, 40);

    if (!clusters[key]) clusters[key] = [];
    clusters[key].push(article);
  }

  return Object.values(clusters);
}
