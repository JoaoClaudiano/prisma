import { getEmbedding } from './embeddings.js';

function cosine(a,b){
  let dot=0,na=0,nb=0;

  for(let i=0;i<a.length;i++){
    dot += a[i]*b[i];
    na += a[i]*a[i];
    nb += b[i]*b[i];
  }

  return dot / (Math.sqrt(na)*Math.sqrt(nb));
}

export async function clusterSemantic(news){

  const items = await Promise.all(
    news.map(async n=>({
      ...n,
      vector: await getEmbedding(n.title)
    }))
  );

  const clusters = [];

  for(const item of items){

    let found = null;

    for(const c of clusters){
      const sim = cosine(item.vector, c.center);

      if(sim > 0.82){
        found = c;
        break;
      }
    }

    if(found){
      found.items.push(item);
    }else{
      clusters.push({
        center: item.vector,
        items:[item]
      });
    }
  }

  return clusters.map(c=>c.items);
}
