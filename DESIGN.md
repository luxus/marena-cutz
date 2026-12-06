---
name: Marena Architectural
colors:
  dark:
    background: '#0B0B0C'
    surface: '#121215'
    surface-subtle: '#19191E'
    on-surface: '#F4F3EF'
    on-surface-variant: '#9E9B93'
    accent: '#FF6B2C'
    on-accent: '#0B0B0C'
    outline: '#32323B'
    outline-variant: '#222229'
  light:
    background: '#F5F4F0'
    surface: '#FCFCFA'
    surface-subtle: '#EAE8E1'
    on-surface: '#111112'
    on-surface-variant: '#57544D'
    accent: '#E55417'
    on-accent: '#FFFFFF'
    outline: '#C4C0B7'
    outline-variant: '#DCD9CF'
  chair-accents:
    teal: '#20B2A3 / #128579'
    pink: '#DC7AA4 / #C25180'
    orange: '#FF6B2C / #E55417'
typography:
  display: Archivo (800, -0.045em tracking, 0.90 line-height)
  sans: DM Sans (400/500/600/700)
  mono: IBM Plex Mono (tabular numbers for CHF pricing, schedules, and UI controls)
---

# Marena Cutz — Marena Architectural

## Principles

- **Dark-First Obsidian (`#0B0B0C`) & Studio Paper Light (`#F5F4F0`):** Defaults to dark obsidian with an instant theme toggle synced across `html.dark`/`.light`, `data-mode`, `localStorage`, and EmDash's `theme` cookie.
- **Dual Hero Photography (`darkVariant`):** Full-bleed viewport hero renders `/images/salon-hero-new.png` in dark mode and `/images/about-salon-hero.png` in light mode via EmDash `darkVariant` (`options: { darkVariant: true }`), with mode-calibrated top and bottom edge scrims.
- **Zero-Radius Hairline Grid:** `0px` corner radius (`rounded-none`), `1px` `outline-variant` hairlines, zero card wrappers or filter pill clutter.
- **Native EmDash Multilang (i18n):** Deutsch (`de`, unprefixed `/`) default with English (`/en`), Français (`/fr`), and Italiano (`/it`) routes and D1 `translation_group` entries.
