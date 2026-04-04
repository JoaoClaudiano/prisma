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

function esc(str){
  return String(str ?? '')
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

function renderCards(){
  const news = window.NEWS || [];
  const container = document.getElementById('cardGrid') || document.body;

  container.innerHTML = news.map((n, i) => `
    <div class="feed-card" data-index="${esc(i)}">
      <div class="card-body">
        <div class="card-meta">
          <span class="card-cat">${esc(n.category)}</span>
        </div>
        <div class="card-headline">${esc(n.topic || n.title)}</div>
        <div class="card-foot">
          <div class="card-sources"><b>${esc(n.sources)}</b> veículos</div>
        </div>
      </div>
    </div>
  `).join('');
}
