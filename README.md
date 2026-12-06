# Marena Cutz Website

Astro 7 + EmDash CMS + Svelte 5 islands + Tailwind 4 web application for **Marena Cutz** in Bülach (`marenacutz.ch`), targeting Cloudflare Workers (D1 + R2) with Dark/Light modes and multilingual support (`de`, `en`, `fr`, `it`).

## Install & Local Dev

```bash
npm install
npm run dev
```

EmDash admin setup and editing UI:

```txt
http://localhost:4321/_emdash/admin
```

The schema and multilingual initial content (`de`, `en`, `fr`, `it`) are defined in `seed/seed.json`. Even without a local D1 database, the site renders cleanly with localized fallback content.

## EmDash CMS & Multilang (i18n)

- **Locales:** Deutsch (`de` default at `/`), English (`/en`), Français (`/fr`), Italiano (`/it`) configured in `astro.config.mjs` (default `prefix-other-locales` routing so `/_emdash/admin` works directly).
- **Dark Mode Hero Image (`darkVariant`):** `site_config.hero_image` enables `options: { darkVariant: true }` (`salon-hero-new.png` in dark mode, `about-salon-hero.png` in light mode).

```bash
npx emdash seed seed/seed.json --validate   # Validate seed schema & translations
npx emdash types                            # Regenerate types from running instance
```

## Build & Deploy (Cloudflare Workers)

```bash
npm run build       # Runs astro check && astro build
npm run deploy      # Builds and deploys via Wrangler (D1 + R2)
```

Cloudflare bindings (`SESSION` KV namespace, `DB` D1 database, and `MEDIA` R2 bucket) are configured in `wrangler.jsonc`, with the Worker entrypoint at `src/worker.ts`.

## Tests & Formatting

```bash
npm run test        # Vitest unit tests
npm run test:e2e    # Playwright E2E smoke tests
npm run lint        # Prettier check
npm run format      # Prettier write
```

## Design System

**Marena Architectural** (`DESIGN.md`): Dark-first obsidian (`#0B0B0C`) + toggleable studio paper light (`#F5F4F0`), `0px` architectural hairline grid, dual hero photography, and `Archivo` + `DM Sans` + `IBM Plex Mono`.
