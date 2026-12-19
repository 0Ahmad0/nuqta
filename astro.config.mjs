import { defineConfig } from 'astro/config';

// On GitHub Actions the site lives at https://<owner>.github.io/<repo>/, so the base follows the repo name.
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');

export default defineConfig({
  site: owner ? `https://${owner.toLowerCase()}.github.io` : 'https://nuqta.example',
  base: repo ? `/${repo}` : '/',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'auto' },
  image: { domains: ['ahmadalhariri.dev'] },
});
