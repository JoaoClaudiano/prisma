export async function generateSummary(topic){

  // Pode plugar OpenAI ou Anthropic depois

  return `Cobertura distribuída em ${topic.spectrum.r}% direita, ${topic.spectrum.c}% centro e ${topic.spectrum.l}% esquerda, indicando ${
    topic.spectrum.r === 0 || topic.spectrum.l === 0
      ? 'assimetria relevante'
      : 'equilíbrio relativo'
  }.`;
}
