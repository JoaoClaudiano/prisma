import fs from 'fs';
import { fetchNews } from './scraper.js';
import { clusterSemantic } from './clusterAI.js';
import { classifySpectrum } from './classify.js';
import { detectBias } from './bias.js';
import { rankTopics } from './rank.js';
import { generateSummary } from './summary.js';

export async function buildTopics(save=false){

  const news = await fetchNews();

  const clusters = await clusterSemantic(news);

  let topics = await Promise.all(
    clusters.map(async group=>{

      const spectrum = classifySpectrum(group);
      const bias = detectBias(group);

      return {
        title: group[0].title,
        keyword: group[0].title.split(' ').slice(0,4).join(' '),
        mentions: group.length,
        spectrum,
        bias,
        sources: group.map(a=>a.source.name),
        summary: await generateSummary({spectrum})
      };
    })
  );

  topics = rankTopics(topics).slice(0,10);

  if(save){
    fs.writeFileSync('./backend/data/topics.json', JSON.stringify(topics,null,2));
  }

  return topics;
}
