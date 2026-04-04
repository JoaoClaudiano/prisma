import sw from 'stopword';

export function normalize(text){
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g,'')
    .split(' ');
}

export function cleanTokens(tokens){
  return sw.removeStopwords(tokens);
}
