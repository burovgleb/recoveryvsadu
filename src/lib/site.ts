import {local} from './paths';
export {local, media} from './paths';
import { today } from './day';
import { getCollection, type CollectionEntry } from 'astro:content';

export const brand = 'RECOVERY* × VSADU';
export const telegram = 'https://t.me/vsadupeople';
export const phone = 'tel:+78129059196';
export type Entry = CollectionEntry<'blog'> | CollectionEntry<'events'>;
export const urlOf = (item: Entry) => local(item.collection + '/' + item.id + '/');
export const dateLabel = (day: string, options: Intl.DateTimeFormatOptions = {day:'numeric', month:'long', year:'numeric'}) =>
  new Intl.DateTimeFormat('ru-RU', {...options, timeZone:'UTC'}).format(new Date(day + 'T12:00:00Z')).replace(/\s*г\.$/, '');

export const expired = (item: CollectionEntry<'events'>) => (item.data.endDate || item.data.date) < today();
export async function entries<K extends 'blog' | 'events'>(kind: K) {
  const items = await getCollection(kind);
  return items.filter(item => item.data.status === 'published' || (import.meta.env.DEV && process.env.PREVIEW_DRAFTS === '1'))
    .sort((a, b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id));
}
