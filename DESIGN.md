# نُقطة | Nuqta: design system

«بالنقطة» means "exactly" in Gulf Arabic. The dot is the mark, the cursor and the ground. The material is a studio proof sheet: cool paper, ink, a dot grid, crop marks, and thin orange construction lines measured from the real font.

## Tokens (`src/styles/tokens.css`)

Every colour and font goes through a token. Nothing outside the token block uses a literal.

| Role | Light | Dark |
| --- | --- | --- |
| `--color-paper` | oklch(97.2% 0.006 215), cool white | oklch(18% 0.022 250) |
| `--color-paper-2` / `-3` / `-hi` | bands, wells, sheets | same ladder, lifted |
| `--color-ink` / `-ink-2` / `-muted` | text, at 3 strengths | flipped |
| `--color-rule` | hairlines between rows | |
| `--color-accent` | cadmium orange: the primary action, the dot, guides | slightly lighter |
| `--color-accent-ink` | text on orange | |
| `--color-focus` | focus ring, 3:1 or better | |

- **The one signal colour is orange.** No Saudi flag and no national green: the flag may not be used commercially, and green doesn't set us apart. Orange fills only the primary action. Its thin lines are construction. It never floods an area and is never used for type.
- **Spacing:** `--space-3xs … --space-4xl` on a 4px base. Section gaps are `--section-gap-s / --section-gap / --section-gap-l`, and they shrink at 60rem and 40rem.
- **Radius:** 2–3px. Printed controls, never pills.
- **Motion:** `--dur-micro 120ms`, `--dur-short 220ms`, `--dur-long 420ms` on `--ease-out`.

## Type

| Face | Use | File |
| --- | --- | --- |
| Noto Naskh Arabic 500 | headings, the wordmark, figures, the featured quote | `public/fonts/naskh-500-{ar,la}.woff2` |
| IBM Plex Sans Arabic 400/500 | everything else, including Latin tech names | `public/fonts/plex-{400,500}-{ar,la}.woff2` |

- **Subsetting:** `npm run fonts` (`scripts/subset-fonts.mjs`) keeps the Arabic letters, harakat, digits, punctuation and ASCII. All six files total about 75 KiB. A page only fetches the halves it uses.
- **Letter-spacing on Arabic is always 0,** because tracking breaks the joins.
- **Labels** are the body face, a step smaller, in sentence case. No tracked capitals and no eyebrows.
- **Tech names** go in `<bdi>` so they keep their LTR order inside Arabic text.

## The wordmark (signature)

The hero writes «ٮقطة» with a **dotless beh (U+066E)**, whose initial form is the ن tooth without its dot. The orange dot is a separate element sitting exactly where the font puts the ن's dot. The pointer moves it a few pixels ("the eye"), and the site cursor starts from it.

**Metrics** were measured from Noto Naskh Arabic 500 by rendering «نقطة» and «ٮقطة» on canvas and diffing the pixels. Values are in units of 1000 per em:

| Measure | Value |
| --- | --- |
| Ascent / descent (line box) | 1070 / 635 |
| Top of ط | 688 |
| Top of the tooth | 388 |
| ن dot | centre 526 above the baseline, 142 in from the start edge; diameter 135 |
| Baseline in a 1.2 line box | 0.8175em from the top |

If the face or weight changes, **measure again** before moving any guide. A guide must never claim a metric the font doesn't have.

## Components (all in `src/components` and `src/styles/site.css`)

- **Button (`.btn`):**
  - Two variants: primary is filled orange, quiet is a hairline.
  - States: rest, hover (paper-2, and the inner rule darkens), active (1px press), focus-visible (instant 2px ring), disabled (opacity, cursor, and the attribute), busy.
  - 48px tall, never wraps.
- **Link (`.link`):** underline in `--color-rule` that turns orange on hover; 44px hit area.
- **WhatsApp picker (`WhatsAppPicker.astro`):**
  - A native `popover`, with no JS: the browser handles open, close, Esc and focus return.
  - Lists the team in `order`. Each row is a `wa.me` link with a prefilled message built by `src/lib/whatsapp.ts`.
  - Only our own template goes in the URL.
- **Ledger (`.ledger`):** one row per service: title, text, outcome, action. Ink rule on top, hairlines between rows.
- **Ruler (`.ruler`):**
  - Ticks are a gradient, not elements.
  - Five stations, each with an orange drop line.
  - Vertical under 60rem.
- **Index (`.index` + `.filters`):**
  - Filters are radios with `:has()`, no JS.
  - With a mouse, each row's screenshot rides beside the cursor. On touch it sits inside the row.
- **Slip (`.slip.crop`):** a printed quote card with crop marks, on a scroll-snap rail.
- **Crop marks (`.crop`):** eight 1px ticks drawn on `::before`, set off the corners.

## Motion

| Moment | How | Without motion |
| --- | --- | --- |
| Guides draw, dot drops (hero) | CSS keyframes, once, `transform` only | static construction |
| Section reveal | CSS `animation-timeline: view()` inside `@supports`; the only scroll pattern | visible, still |
| Cursor dot (fine pointers) | `src/scripts/cursor.ts`: lerp in rAF, which runs only while catching up; blinks when idle like a caret; squashes on press; grows with a label over `[data-cursor]` | not created |
| Eye | the hero dot leans toward the pointer, at most 28% of its own width | still |
| Page change | cross-document View Transitions; project titles morph | off |
| Sheet | fades and rises 12px on open | instant |

Everything animates `transform` and `opacity` only. `prefers-reduced-motion: reduce` turns every item off, and the page works fully without JS.

## Budgets (measured on the build, 2026-12-20)

| Item | Budget | Now |
| --- | --- | --- |
| JS on `/` | ≤ 10 KB | about 2.5 KB raw, inline (cursor + theme) |
| CSS | ≤ 25 KB gzip | 6.6 KB gzip |
| Fonts | ≤ 90 KB | about 75 KiB for all 6 files; one page loads fewer |
| Project images | | hotlinked from ahmadalhariri.dev; move into `src/assets` and `astro:assets` for AVIF/WebP |

Lighthouse and field Web Vitals have **not** been measured yet.
