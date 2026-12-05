import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';
import { parse } from 'parse5';

const root = resolve('dist');
const site = new URL(process.env.SITE_URL || 'http://localhost:4321/');
const base = site.pathname.replace(/\/$/, '');
const pages = new Map();
const references = [];
const errors = new Set();

async function scan(dir) {
  for (const entry of await readdir(dir, {withFileTypes:true})) {
    const filepath = resolve(dir, entry.name);
    if (entry.isDirectory()) {await scan(filepath); continue;}
    if (!entry.name.endsWith('.html')) continue;
    const path = relative(root,filepath).split(sep).join('/');
    const url = new URL((base + '/' + path).replace(/index\.html$/, ''), site);
    const ids = new Set();
    pages.set(filepath,ids);
    const queue = [parse(await readFile(filepath,'utf8'))];
    while (queue.length) {
      const node = queue.pop();
      const attrs = Object.fromEntries((node.attrs || []).map(a=>[a.name,a.value]));
      if (attrs.id) ids.add(attrs.id);
      if (node.tagName === 'img' && !Object.hasOwn(attrs,'alt')) errors.add(path + ': у изображения отсутствует alt');
      if (attrs.srcset) for (const part of attrs.srcset.split(',')) references.push([url,part.trim().split(/\s+/)[0]]);
      for (const field of ['src','href']) if (attrs[field]) references.push([url,attrs[field]]);
      queue.push(...(node.childNodes || []));
    }
  }
}
await scan(root);
for (const [from,ref] of references) {
  const url = new URL(ref, from);
  if (url.origin !== site.origin) continue;
  const path = decodeURIComponent(url.pathname);
  if (base && path !== base && !path.startsWith(base + '/')) {errors.add(from.pathname + ' → за пределы сайта: ' + ref);continue;}
  let file = resolve(root,'.' + (path.slice(base.length) || '/'));
  const info = await stat(file).catch(()=>null);
  if(info?.isDirectory()) file=resolve(file,'index.html');
  if(!info || (info.isDirectory() && !pages.has(file))) errors.add(from.pathname+' → '+ref);
  else if (url.hash && pages.has(file) && !pages.get(file).has(decodeURIComponent(url.hash.slice(1)))) errors.add(from.pathname+' → отсутствует якорь '+ref);
}
if (errors.size) {console.error([...errors].join('\n')); process.exitCode=1;}
else console.log('Проверено HTML-страниц: ' + pages.size + '. Внутренние ссылки, оглавления и файлы доступны.');
