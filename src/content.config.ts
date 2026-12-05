import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const calendarDay = z.union([z.iso.date(), z.date().transform(date => date.toISOString().slice(0, 10))]);
const imageFile = z.string().regex(/^[a-z0-9][a-z0-9-]*\.(webp|jpe?g|png|avif)$/);
const entry = z.object({
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  category: z.string().trim().min(1),
  date: calendarDay,
  status: z.enum(['draft', 'published']),
  cover: imageFile,
  coverAlt: z.string().trim().min(1),
  source: z.url().regex(/^https:\/\//).optional(),
});
export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: '*.md', base: './content/blog' }),
    schema: entry.extend({
      author: z.string().trim().min(1),
      authorPhoto: imageFile.optional(),
      authorRole: z.string().trim().min(1).optional(),
      coverSource: z.url().regex(/^https:\/\//).optional(),
      continuation: z.enum(['events', 'analysis']).default('analysis'),
    }),
  }),
  events: defineCollection({
    loader: glob({ pattern: '*.md', base: './content/events' }),
    schema: entry.extend({
      location: z.string().trim().min(1),
      endDate: calendarDay.optional(),
      registration: z.url().regex(/^https:\/\//).optional(),
    }).refine(event => !event.endDate || event.endDate >= event.date, {
      message: 'Дата окончания раньше начала события',
    }),
  }),
};
