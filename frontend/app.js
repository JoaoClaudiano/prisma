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

function renderCards(){
  const news = window.NEWS || [];
  const container = document.getElementById('cardGrid') || document.body;

  container.innerHTML = news.map((n, i) => `
    <div class="feed-card" data-index="${i}">
      <div class="card-body">
        <div class="card-meta">
          <span class="card-cat">${n.category || ''}</span>
        </div>
        <div class="card-headline">${n.topic || n.title || ''}</div>
        <div class="card-foot">
          <div class="card-sources"><b>${n.sources || 0}</b> veículos</div>
        </div>
      </div>
    </div>
  `).join('');
}
