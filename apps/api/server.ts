import Fastify from "fastify";
import cors from "@fastify/cors";
import { prisma } from "../../packages/db/client";

const app = Fastify();

app.register(cors);

app.get("/topics", async () => {
  const clusters = await prisma.cluster.findMany({
    include: {
      metric: true,
      articles: {
        take: 5,
        include: { source: true }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return clusters.map(c => ({
    id: c.id,
    topic: c.topic,
    category: c.category,
    consensus: c.metric?.consensus,
    spectrum: {
      left: c.metric?.leftPct,
      center: c.metric?.centerPct,
      right: c.metric?.rightPct
    },
    volume: c.metric?.volume,
    trend: c.metric?.trend,
    sources: c.articles.length
  }));
});

app.get("/topics/:id", async (req: any) => {
  const id = Number(req.params.id);

  const cluster = await prisma.cluster.findUnique({
    where: { id },
    include: {
      articles: {
        include: { source: true }
      },
      metric: true
    }
  });

  return cluster;
});

app.listen({ port: 3000 }, () => {
  console.log("API rodando em http://localhost:3000");
});
