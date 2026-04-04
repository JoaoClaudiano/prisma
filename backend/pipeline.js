import fs from 'fs';
import { fetchNews } from './scraper.js';
import { clusterNews } from './cluster.js';
import { classifySpectrum } from './classify.js';
import { generateSummary } from './summary.js';

export async function buildTopics(save=false){

  const news = await fetchNews();

  const clusters = clusterNews(news);

  const topics = await Promise.all(
    clusters.slice(0,10).map(async c=>{

      const spectrum = classifySpectrum(c.articles);

      return {
        title: c.articles[0].title,
        keyword: c.keyword,
        mentions: c.articles.length,
        spectrum,
        sources: c.articles.map(a=>a.source.name),
        summary: await generateSummary({spectrum})
      };
    })
  );

  if(save){
    fs.writeFileSync(
      './backend/data/topics.json',
      JSON.stringify(topics,null,2)
    );
  }

  return topics;
}
