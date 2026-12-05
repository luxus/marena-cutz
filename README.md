# Marena Cutz Website

Astro 7 + EmDash CMS + Svelte 5 islands + Tailwind 4 web application for **Marena Cutz** in Bülach (`marenacutz.ch`), targeting Cloudflare Workers (D1 + R2).

## Install & Local Dev

```bash
npm install
npm run dev
```

On first run, EmDash serves the admin setup wizard at:

```txt
http://localhost:4321/_emdash/admin
```

The schema and initial studio content are defined in `seed/seed.json`. Even before completing CMS setup, the site renders cleanly with automatic fallback to `src/content/*`.

## EmDash CMS Commands

```bash
npx emdash seed seed/seed.json --validate   # Validate seed schema & structure
npx emdash types                            # Regenerate types from running instance
```

## Build & Deploy (Cloudflare Workers)

```bash
npm run build       # Runs astro check && astro build
npm run deploy      # Builds and deploys via Wrangler (D1 + R2)
```

Cloudflare bindings (`DB` D1 database, `MEDIA` R2 bucket, `EMDASH_ROOMS` Durable Object) are configured in `wrangler.jsonc`, with the Worker entrypoint at `src/worker.ts`.

## Tests & Formatting

```bash
npm run test        # Vitest unit tests
npm run test:e2e    # Playwright E2E smoke tests
npm run lint        # Prettier check
npm run format      # Prettier write
```

## Design System

**Zürich Studio 27** (`DESIGN.md`): Light-first Swiss studio paper (`#F6F5F1`) with Signal Tangerine (`#E85A1B`) and toggleable dark studio mode (`#0E0E10`), `Archivo` + `DM Sans` + `IBM Plex Mono`.
