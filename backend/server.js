import express from 'express';
import cron from 'node-cron';
import { buildTopics } from './pipeline.js';
import fs from 'fs';

const app = express();

app.use(express.static('../frontend'));

app.get('/api/topics', async (req,res)=>{
  const data = await buildTopics(false);
  res.json(data);
});

app.listen(3000, ()=> console.log('Servidor rodando em http://localhost:3000'));

// Atualização semanal
cron.schedule('0 3 * * 1', async ()=>{
  console.log('Atualizando topics.json...');
  await buildTopics(true);
});
