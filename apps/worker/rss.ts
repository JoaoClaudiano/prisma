import Parser from "rss-parser";

const parser = new Parser();

export async function fetchRSS(url: string) {
  const feed = await parser.parseURL(url);

  return feed.items.map(item => ({
    title: item.title || "",
    content: item.contentSnippet || "",
    url: item.link || ""
  }));
}
