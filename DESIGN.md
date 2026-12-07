---
version: alpha
name: Marena Architectural
description: Dark-first Swiss architectural design system for Marena Cutz (Bülach) featuring Studio and Pale theme presets, unified Gantari typography (300 Light display headings matching the logo), 0px geometry, and @ui-sdk/svelte primitives.
---

# Marena Cutz Design System

## Overview

Marena Architectural translates the physical studio of Marena Cutz at Kasernenstrasse 4 in Bülach into a disciplined, high-contrast web interface. The aesthetic balances sharp architectural structure (`0px` corners, hairline dividers, full-bleed viewport photography) with effortless legibility and warm editorial restraint.

Two complete color themes are supported natively via `@ui-sdk/core` preferences (`data-theme` and `data-mode`, initialized without FOUC before first paint): **Pale** (default warmer charcoal `#131313` dark mode with `#ffb68b` peach accents, plus `#f5f3f0` light paper) and **Studio** (high-contrast obsidian `#0b0b0c` dark mode and crisp `#f5f4f0` paper light mode). Users can also switch typography live in the footer between **Gantari Light** (default), **Space Grotesk**, **Overpass ExtraLight**, **Open Sauce One Light**, and **Metropolis Light**. Both themes adapt the full-bleed hero photography seamlessly through EmDash `darkVariant` media switching and serve four locales (`de`, `en`, `fr`, `it`) under a unified visual grammar.

## Colors

Color tokens organize surface elevation, readable foreground contrast (WCAG AA `>= 4.5:1`), interactive emphasis, and physical studio chair coding across **Studio** (`studio`) and **Pale** (`pale`) presets in dark and light modes.

- **Pale Dark (Default) & Light:** Warmer charcoal ground (`#131313`) and `#1c1b1b` surface paired with pale peach (`#ffb68b`) accents and muted sandstone grey (`#c7b4a8`) secondary copy, complemented by warm parchment paper (`#f5f3f0`) and `#b85226` accents in light mode.
- **Studio Dark:** Pure obsidian ground (`#0b0b0c`), deep graphite cards (`#121215` / `#19191e`), bone white foreground (`#f4f3ef`), muted warm stone copy (`#9e9b93`), and vibrant signal orange accent (`#ff6b2c`) paired with obsidian button labels (`#0b0b0c`).
- **Studio Light:** Matte architectural paper ground (`#f5f4f0`), elevated linen white (`#fcfcfa`), deep charcoal ink (`#111112`), and darkened terracotta orange (`#c4410c`) for high contrast on white text.
- **Chair Accents & Semantics:** Each barber station carries its physical chair color (**Teal** `#20b2a3`, **Pink** `#dc7aa4`, **Orange** `#ff6b2c`) while semantic states reserve green (`#34d399`) strictly for live opening hours and coral (`#ff7b6b`) for validation feedback.

```yaml
colors:
  primary: '#f4f3ef'
  on-primary: '#0b0b0c'
  accent: '#ff6b2c'
  on-accent: '#0b0b0c'
  accent-soft: '#261711'
  background: '#0b0b0c'
  surface: '#121215'
  surface-subtle: '#19191e'
  surface-ink: '#070708'
  on-surface: '#f4f3ef'
  on-surface-variant: '#9e9b93'
  outline: '#32323b'
  outline-variant: '#222229'
  status-open: '#34d399'
  error: '#ff7b6b'
  on-error: '#1a0604'
  chair-teal: '#20b2a3'
  chair-pink: '#dc7aa4'
  chair-orange: '#ff6b2c'
  light-background: '#f5f4f0'
  light-surface: '#fcfcfa'
  light-surface-subtle: '#eae8e1'
  light-surface-ink: '#111112'
  light-on-surface: '#111112'
  light-on-surface-variant: '#57544d'
  light-primary: '#111112'
  light-on-primary: '#f5f4f0'
  light-accent: '#c4410c'
  light-accent-hover: '#a63408'
  light-on-accent: '#ffffff'
  light-accent-soft: '#fbeee8'
  light-chair-teal: '#128579'
  light-chair-pink: '#c25180'
  light-chair-orange: '#c4410c'
  light-status-open: '#15803d'
  light-outline: '#c4c0b7'
  light-outline-variant: '#dcd9cf'
  light-error: '#c83222'
  light-on-error: '#ffffff'
  pale-dark-background: '#131313'
  pale-dark-surface: '#1c1b1b'
  pale-dark-surface-subtle: '#252424'
  pale-dark-surface-ink: '#0e0e0e'
  pale-dark-on-surface: '#e5e2e1'
  pale-dark-on-surface-variant: '#c7b4a8'
  pale-dark-primary: '#ffb68b'
  pale-dark-on-primary: '#3b1900'
  pale-dark-accent: '#ffb68b'
  pale-dark-on-accent: '#3b1900'
  pale-dark-accent-soft: '#2a211c'
  pale-dark-chair-teal: '#8ce4df'
  pale-dark-chair-pink: '#e2a4bf'
  pale-dark-chair-orange: '#ffb68b'
  pale-dark-status-open: '#7dd3a8'
  pale-dark-outline: '#7c675b'
  pale-dark-outline-variant: '#3a312c'
  pale-dark-error: '#ffb4ab'
  pale-dark-on-error: '#690005'
  pale-light-background: '#f5f3f0'
  pale-light-surface: '#faf8f5'
  pale-light-surface-subtle: '#e8e4df'
  pale-light-surface-ink: '#1c1816'
  pale-light-on-surface: '#2c2520'
  pale-light-on-surface-variant: '#5c5248'
  pale-light-primary: '#2c2520'
  pale-light-on-primary: '#f5f3f0'
  pale-light-accent: '#b85226'
  pale-light-accent-hover: '#9a421d'
  pale-light-on-accent: '#ffffff'
  pale-light-accent-soft: '#f5e6dc'
  pale-light-chair-teal: '#2e7d78'
  pale-light-chair-pink: '#b35c7e'
  pale-light-chair-orange: '#b85226'
  pale-light-status-open: '#2d7a4f'
  pale-light-outline: '#b8afa4'
  pale-light-outline-variant: '#d9d3ca'
  pale-light-error: '#b83227'
  pale-light-on-error: '#ffffff'
```

## Typography

The type system centers on a single cohesive variable typeface, **Gantari** (loaded via Google Fonts `300..800`), bridging the wordmark and the entire page UI. Hero photography display lettering (`<h1>`) uses **Gantari Medium (`500`)** for confident mobile and desktop contrast over studio lighting, while solid-ground section headings (`<h2>`) use **Gantari Light (`300`)** with crisp architectural tracking (`-0.025em`) to echo the light geometric strokes of the MARENA CUTZ logo. Body copy (`400`), navigation/metadata (`500`), and subheadings/CTAs (`600`) step cleanly in weight across **Gantari**, with numeric values (CHF prices, durations, opening hours, and phone numbers) styled via `font-variant-numeric: tabular-nums`.

Below the exempt above-the-fold hero display `<h1>`, the entire interface locks onto **3 body scale steps** (`48px` desktop / `32px` mobile section headings, `16px` body prose and subheadings differentiated by `600` weight, and `14px` navigation and metadata). No text rendered above the fold drops below `13px`, and all UI copy avoids tracked-out `ALL CAPS` in favor of clean sentence case with a comfortable `65ch` maximum line measure.

```yaml
typography:
  hero-display:
    fontFamily: Gantari
    fontSize: 64px
    fontWeight: 500
    lineHeight: 0.94
    letterSpacing: -0.03em
  headline-section-lg:
    fontFamily: Gantari
    fontSize: 48px
    fontWeight: 300
    lineHeight: 1.06
    letterSpacing: -0.025em
  headline-section-sm:
    fontFamily: Gantari
    fontSize: 32px
    fontWeight: 300
    lineHeight: 1.06
    letterSpacing: -0.025em
  subheading-display:
    fontFamily: Gantari
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.02em
  body-md:
    fontFamily: Gantari
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  label-sm:
    fontFamily: Gantari
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0em
```

## Layout

Pages sit inside a centered `1280px` (`max-w-7xl`) architectural container with responsive `16px` mobile and `24px` desktop horizontal padding (`12`-column CSS Grid on desktop sections). The opening hero bleeds directly to the top edge (`y = 0`) behind a transparent, borderless single-line navigation header (`header-top`); on mobile viewports (`< 1024px`), a fixed 5-slot dock centers the primary booking trigger between navigation anchors for immediate thumb reach.

Sections separate vertically using `1px` `outline-variant` horizontal rules and generous section breathing room (`64px` mobile / `96px` desktop) rather than stacked outer card borders. Grids collapse multi-column splits via `gap-px` hairline dividers (`bg-outline-variant` grids) so pricing panels and barber portraits align edge-to-edge cleanly on every viewport with zero horizontal overflow.

```yaml
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 64px
  container-max: 1280px
  gutter-mobile: 16px
  gutter-desktop: 24px
  section-y-mobile: 64px
  section-y-desktop: 96px
  columns-mobile: 4
  columns-desktop: 12
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`background` -> `surface` -> `surface-subtle`) and crisp `1px` hairlines (`outline` and `outline-variant`) rather than diffused drop shadows. Content panels share a calm flat plane; nested border cages are avoided in favor of surface fill shifts and dividing lines.

Floating layers use calibrated atmospheric translucency:

- **Top Scrim & Bottom Scrim:** Mode-specific linear gradients behind hero typography (`--hero-scrim-top` and `--hero-scrim-bottom`) guarantee crisp foreground legibility without dulling the photography across the entire frame.
- **Scrolled Header (`header-scrolled`):** Shifts from completely transparent (`y = 0`) to `92%` surface opacity with `backdrop-filter: blur(14px)` and a `1px` `outline-variant` bottom hairline after `24px` scroll.
- **Modal & Drawer Overlay:** `@ui-sdk/svelte/dialog` backdrops dim the canvas (`rgba(0, 0, 0, 0.55)`) with `blur(4px)` while floating panels carry `shadow-2xl` strictly for dialog separation.

## Shapes

Visual geometry enforces **Architectural Sharpness**: `0px` border radius (`rounded-none`) everywhere. Primary CTAs, outlined secondary controls, `@ui-sdk/svelte` segmented theme pickers, calendar day cells, select triggers, OTP slots, drawers, and portrait media frames meet at exact `90deg` corners. Hairline borders remain `1px` (`outline-variant` at rest, `outline` or `accent` on hover/focus/active state) with a subtle `2px` accent left indicator reserved exclusively for active status rows (such as today's opening hours).

```yaml
rounded:
  none: 0px
```

## Motion & Micro-interaction

Motion stays disciplined, purposeful, and non-decorative. Interactive transitions always name explicit properties (`background-color`, `color`, `border-color`, `opacity`, `transform`, never `transition: all`) and move on crisp ease-out deceleration (`cubic-bezier(0.22, 1, 0.36, 1)`). Nothing loops idly when at rest.

Theme and mode toggles inside `@src/components/ThemeSwitcher.svelte` use the View Transitions API (`document.startViewTransition`) when available to cross-fade surface swaps cleanly. Hero photography applies subtle scroll-linked vertical parallax (`0.14x` up to `120px`), and scroll-reveal blocks entrance-animate once via IntersectionObserver. Every animated rule, parallax handler, carousel timer, and View Transition honors `@media (prefers-reduced-motion: reduce)`.

| Role              | Duration | Delay | Easing                           | Usage                                      |
| :---------------- | :------- | :---- | :------------------------------- | :----------------------------------------- |
| `state-change`    | `150ms`  | `0ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Button, link, and border state transitions |
| `indicator-slide` | `180ms`  | `0ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Segmented control active pill movement     |
| `surface-enter`   | `220ms`  | `0ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Dialog drawer sheet slide-up entrance      |
| `surface-exit`    | `160ms`  | `0ms` | `ease`                           | Drawer backdrop fade-out                   |
| `media-zoom`      | `500ms`  | `0ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Subtle portrait and photo hover scale      |

## Voice & Content Strategy

- **Tone of voice:** Direct, grounded, and craftsmanship-focused. Copy states offerings clearly and skips generic marketing filler, philosophical manifestos, and punctuation clutter (never use em-dashes in UI copy).
- **Capitalization:** Sentence case across navigation links, section headings (`h2`, `h3`), buttons, form labels, service durations, and footer metadata. Only two-letter ISO language switches (`DE / EN / FR / IT`) use standard uppercase abbreviations.
- **Headings & structure:** Sections start directly with `h1` or `h2` headings with zero pre-heading kicker lines or non-interactive badge clutter.
- **Button labels & actions:** Verb-led labels describing the exact outcome (`Termin buchen`, `Bei Angelo buchen`, `In Google Maps öffnen`), paired inline with live localsearch availability (`Über 10 verfügbar, nächster am Morgen · 09:00`).
- **Numbers, dates & units:** Swiss conventions (`CHF` suffix, `24h` `HH:MM–HH:MM` schedules, `+41` spacing) set in `Gantari` with `tabular-nums`; localized formatting handled cleanly across `de-CH`, `en`, `fr-CH`, and `it-CH`.
- **Empty, loading & error states:** Booking flows display concrete live states (`Suche nach dem nächsten Termin`, `Aktuell keine Online-Termine frei`) with direct email inquiry fallbacks containing prefilled barber/service context.

## Components

Interactive controls and overlays are built on `@ui-sdk/svelte` primitives and `@ui-sdk/core` global preferences, customized directly through the studio token system defined in `@src/styles/global.css` and `@src/lib/themes.ts`:

- **Dialog & Drawers (`@src/components/Drawer.svelte`, `@src/components/BookingDrawer.svelte`):** `@ui-sdk/svelte/dialog` (`modal={true}`, mobile full-height or bottom-anchored sheets, desktop centered panels) plus `Select`, `Field`, `Input`, `OTPInput`, `Checkbox`, and `Button` controls.
- **Buttons (`@src/components/HeroBookingButton.svelte`, `@src/components/BookingTrigger.svelte`, `@src/components/BarberPricePanel.svelte`):** Sharp `0px` accent CTA flipping cleanly to `primary`/`on-primary` on hover, paired inline with a live availability bar.
- **Calendar & Timeline (`@src/components/ui/calendar/Calendar.svelte`, `@src/components/ui/timeline/StudioTimeline.svelte`):** ISO-date-string `@ui-sdk/svelte/calendar` grid highlighting available booking dates, plus editorial `@ui-sdk/svelte/timeline` showing chair milestones.
- **Theme Switcher (`@src/components/ThemeSwitcher.svelte`):** `@ui-sdk/svelte/preferences` orchestrating `@ui-sdk/svelte/segmented-control` (`Studio` / `Pale`) and dark/light mode toggle in the footer.
- **Location & Hours (`@src/components/OpeningHours.svelte`, `@src/components/StudioLocation.astro`):** Borderless surface schedule with real-time Zurich studio open/closed indicator and map controls.

```yaml
components:
  button-primary:
    backgroundColor: '{colors.accent}'
    textColor: '{colors.on-accent}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
    padding: 16px
  button-primary-hover:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
  button-primary-light:
    backgroundColor: '{colors.light-accent}'
    textColor: '{colors.light-on-accent}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
  button-primary-light-hover:
    backgroundColor: '{colors.light-accent-hover}'
    textColor: '{colors.light-on-accent}'
  button-secondary:
    backgroundColor: '{colors.background}'
    textColor: '{colors.on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
    padding: 12px
  surface-panel:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.on-surface}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
    padding: 24px
  surface-panel-subtle:
    backgroundColor: '{colors.surface-subtle}'
    textColor: '{colors.on-surface-variant}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  hero-backdrop-ink:
    backgroundColor: '{colors.surface-ink}'
    textColor: '{colors.on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  status-banner-accent:
    backgroundColor: '{colors.accent-soft}'
    textColor: '{colors.on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  status-open-badge:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.status-open}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  error-banner:
    backgroundColor: '{colors.on-error}'
    textColor: '{colors.error}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  chair-badge-teal:
    backgroundColor: '{colors.background}'
    textColor: '{colors.chair-teal}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  chair-badge-pink:
    backgroundColor: '{colors.background}'
    textColor: '{colors.chair-pink}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  chair-badge-orange:
    backgroundColor: '{colors.background}'
    textColor: '{colors.chair-orange}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  divider-frame-studio:
    backgroundColor: '{colors.outline}'
    textColor: '{colors.on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  divider-subtle-studio:
    backgroundColor: '{colors.outline-variant}'
    textColor: '{colors.on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  surface-light:
    backgroundColor: '{colors.light-surface}'
    textColor: '{colors.light-on-surface}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
  surface-light-subtle:
    backgroundColor: '{colors.light-surface-subtle}'
    textColor: '{colors.light-on-surface-variant}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  light-paper-ground:
    backgroundColor: '{colors.light-background}'
    textColor: '{colors.light-primary}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
  light-ink-band:
    backgroundColor: '{colors.light-surface-ink}'
    textColor: '{colors.light-on-primary}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  light-accent-soft:
    backgroundColor: '{colors.light-accent-soft}'
    textColor: '{colors.light-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  light-status-open:
    backgroundColor: '{colors.light-surface}'
    textColor: '{colors.light-status-open}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  light-error:
    backgroundColor: '{colors.light-error}'
    textColor: '{colors.light-on-error}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  light-outline-control:
    backgroundColor: '{colors.light-outline}'
    textColor: '{colors.light-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  light-outline-divider:
    backgroundColor: '{colors.light-outline-variant}'
    textColor: '{colors.light-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  light-chair-teal:
    backgroundColor: '{colors.light-chair-teal}'
    textColor: '{colors.light-on-accent}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  light-chair-pink:
    backgroundColor: '{colors.light-chair-pink}'
    rounded: '{rounded.none}'
  light-chair-orange:
    backgroundColor: '{colors.light-chair-orange}'
    textColor: '{colors.light-on-accent}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-dark-cta:
    backgroundColor: '{colors.pale-dark-primary}'
    textColor: '{colors.pale-dark-on-primary}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
  pale-dark-accent-cta:
    backgroundColor: '{colors.pale-dark-accent}'
    textColor: '{colors.pale-dark-on-accent}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
  pale-dark-ground:
    backgroundColor: '{colors.pale-dark-background}'
    textColor: '{colors.pale-dark-on-surface}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
  pale-dark-surface:
    backgroundColor: '{colors.pale-dark-surface}'
    textColor: '{colors.pale-dark-on-surface-variant}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-dark-subtle:
    backgroundColor: '{colors.pale-dark-surface-subtle}'
    textColor: '{colors.pale-dark-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-dark-ink:
    backgroundColor: '{colors.pale-dark-surface-ink}'
    textColor: '{colors.pale-dark-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-dark-accent-soft:
    backgroundColor: '{colors.pale-dark-accent-soft}'
    textColor: '{colors.pale-dark-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-dark-status-open:
    backgroundColor: '{colors.pale-dark-background}'
    textColor: '{colors.pale-dark-status-open}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-dark-error:
    backgroundColor: '{colors.pale-dark-on-error}'
    textColor: '{colors.pale-dark-error}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-dark-outline:
    backgroundColor: '{colors.pale-dark-outline}'
    rounded: '{rounded.none}'
  pale-dark-outline-variant:
    backgroundColor: '{colors.pale-dark-outline-variant}'
    textColor: '{colors.pale-dark-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-dark-chair-teal:
    backgroundColor: '{colors.pale-dark-background}'
    textColor: '{colors.pale-dark-chair-teal}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-dark-chair-pink:
    backgroundColor: '{colors.pale-dark-background}'
    textColor: '{colors.pale-dark-chair-pink}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-dark-chair-orange:
    backgroundColor: '{colors.pale-dark-background}'
    textColor: '{colors.pale-dark-chair-orange}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-light-cta:
    backgroundColor: '{colors.pale-light-primary}'
    textColor: '{colors.pale-light-on-primary}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
  pale-light-accent:
    backgroundColor: '{colors.pale-light-accent}'
    textColor: '{colors.pale-light-on-accent}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
  pale-light-accent-hover:
    backgroundColor: '{colors.pale-light-accent-hover}'
    textColor: '{colors.pale-light-on-accent}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
  pale-light-ground:
    backgroundColor: '{colors.pale-light-background}'
    textColor: '{colors.pale-light-on-surface}'
    typography: '{typography.body-md}'
    rounded: '{rounded.none}'
  pale-light-surface:
    backgroundColor: '{colors.pale-light-surface}'
    textColor: '{colors.pale-light-on-surface-variant}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-light-subtle:
    backgroundColor: '{colors.pale-light-surface-subtle}'
    textColor: '{colors.pale-light-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-light-ink:
    backgroundColor: '{colors.pale-light-surface-ink}'
    textColor: '{colors.pale-light-on-primary}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-light-accent-soft:
    backgroundColor: '{colors.pale-light-accent-soft}'
    textColor: '{colors.pale-light-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-light-status-open:
    backgroundColor: '{colors.pale-light-surface}'
    textColor: '{colors.pale-light-status-open}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-light-error:
    backgroundColor: '{colors.pale-light-error}'
    textColor: '{colors.pale-light-on-error}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-light-outline:
    backgroundColor: '{colors.pale-light-outline}'
    textColor: '{colors.pale-light-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-light-outline-variant:
    backgroundColor: '{colors.pale-light-outline-variant}'
    textColor: '{colors.pale-light-on-surface}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-light-chair-teal:
    backgroundColor: '{colors.pale-light-surface}'
    textColor: '{colors.pale-light-chair-teal}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
  pale-light-chair-pink:
    backgroundColor: '{colors.pale-light-chair-pink}'
    rounded: '{rounded.none}'
  pale-light-chair-orange:
    backgroundColor: '{colors.pale-light-surface}'
    textColor: '{colors.pale-light-chair-orange}'
    typography: '{typography.label-sm}'
    rounded: '{rounded.none}'
```

## Do's and Don'ts

- **Do** preserve the single-family **Gantari** hierarchy (`300` Light display matching the logo + `400`/`500`/`600` body & controls with `tabular-nums`) and the **3-step body typography scale** below the hero (`48px`/`32px`, `16px`, `14px`), keeping every text element above the fold at `>= 13px`.
- **Do** keep corners sharp (`0px`), headers transparent and borderless at `y = 0`, and interactive transitions explicitly typed with `prefers-reduced-motion` support.
- **Do** route interactive dialogs, calendars, selects, OTP fields, segmented theme switches, and timelines through `@ui-sdk/svelte` and `@ui-sdk/core`.
- **Don't** add pre-heading `ALL CAPS` kickers above `h1`/`h2`, decorative non-interactive status chips, em-dashes in UI copy, or `transition: all`.
- **Don't** nest bordered cards inside bordered sections when `1px` hairlines or tonal `bg-surface` stepping achieves cleaner hierarchy.
- **Don't** split the opening hero into dual stacked buttons or narrow 50/50 split boxes that compress the studio photography.
