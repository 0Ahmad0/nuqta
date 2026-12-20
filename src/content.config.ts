// The site's data layer. Each collection mirrors one table in db/schema.sql.
// To move to Postgres/Supabase/any API: swap a `file()` loader for a loader that
// queries the database and returns the same shape. Pages and components stay as they are.
import { defineCollection, reference, z } from 'astro:content';
import { file } from 'astro/loaders';

const e164 = z.string().regex(/^\+[1-9]\d{7,14}$/, 'E.164, e.g. +966500000000');

const team = defineCollection({
  loader: file('src/data/team.json'),
  schema: z.object({
    name: z.string().min(1),
    initials: z.string().min(1).max(2),
    role: z.string().min(1),
    country: z.string().optional(),
    whatsapp: e164,
    pickerNote: z.string().min(1),
    order: z.number().int(),
    links: z.array(z.object({ label: z.string(), href: z.string().url() })).default([]),
  }),
});

const services = defineCollection({
  loader: file('src/data/services.json'),
  schema: z.object({
    kind: z.enum(['plan', 'review', 'build', 'follow']),
    title: z.string().min(1),
    summary: z.string().min(1).max(220),
    outcome: z.string().min(1).max(120),
    order: z.number().int(),
  }),
});

const projects = defineCollection({
  loader: file('src/data/projects.json'),
  schema: z.object({
    title: z.string().min(1),
    category: z.enum(['web', 'mobile', 'bot']),
    summary: z.string().min(1).max(110),
    body: z.array(z.string().min(1)).min(1),
    features: z.array(z.string()).default([]),
    tech: z.array(z.string()).min(1),
    cover: z.object({ src: z.string().url(), alt: z.string().min(1) }),
    links: z.array(z.object({ label: z.string(), href: z.string().url() })).default([]),
    featured: z.boolean().default(false),
    order: z.number().int(),
  }),
});

const testimonials = defineCollection({
  loader: file('src/data/testimonials.json'),
  schema: z.object({
    author: z.string().min(1),
    role: z.string().min(1),
    country: z.string().min(1),
    quote: z.string().min(1),
    highlights: z.array(z.string()).default([]),
    project: reference('projects').optional(),
    featured: z.boolean().default(false),
    order: z.number().int(),
  }),
});

// Student projects shown on /lab/c. Entries with `placeholder: true` show only in `npm run dev`,
// so an unfilled list never reaches the live site.
const studentWorks = defineCollection({
  loader: file('src/data/student-works.json'),
  schema: z.object({
    title: z.string().min(1),
    student: z.string().optional(),
    university: z.string().optional(),
    summary: z.string().min(1).max(160),
    tech: z.array(z.string()).default([]),
    cover: z.object({ src: z.string().url(), alt: z.string().min(1) }).optional(),
    link: z.object({ label: z.string().min(1), href: z.string().url() }).optional(),
    placeholder: z.boolean().default(false),
    order: z.number().int(),
  }),
});

const faqs = defineCollection({
  loader: file('src/data/faqs.json'),
  schema: z.object({ question: z.string().min(1), answer: z.string().min(1), order: z.number().int() }),
});

export const collections = { team, services, projects, testimonials, faqs, studentWorks };
