const SOURCE_BIAS = {
  "Brasil de Fato": -1,
  "Intercept": -1,
  "Gazeta do Povo": 1,
  "CNN Brasil": 0,
  "G1": 0,
  "Folha": 0
};

export function detectBias(articles){

  let score = 0;

  articles.forEach(a=>{
    score += SOURCE_BIAS[a.source.name] || 0;
  });

  const avg = score / (articles.length || 1);

  return {
    score: avg,
    label:
      avg > 0.3 ? 'Direita' :
      avg < -0.3 ? 'Esquerda' :
      'Centro'
  };
}
