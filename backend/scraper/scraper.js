/**
 * Multi-source scraper.
 *
 * Strategy:
 *  1. Try RSS feed via rss-parser (fast, structured).
 *  2. On failure, fall back to HTML scraping with axios + cheerio.
 *
 * Each article is normalised to:
 * {
 *   title: string,
 *   url: string,
 *   source: string,        // source name
 *   spectrum: string,      // 'left' | 'center' | 'right'
 *   publishedAt: string,   // ISO 8601
 *   content: string        // brief content snippet (may be empty)
 * }
 */

import axios from 'axios';
import * as cheerio from 'cheerio';
import Parser from 'rss-parser';
import { SOURCES } from './sources.js';

const rssParser = new Parser({ timeout: 10_000 });

const HTTP = axios.create({
  timeout: 12_000,
  headers: {
    'User-Agent':
      'Mozilla/5.0 (compatible; PrismaBot/1.0; +https://prisma.news)'
  }
});

/* ─── RSS strategy ─────────────────────────────────────────────── */

async function fetchViaRSS(source) {
  const feed = await rssParser.parseURL(source.rss);

  return feed.items.slice(0, 30).map(item => ({
    title: (item.title || '').trim(),
    url: item.link || item.guid || '',
    source: source.name,
    spectrum: source.spectrum,
    publishedAt: item.pubDate
      ? new Date(item.pubDate).toISOString()
      : new Date().toISOString(),
    content: (item.contentSnippet || item.content || '').slice(0, 300).trim()
  })).filter(a => a.title && a.url);
}

/* ─── HTML fallback strategy ────────────────────────────────────── */

async function fetchViaHTML(source) {
  const { data: html } = await HTTP.get(source.scrapeUrl);
  const $ = cheerio.load(html);
  const articles = [];
  const seen = new Set();

  $(source.articleSelector).each((_, el) => {
    const title = $(el).text().trim();
    let url = $(el).attr('href') || '';

    if (!url.startsWith('http')) {
      try {
        url = new URL(url, source.scrapeUrl).href;
      } catch {
        return;
      }
    }

    if (!title || !url || seen.has(url)) return;
    seen.add(url);

    articles.push({
      title,
      url,
      source: source.name,
      spectrum: source.spectrum,
      publishedAt: new Date().toISOString(),
      content: ''
    });
  });

  return articles.slice(0, 30);
}

/* ─── Per-source fetch with fallback ────────────────────────────── */

async function fetchSource(source) {
  try {
    const articles = await fetchViaRSS(source);
    if (articles.length > 0) return articles;
    throw new Error('RSS returned 0 articles');
  } catch (rssErr) {
    console.warn(
      `[scraper] RSS failed for ${source.name}: ${rssErr.message} — trying HTML fallback`
    );
    try {
      return await fetchViaHTML(source);
    } catch (htmlErr) {
      console.error(
        `[scraper] HTML fallback also failed for ${source.name}: ${htmlErr.message}`
      );
      return [];
    }
  }
}

/* ─── Public API ────────────────────────────────────────────────── */

/**
 * Scrape all configured sources and return a flat, normalised article list.
 * @returns {Promise<Article[]>}
 */
export async function scrapeAll() {
  const results = await Promise.allSettled(SOURCES.map(fetchSource));

  const articles = results.flatMap((r, i) => {
    if (r.status === 'fulfilled') return r.value;
    console.error(`[scraper] Source ${SOURCES[i].name} failed entirely`);
    return [];
  });

  console.log(`[scraper] Collected ${articles.length} raw articles`);
  return articles;
}
