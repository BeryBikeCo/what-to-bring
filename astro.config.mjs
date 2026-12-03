import { defineConfig } from 'astro/config';

// Static site: Astro builds plain HTML/CSS into ./dist.
// Practice home: GitHub Pages at https://berybikeco.github.io/what-to-bring/
// When this moves into berybikeco-website, `site` and `base` go away
// (the site there is https://berybikeco.com and the page lives at /packing).
export default defineConfig({
  site: 'https://berybikeco.github.io',
  base: '/what-to-bring',
  trailingSlash: 'ignore',
});
