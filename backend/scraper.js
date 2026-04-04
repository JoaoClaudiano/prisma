import axios from 'axios';

const KEY = process.env.GNEWS_KEY;

export async function fetchNews(){
  const res = await axios.get('https://gnews.io/api/v4/top-headlines',{
    params:{
      country:'br',
      max:100,
      apikey: KEY
    }
  });

  return res.data.articles;
}
