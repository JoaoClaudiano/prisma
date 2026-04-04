/**
 * Category classifier.
 *
 * Assigns one of five categories to each article using keyword matching.
 * The title tokens produced by the cleaner are matched against keyword lists.
 *
 * Categories:
 *   politica | economia | tecnologia | ciencia | mundo
 *
 * When no category matches, the article is labelled 'geral'.
 */

const CATEGORIES = {
  politica: [
    'governo', 'presidente', 'congresso', 'senado', 'camara', 'ministerio',
    'ministro', 'eleicao', 'eleicoes', 'voto', 'politico', 'partido', 'lula',
    'bolsonaro', 'leis', 'lei', 'reforma', 'legislacao', 'stf', 'supremo',
    'tribunal', 'prefeitura', 'prefeito', 'governador', 'deputado', 'senador'
  ],
  economia: [
    'economia', 'mercado', 'bolsa', 'dolar', 'real', 'inflacao', 'juros',
    'pib', 'emprego', 'desemprego', 'empresa', 'industria', 'comercio',
    'banco', 'financeiro', 'investimento', 'petroleo', 'petrobras', 'fiscal',
    'orcamento', 'imposto', 'exportacao', 'importacao', 'agronegocio',
    'producao', 'recessao', 'crescimento'
  ],
  tecnologia: [
    'tecnologia', 'inteligencia', 'artificial', 'ia', 'software', 'hardware',
    'internet', 'digital', 'aplicativo', 'startup', 'inovacao', 'drone',
    'robo', 'computador', 'celular', 'smartphone', 'rede', 'ciberseguranca',
    'hacker', 'criptomoeda', 'bitcoin', 'blockchain', 'metaverso', 'nuvem'
  ],
  ciencia: [
    'ciencia', 'pesquisa', 'estudo', 'descoberta', 'vacina', 'saude',
    'doenca', 'virus', 'pandemia', 'clima', 'meio', 'ambiente', 'nasa',
    'espaco', 'planeta', 'universo', 'astronomia', 'biodiversidade',
    'genetica', 'dna', 'medicina', 'hospital', 'tratamento', 'cancer'
  ],
  mundo: [
    'mundo', 'internacional', 'guerra', 'conflito', 'ukraine', 'russia',
    'china', 'eua', 'estados', 'europa', 'africa', 'asia', 'america',
    'onu', 'otan', 'diplomacia', 'migrante', 'refugiado', 'sancao',
    'acordo', 'tratado', 'terrorismo', 'eleicao'
  ]
};

/**
 * Score an article against each category and return the best match.
 * @param {string[]} tokens - clean lowercase tokens (from cleaner.normalise)
 * @returns {string} category name
 */
export function classifyArticle(tokens) {
  const tokenSet = new Set(tokens);
  let bestCategory = 'geral';
  let bestScore = 0;

  for (const [category, keywords] of Object.entries(CATEGORIES)) {
    const score = keywords.filter(k => tokenSet.has(k)).length;
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }

  return bestCategory;
}

/**
 * Classify an array of articles, adding a `category` field to each.
 */
export function classifyArticles(articles) {
  return articles.map(a => ({
    ...a,
    category: classifyArticle(a.cleanTokens || [])
  }));
}
