# نُقطة | Nuqta: design notes

One design: light, warm and glassy. The home page is `src/pages/index.astro`, each project page is `src/pages/work/[slug].astro`, and both share `src/layouts/Site.astro` and `src/scripts/motion.ts`.

## Look

- **Colours** sit at the top of `.dc` in `index.astro`: paper `#f6f3ee`, ink `#141210`, muted `#6c665e`, accent orange `#ff5a1f`, and four warm blob colours for the background.
- **Type** is Readex Pro (variable). Arabic letter-spacing is always 0. Tech names go in `<bdi>`.
- **Glass** cards are semi-opaque white with a hairline and a soft shadow. Only the nav and the mobile menu blur what is behind them.
- **Reviews** show the reviewer's flag in the card's top corner (`public/flags`, picked by country name in `src/lib/flags.ts`).
- **Contact**: every WhatsApp button goes to the Syrian (+963) number in `team.json` (`src/lib/contact.ts`). The footer also lists each team member's WhatsApp, in team order.
- **Hero deck**: the front project card swipes away (drag, touch, tap, arrow keys) and goes to the back; it also turns on its own while on screen.
- **Launch screen**: the logo's dot drops in and the screen lifts away, about 1.2s, once per tab session, never with reduced motion (`Site.astro`). Hero animations wait for it.
- **Link previews**: `public/og.png` (1200×630) plus Open Graph and Twitter tags in `Site.astro`. Re-render it if the tagline changes.

## Motion rules

- Animate `transform` and `opacity` only. No `clip-path`, `filter` or layout properties on scroll.
- Nothing loops off screen: the review columns and spinning rings pause when out of view.
- The background blobs are static gradients, never a blur filter.
- No gradient text (`background-clip: text`) on words that animate: it leaves stray bars on some GPUs.
- `prefers-reduced-motion: reduce` turns motion off, and the page works without JS.
