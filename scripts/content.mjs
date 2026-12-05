import { readFile, writeFile, access, link, unlink, rename } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import { parseDocument, stringify } from 'yaml';

const usage = [
  'npm run content -- new blog <slug> --title "…" --summary "…"',
  'npm run content -- new events <slug> --title "…" --summary "…" --date YYYY-MM-DD --location "…"',
  'npm run content -- publish <blog|events> <slug>',
  'Дополнительные поля: --category, --author, --cover файл.webp --alt "…", --source https://…, --end-date, --registration.',
].join('\n');

function required(value, name) {
  if (!value?.trim()) throw new Error('Заполните ' + name);
  return value.trim();
}
function calendarDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) ||
      new Date(value).toISOString().slice(0, 10) !== value) throw new Error('Некорректная дата: ' + value);
  return value;
}
function secureUrl(value) {
  if (new URL(value).protocol !== 'https:') throw new Error('Ожидается HTTPS-ссылка');
  return value;
}
async function checkCover(file) {
  if (!/^[a-z0-9][a-z0-9-]*\.(webp|jpe?g|png|avif)$/.test(file)) throw new Error('Укажите имя файла обложки в public/media');
  await access(join('public/media', file));
}

async function run() {
  const flags = ['title', 'summary', 'date', 'end-date', 'category', 'author', 'location', 'cover', 'alt', 'source', 'registration'];
  const {values, positionals} = parseArgs({options: Object.fromEntries(flags.map(key=>[key, {type:'string'}])), allowPositionals:true});
  const [command, kind, slug] = positionals;
  if (!command || command === 'help') {console.log(usage); return;}
  if (!['new', 'publish'].includes(command) || !['blog','events'].includes(kind) ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? '') || positionals.length !== 3) throw new Error(usage);
  const file = join('content', kind, slug + '.md');

  if (command === 'new') {
    const event = kind === 'events';
    const date = event ? required(values.date, '--date') : values.date || new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Moscow'}).format(new Date());
    const cover = values.cover || 'garden-evening.webp';
    await checkCover(cover);
    const data = {
      title: required(values.title, '--title'), summary: required(values.summary, '--summary'), date: calendarDay(date),
      category: values.category || (event ? 'Встреча' : 'Полевые заметки'),
      ...(event ? {location: required(values.location, '--location')} : {author: values.author || 'Редакция RECOVERY* × VSADU'}),
      cover, coverAlt: values.cover ? required(values.alt,'--alt') : 'Вечер в саду RECOVERY*',
      status: 'draft',
    };
    if (values.source) data.source = secureUrl(values.source);
    if (values['end-date']) {
      if (!event || calendarDay(values['end-date']) < date) throw new Error('Проверьте дату окончания события');
      data.endDate = values['end-date'];
    }
    if (values.registration) {
      if (!event) throw new Error('Регистрация доступна для событий');
      data.registration = secureUrl(values.registration);
    }
    // Link a complete draft into place atomically. Existing slugs are never overwritten.
    const tmp = file + '.' + randomUUID() + '.tmp';
    await writeFile(tmp, '---\n' + stringify(data) + '---\n\n', {flag:'wx'});
    try {await link(tmp, file);} finally {await unlink(tmp);}
    console.log('Создан черновик ' + file);
    return;
  }

  if (Object.keys(values).length) throw new Error('Отредактируйте поля в Markdown перед публикацией');
  const previous = await readFile(file, 'utf8');
  const match = previous.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
  if (!match) throw new Error('Отсутствует блок YAML: ' + file);
  const doc = parseDocument(match[1]);
  if (doc.errors.length) throw doc.errors[0];
  if (!match[2].trim()) throw new Error('Добавьте основной текст в ' + file);
  await checkCover(doc.get('cover'));
  if (doc.get('status') === 'published') {console.log('Уже отмечено для публикации: ' + file); return;}
  if (doc.get('status') !== 'draft') throw new Error('Ожидается status: draft');
  doc.set('status','published');
  const tmp = file + '.' + randomUUID() + '.tmp';
  await writeFile(tmp, '---\n' + doc.toString() + '---\n' + match[2], {flag:'wx'});
  try {
    if (await readFile(file,'utf8') !== previous) throw new Error('Файл изменился во время публикации. Повторите команду.');
    await rename(tmp,file);
  } finally {await unlink(tmp).catch(error=>{if(error.code!=='ENOENT') throw error;});}
  console.log('Материал готов к сборке: ' + file + '. После проверки push в main публикует сайт.');
}

run().catch(error=>{ console.error(error.message); process.exitCode=1; });
