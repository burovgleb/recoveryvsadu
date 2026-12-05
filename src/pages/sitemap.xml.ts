import type { APIRoute } from 'astro';
import { entries, local, urlOf } from '../lib/site';

export const GET: APIRoute = async ({site}) => {
  const list = [...['','approach/','events/','blog/','policy/'].map(local), ...(await entries('blog')).map(urlOf), ...(await entries('events')).map(urlOf)];
  const urls = list.map(path => '<url><loc>'+ new URL(path,site).href +'</loc></url>');
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('')+'</urlset>',{headers:{'Content-Type':'application/xml'}});
};
