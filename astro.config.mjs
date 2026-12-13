// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://localsr.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) =>
        !page.endsWith('/demo/') &&
        !page.endsWith('/support/') &&
        !page.endsWith('/models/guide/') &&
        !page.endsWith('/guide/upscalers/find/') &&
        !page.endsWith('/whats-new/'),
    }),
  ],
  // Inline every page's compiled CSS directly into HTML so first paint skips
  // the render-blocking stylesheet round-trip (matches hermesreisner.com's measured win).
  build: {
    inlineStylesheets: 'always',
  },
  // 10-bit 4:4:4 AVIF with WebP fallback for Astro <Picture> components.
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
      config: {
        avif: { quality: 72, bitdepth: 10, chromaSubsampling: '4:4:4', effort: 4 },
      },
    },
  },
});
