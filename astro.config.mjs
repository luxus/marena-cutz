import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import react from '@astrojs/react';
import svelte from '@astrojs/svelte';
import { d1, r2 } from '@emdash-cms/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import emdash from 'emdash/astro';

export default defineConfig({
  site: 'https://marenacutz.ch',
  output: 'server',
  adapter: cloudflare(),
  cache: {
    provider: cacheCloudflare(),
  },
  i18n: {
    defaultLocale: 'de',
    locales: ['de', 'en', 'fr', 'it'],
  },
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    react(),
    svelte(),
    emdash({
      database: d1({ binding: 'DB', session: 'auto', coalesce: true }),
      storage: r2({ binding: 'MEDIA' }),
      toolbar: 'client',
      mcp: false,
      admin: {
        siteName: 'Marena Cutz CMS',
        logo: '/images/logo.webp',
        favicon: '/favicon.svg',
        locales: ['de', 'en', 'fr', 'it'],
      },
    }),
  ],
  devToolbar: { enabled: false },
});
