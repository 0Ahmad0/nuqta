# نُقطة | Nuqta website

Static Astro site: tech project coaching and documented joint builds for university students in Saudi Arabia and the Gulf. Every enquiry goes to WhatsApp with a prefilled message. The site collects no student data.

```sh
npm ci
npm run dev       # http://127.0.0.1:4321
npm run build     # static output in dist/
npm run fonts     # re-subset the fonts (only after changing faces)
```

Use Node 22+. The page carries `noindex` until launch is decided.

## Where things live

| What | Where |
| --- | --- |
| Projects, services, reviews, team, FAQ | `src/data/*.json`, validated by `src/content.config.ts` |
| Student work on `/lab/c` | `src/data/student-works.json`. Entries with `"placeholder": true` show only in `npm run dev`, never in a build |
| Reviewer flags | `public/flags/*.svg` (flag-icons, MIT), picked by country name in `src/lib/flags.ts` |
| WhatsApp numbers and the order in the picker | `src/data/team.json` (`whatsapp`, `order`) |
| Message templates | `src/lib/whatsapp.ts` |
| Design tokens and rules | `src/styles/tokens.css`, `site.css`, `DESIGN.md` |
| Cursor, theme toggle | `src/scripts/` |
| Postgres schema | `db/schema.sql` |

**Edit content:** edit the JSON and rebuild. A missing field or a wrong type fails the build with the field name. Quotes in `testimonials.json` are verbatim: never edit a client's words.

## Moving content into a database

`db/schema.sql` matches the collections field for field. It was checked by loading every JSON row into Postgres (PGlite), and its constraints reject a malformed phone number, a second featured review and an unknown category.

To switch a collection, give it a loader that queries the database and returns the same shape. Pages don't change. For example, with Supabase:

```ts
// src/content.config.ts
const projects = defineCollection({
  loader: async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('slug, title, category, summary, body, features, cover_src, cover_alt, is_featured, sort_order, project_technologies(sort_order, technologies(name)), project_links(label, href, sort_order)')
      .not('published_at', 'is', null);
    if (error) throw error;
    return data.map((p) => ({ id: p.slug, title: p.title, /* …map to the same fields as the JSON… */ }));
  },
  schema: /* unchanged */,
});
```

The site stays static: the database is read at build time. Rebuild (for example from a webhook) when content changes.

## Before launch

- [ ] Download the project screenshots into `src/assets/work/` (today they load from ahmadalhariri.dev), and serve them through `astro:assets`.
- [ ] Domain, hosting (Vercel or Cloudflare Pages), and the real `site` URL in `astro.config.mjs`.
- [ ] Remove `noindex` from `src/layouts/Base.astro`.
- [ ] Have Rahaf and Nada review their entries in `team.json`.
- [ ] Confirm the deadline wording in the FAQ and the ruler with the team: it is a promise.
- [ ] Get publication consent for each review (`consent_at` in the schema).
- [ ] Run Lighthouse and field Web Vitals on the hosted site.
