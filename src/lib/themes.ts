import { createLocalStorage, createPreference } from '@ui-sdk/core';

export interface ThemeMeta {
  id: 'studio' | 'pale';
  label: string;
  swatch: string;
  metaDark: string;
  metaLight: string;
}

export const THEMES: readonly ThemeMeta[] = [
  {
    id: 'studio',
    label: 'Studio',
    swatch: '#ff6b2c',
    metaDark: '#0b0b0c',
    metaLight: '#f5f4f0',
  },
  {
    id: 'pale',
    label: 'Pale',
    swatch: '#ffb68b',
    metaDark: '#131313',
    metaLight: '#f5f3f0',
  },
] as const;

export type ThemeName = (typeof THEMES)[number]['id'];
export type ThemeMode = 'dark' | 'light';

export const VALID_THEMES = ['studio', 'pale'] as const;
export const VALID_MODES = ['dark', 'light'] as const;

export const defaultTheme: ThemeName = 'studio';
export const defaultMode: ThemeMode = 'dark';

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
