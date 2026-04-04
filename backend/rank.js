export function rankTopics(topics){

  return topics.map(t=>{

    const volume = t.mentions;
    const diversity = Object.keys(t.spectrum).length;
    const imbalance = Math.abs(t.spectrum.r - t.spectrum.l);

    const score =
      volume * 0.5 +
      diversity * 10 +
      imbalance * 0.3;

    return {
      ...t,
      score
    };

  }).sort((a,b)=> b.score - a.score);
}
