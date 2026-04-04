import { normalize, cleanTokens } from './utils.js';

export function clusterNews(news){

  const clusters = [];

  news.forEach(article=>{
    const tokens = cleanTokens(normalize(article.title));

    let found = null;

    for(const c of clusters){
      const overlap = tokens.filter(t => c.tokens.includes(t));

      if(overlap.length >= 2){
        found = c;
        break;
      }
    }

    if(found){
      found.articles.push(article);
      found.tokens.push(...tokens);
    }else{
      clusters.push({
        tokens,
        articles:[article]
      });
    }
  });

  return clusters.map(c=>({
    keyword: c.tokens.slice(0,4).join(' '),
    articles: c.articles
  }));
}
