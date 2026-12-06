// Theme allowlists and display names.
// Colour values live exclusively in src/styles/global.css ([data-theme][data-mode] blocks).
// Sync validThemes in BaseLayout.astro inline bootstrap when adding themes.

export const themeNames: Record<string, string> = {
  studio: 'Marena Architectural',
};

export type ThemeName = keyof typeof themeNames;
export type ThemeMode = 'light' | 'dark' | 'system';

export const defaultTheme: ThemeName = 'studio';
export const defaultMode: ThemeMode = 'dark';

export const VALID_THEMES = Object.keys(themeNames) as readonly ThemeName[];
export const VALID_MODES = ['light', 'dark', 'system'] as const;
