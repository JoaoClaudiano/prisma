import { Queue, Worker } from "bullmq";
import { prisma } from "../../packages/db/client";
import { fetchRSS } from "./rss";
import IORedis from "ioredis";

const connection = new IORedis();

const queue = new Queue("news", { connection });

const SOURCES = [
  { name: "G1", url: "https://g1.globo.com/rss/g1/", spectrum: "center" },
  { name: "CartaCapital", url: "https://www.cartacapital.com.br/feed/", spectrum: "left" }
];

async function ingest() {
  for (const src of SOURCES) {
    const items = await fetchRSS(src.url);

    const source = await prisma.source.upsert({
      where: { name: src.name },
      update: {},
      create: { name: src.name, spectrum: src.spectrum }
    });

    for (const item of items) {
      await prisma.article.create({
        data: {
          title: item.title,
          content: item.content,
          url: item.url,
          sourceId: source.id
        }
      });
    }
  }
}

new Worker("news", async () => {
  await ingest();
}, { connection });

queue.add("ingest", {});
