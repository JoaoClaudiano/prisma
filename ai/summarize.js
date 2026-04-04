import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function summarizeCluster(cluster) {
  const texts = cluster.articles
    .slice(0, 5)
    .map(a => a.title)
    .join("\n");

  const prompt = `
Resuma o tema central dessas notícias em 2 frases.
Depois diga em 1 frase se há viés ou ausência de cobertura.

${texts}
`;

  const res = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: prompt }]
  });

  return res.choices[0].message.content;
}
