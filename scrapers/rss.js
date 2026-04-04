import Parser from "rss-parser";
import fs from "fs";

const parser = new Parser();

const SOURCES = [
  {
    name: "G1",
    url: "https://g1.globo.com/rss/g1/",
    spectrum: "center"
  },
  {
    name: "CartaCapital",
    url: "https://www.cartacapital.com.br/feed/",
    spectrum: "left"
  }
];

export async function runRSS() {
  let all = [];

  for (const src of SOURCES) {
    const feed = await parser.parseURL(src.url);

    const items = feed.items.map(item => ({
      title: item.title,
      content: item.contentSnippet,
      url: item.link,
      source: src.name,
      spectrum: src.spectrum,
      date: new Date(item.pubDate)
    }));

    all.push(...items);
  }

  const filename = `data/raw/news-${Date.now()}.json`;

  fs.writeFileSync(
    filename,
    JSON.stringify(all, null, 2)
  );

  return { articles: all, filename };
}
