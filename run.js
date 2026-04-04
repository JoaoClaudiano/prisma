import { runRSS } from "./scrapers/rss.js";
import { processData } from "./processors/process.js";
import { saveSnapshot } from "./processors/snapshot.js";
import { summarizeCluster } from "./ai/summarize.js";

async function run() {
  const raw = await runRSS();

  const processed = processData(`data/raw/news-${Date.now()}.json`);

  for (const cluster of processed) {
    cluster.summary = await summarizeCluster(cluster);
  }

  saveSnapshot(processed);
}

run();
