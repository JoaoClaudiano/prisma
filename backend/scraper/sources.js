/**
 * Canonical list of news sources.
 * spectrum: 'left' | 'center' | 'right'
 * rss: primary RSS feed URL
 * scrapeUrl: fallback HTML page to scrape article links from
 * articleSelector: CSS selector for article link elements on scrapeUrl
 */
export const SOURCES = [
  {
    name: 'G1',
    rss: 'https://g1.globo.com/rss/g1/',
    scrapeUrl: 'https://g1.globo.com/',
    articleSelector: 'a.feed-post-link',
    spectrum: 'center'
  },
  {
    name: 'Folha de S.Paulo',
    rss: 'https://feeds.folha.uol.com.br/folha/rss091.xml',
    scrapeUrl: 'https://www.folha.uol.com.br/',
    articleSelector: 'a.c-headline__url',
    spectrum: 'center'
  },
  {
    name: 'Estadão',
    rss: 'https://www.estadao.com.br/arc/outboundfeeds/rss/',
    scrapeUrl: 'https://www.estadao.com.br/',
    articleSelector: 'a.link',
    spectrum: 'center'
  },
  {
    name: 'Carta Capital',
    rss: 'https://www.cartacapital.com.br/feed/',
    scrapeUrl: 'https://www.cartacapital.com.br/',
    articleSelector: 'a.post-link',
    spectrum: 'left'
  },
  {
    name: 'Brasil de Fato',
    rss: 'https://www.brasildefato.com.br/feed.xml',
    scrapeUrl: 'https://www.brasildefato.com.br/',
    articleSelector: 'a.post__title-link',
    spectrum: 'left'
  },
  {
    name: 'Gazeta do Povo',
    rss: 'https://www.gazetadopovo.com.br/feeds/latest-news/',
    scrapeUrl: 'https://www.gazetadopovo.com.br/',
    articleSelector: 'a.story-link',
    spectrum: 'right'
  }
];

/** Map from source name to spectrum string — used across the pipeline. */
export const SPECTRUM_MAP = Object.fromEntries(
  SOURCES.map(s => [s.name, s.spectrum])
);
