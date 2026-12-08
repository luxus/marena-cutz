import { createLocalStorage, createPreference } from '@ui-sdk/core';

export interface ThemeMeta {
  id: 'pale' | 'soft' | 'studio';
  label: string;
  swatch: string;
  metaDark: string;
  metaLight: string;
}

export const THEMES: readonly ThemeMeta[] = [
  {
    id: 'pale',
    label: 'Pale',
    swatch: '#ffb68b',
    metaDark: '#131313',
    metaLight: '#f5f3f0',
  },
  {
    id: 'soft',
    label: 'Soft',
    swatch: '#c4957a',
    metaDark: '#141415',
    metaLight: '#f3f3f1',
  },
  {
    id: 'studio',
    label: 'Studio',
    swatch: '#ff6b2c',
    metaDark: '#0b0b0c',
    metaLight: '#f5f4f0',
  },
] as const;

export type ThemeName = (typeof THEMES)[number]['id'];
export type ThemeMode = 'dark' | 'light';
export type LogoAccent = 'teal' | 'orange';

export const VALID_THEMES = ['pale', 'soft', 'studio'] as const;
export const VALID_MODES = ['dark', 'light'] as const;
export const VALID_LOGO_ACCENTS = ['teal', 'orange'] as const;

export const LOGO_ACCENTS: readonly { id: LogoAccent; label: string }[] = [
  { id: 'teal', label: 'Teal' },
  { id: 'orange', label: 'Orange' },
] as const;

export const defaultTheme: ThemeName = 'pale';
export const defaultMode: ThemeMode = 'dark';
export const defaultLogoAccent: LogoAccent = 'orange';

export interface FontMeta {
  id: 'hubot-sans' | 'gantari' | 'space-grotesk' | 'overpass' | 'open-sauce-one' | 'metropolis';
  label: string;
}

export const FONTS: readonly FontMeta[] = [
  { id: 'hubot-sans', label: 'Hubot Sans' },
  { id: 'gantari', label: 'Gantari Light' },
  { id: 'space-grotesk', label: 'Space Grotesk' },
  { id: 'overpass', label: 'Overpass ExtraLight' },
  { id: 'open-sauce-one', label: 'Open Sauce One Light' },
  { id: 'metropolis', label: 'Metropolis Light' },
] as const;

export type FontName = (typeof FONTS)[number]['id'];

export const VALID_FONTS = [
  'hubot-sans',
  'gantari',
  'space-grotesk',
  'overpass',
  'open-sauce-one',
  'metropolis',
] as const;

export const defaultFont: FontName = 'hubot-sans';

const FONTSOURCE_WEIGHTS = ['300', '400', '500', '600', '700'] as const;

export const FONT_STYLESHEETS: Record<FontName, readonly string[]> = {
  // Hubot Sans is loaded globally by default in BaseLayout.astro
  'hubot-sans': [],
  gantari: [
    'https://fonts.googleapis.com/css2?family=Gantari:ital,wght@0,300..800;1,300..500&display=swap',
  ],
  'space-grotesk': [
    'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&display=swap',
  ],
  overpass: ['https://fonts.googleapis.com/css2?family=Overpass:wght@200..700&display=swap'],
  'open-sauce-one': FONTSOURCE_WEIGHTS.map(
    (w) => `https://cdn.jsdelivr.net/npm/@fontsource/open-sauce-one/${w}.css`
  ),
  metropolis: FONTSOURCE_WEIGHTS.map(
    (w) => `https://cdn.jsdelivr.net/npm/@fontsource/metropolis/${w}.css`
  ),
};

export function ensureFontStylesheets(font: FontName): void {
  if (typeof document === 'undefined') return;
  const urls = FONT_STYLESHEETS[font];
  if (!urls || urls.length === 0) return;

  for (const href of urls) {
    if (document.querySelector(`link[data-font-sheet="${font}"][href="${href}"]`)) continue;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.fontSheet = font;
    document.head.appendChild(link);
  }
}

export function getThemeMetaColor(theme: string, mode: string): string {
  const entry = THEMES.find((t) => t.id === theme) ?? THEMES[0];
  return mode === 'light' ? entry.metaLight : entry.metaDark;
}

export const themePreference = createPreference({
  values: VALID_THEMES,
  defaultValue: defaultTheme,
  attribute: 'data-theme',
  global: true,
  storage: createLocalStorage('theme'),
});

export const modePreference = createPreference({
  values: VALID_MODES,
  defaultValue: defaultMode,
  attribute: 'data-mode',
  global: true,
  storage: createLocalStorage('mode'),
});

export const fontPreference = createPreference({
  values: VALID_FONTS,
  defaultValue: defaultFont,
  attribute: 'data-font',
  global: true,
  storage: createLocalStorage('font'),
});

export const logoAccentPreference = createPreference({
  values: VALID_LOGO_ACCENTS,
  defaultValue: defaultLogoAccent,
  attribute: 'data-logo-accent',
  global: true,
  storage: createLocalStorage('logoAccent'),
});
