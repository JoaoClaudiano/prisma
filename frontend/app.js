import { CONFIG } from './config.js';

export async function loadTopics(){

  try{
    const res = await fetch(CONFIG.API_URL);
    const data = await res.json();

    window.NEWS = data;

    renderCards();
  }catch(e){
    console.error('Erro ao carregar topics', e);
  }
}
