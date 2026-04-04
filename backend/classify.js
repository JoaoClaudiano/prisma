const LEFT_SOURCES = ['Brasil de Fato','Intercept'];
const RIGHT_SOURCES = ['Gazeta do Povo'];
const CENTER_SOURCES = ['G1','Folha','BBC','CNN','Estadão'];

export function classifySpectrum(articles){

  let r=0,c=0,l=0;

  articles.forEach(a=>{
    const s = a.source.name;

    if(RIGHT_SOURCES.includes(s)) r++;
    else if(LEFT_SOURCES.includes(s)) l++;
    else c++;
  });

  const total = r+c+l || 1;

  return {
    r: Math.round((r/total)*100),
    c: Math.round((c/total)*100),
    l: Math.round((l/total)*100)
  };
}
