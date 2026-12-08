<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button';
  import { Preferences, usePreference } from '@ui-sdk/svelte/preferences';
  import {
    SegmentedControl,
    SegmentedControlIndicator,
    SegmentedControlItem,
  } from '@ui-sdk/svelte/segmented-control';
  import {
    Select,
    SelectContent,
    SelectItem,
    SelectItemIndicator,
    SelectTrigger,
    SelectValue,
  } from '@ui-sdk/svelte/select';
  import {
    ensureFontStylesheets,
    fontPreference,
    FONTS,
    getThemeMetaColor,
    LOGO_ACCENTS,
    logoAccentPreference,
    modePreference,
    themePreference,
    THEMES,
    VALID_FONTS,
    type FontName,
    type LogoAccent,
    type ThemeMode,
    type ThemeName,
  } from '../lib/themes';

  let {
    toLightLabel = 'Zum Hellmodus wechseln',
    toDarkLabel = 'Zum Dunkelmodus wechseln',
    pickerAria = 'Farbschema wählen',
    fontPickerAria = 'Schriftart wählen',
    logoAccentAria = 'Logo-Farbe wählen',
    studioLabel = 'Studio',
    paleLabel = 'Pale',
    softLabel = 'Soft',
  }: {
    toLightLabel?: string;
    toDarkLabel?: string;
    pickerAria?: string;
    fontPickerAria?: string;
    logoAccentAria?: string;
    studioLabel?: string;
    paleLabel?: string;
    softLabel?: string;
  } = $props();

  const themeState = usePreference(themePreference);
  const modeState = usePreference(modePreference);
  const fontState = usePreference(fontPreference);
  const logoAccentState = usePreference(logoAccentPreference);

  const activeTheme = $derived<ThemeName>((themeState.current.value as ThemeName) ?? 'pale');
  const activeMode = $derived<ThemeMode>((modeState.current.value as ThemeMode) ?? 'dark');
  const activeFont = $derived<FontName>((fontState.current.value as FontName) ?? 'hubot-sans');
  const activeLogoAccent = $derived<LogoAccent>(
    (logoAccentState.current.value as LogoAccent) ?? 'orange'
  );
  const modeIcon = $derived(activeMode === 'dark' ? '☀︎' : '☾');
  const activeAriaLabel = $derived(activeMode === 'dark' ? toLightLabel : toDarkLabel);

  const fontItems = FONTS.map((f) => ({ value: f.id, label: f.label }));

  const themeLabels = $derived<Record<ThemeName, string>>({
    pale: paleLabel,
    soft: softLabel,
    studio: studioLabel,
  });

  $effect(() => {
    ensureFontStylesheets(activeFont);
  });

  function withTransition(fn: () => void) {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && typeof document !== 'undefined' && document.startViewTransition) {
      document.startViewTransition(fn);
    } else {
      fn();
    }
  }

  function syncDocumentMeta(
    nextTheme: ThemeName,
    nextMode: ThemeMode,
    nextFont = activeFont,
    nextLogoAccent = activeLogoAccent
  ) {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;
    html.dataset.theme = nextTheme;
    html.dataset.mode = nextMode;
    html.dataset.font = nextFont;
    html.dataset.logoAccent = nextLogoAccent;
    html.classList.remove('light', 'dark');
    html.classList.add(nextMode);
    document.cookie = `theme=${nextMode}; path=/; max-age=31536000; SameSite=Lax`;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', getThemeMetaColor(nextTheme, nextMode));
    }
  }

  function selectTheme(next: string | null) {
    if (next !== 'studio' && next !== 'pale' && next !== 'soft') return;
    if (next === activeTheme) return;
    withTransition(() => {
      themePreference.set(next);
      syncDocumentMeta(next, activeMode);
    });
  }

  function selectFont(next: string | null) {
    if (!next || !(VALID_FONTS as readonly string[]).includes(next)) return;
    const fontName = next as FontName;
    if (fontName === activeFont) return;
    ensureFontStylesheets(fontName);
    withTransition(() => {
      fontPreference.set(fontName, { reason: 'press' });
      syncDocumentMeta(activeTheme, activeMode, fontName);
    });
  }

  function selectLogoAccent(next: string | null) {
    if (next !== 'teal' && next !== 'orange') return;
    if (next === activeLogoAccent) return;
    withTransition(() => {
      logoAccentPreference.set(next, { reason: 'press' });
      syncDocumentMeta(activeTheme, activeMode, activeFont, next);
    });
  }

  function toggleMode(event: MouseEvent) {
    const nextMode: ThemeMode = activeMode === 'dark' ? 'light' : 'dark';
    withTransition(() => {
      modePreference.set(nextMode, { reason: 'press', event });
      syncDocumentMeta(activeTheme, nextMode);
    });
  }
</script>

<Preferences preferences={[themePreference, modePreference, fontPreference, logoAccentPreference]}>
  <div class="flex flex-wrap items-center gap-1.5">
    <Select items={fontItems} value={activeFont} onValueChange={selectFont}>
      <SelectTrigger
        aria-label={fontPickerAria}
        data-testid="font-switcher"
        class="inline-flex h-9 items-center justify-between gap-2 rounded-none border border-outline-variant bg-background px-3 text-sm font-medium text-on-surface transition-colors hover:border-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
      >
        <SelectValue class="min-w-0 truncate" />
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
          class="shrink-0 text-on-surface-variant"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </SelectTrigger>
      <SelectContent
        class="z-[120] min-w-48 border border-outline-variant bg-surface p-1 shadow-2xl"
      >
        {#each FONTS as item (item.id)}
          <SelectItem
            value={item.id}
            label={item.label}
            data-testid={`font-option-${item.id}`}
            class="flex items-center justify-between gap-3 px-2.5 py-2 text-sm text-on-surface cursor-pointer data-[highlighted]:bg-surface-subtle data-[selected]:bg-accent-soft data-[selected]:text-accent"
          >
            <span class="min-w-0 truncate">{item.label}</span>
            <SelectItemIndicator class="shrink-0 text-accent" aria-hidden="true">
              ✓
            </SelectItemIndicator>
          </SelectItem>
        {/each}
      </SelectContent>
    </Select>

    <SegmentedControl
      aria-label={pickerAria}
      value={activeTheme}
      onValueChange={selectTheme}
      data-testid="theme-switcher"
      class="h-9 border border-outline-variant bg-background p-0.5"
    >
      <SegmentedControlIndicator class="border border-outline-variant bg-surface-subtle" />
      {#each THEMES as item (item.id)}
        <SegmentedControlItem
          value={item.id}
          data-testid={`theme-option-${item.id}`}
          class="relative z-10 inline-flex h-full items-center gap-1.5 px-2.5 text-sm font-medium text-on-surface-variant transition-colors cursor-pointer data-[checked]:text-on-surface hover:text-on-surface"
        >
          <span
            class="h-2 w-2 shrink-0 border border-outline/60"
            style={`background-color: ${item.swatch};`}
            aria-hidden="true"
          ></span>
          <span>{themeLabels[item.id] ?? item.label}</span>
        </SegmentedControlItem>
      {/each}
    </SegmentedControl>

    <SegmentedControl
      aria-label={logoAccentAria}
      value={activeLogoAccent}
      onValueChange={selectLogoAccent}
      data-testid="logo-accent-switcher"
      class="h-9 border border-outline-variant bg-background p-0.5"
    >
      <SegmentedControlIndicator class="border border-outline-variant bg-surface-subtle" />
      {#each LOGO_ACCENTS as item (item.id)}
        <SegmentedControlItem
          value={item.id}
          aria-label={`Logo ${item.label}`}
          data-testid={`logo-accent-${item.id}`}
          class="relative z-10 inline-flex h-full items-center justify-center px-2.5 transition-colors cursor-pointer"
        >
          <span
            class="h-3 w-3 shrink-0 border border-outline/40 {item.id === 'teal'
              ? 'bg-chair-teal'
              : 'bg-chair-orange'}"
            aria-hidden="true"
          ></span>
        </SegmentedControlItem>
      {/each}
    </SegmentedControl>

    <Button
      class="flex h-9 w-9 items-center justify-center rounded-none border border-outline-variant bg-background text-on-surface hover:border-on-surface hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent transition-colors cursor-pointer"
      aria-label={activeAriaLabel}
      onclick={toggleMode}
      data-testid="mode-switcher"
    >
      <span class="text-sm leading-none" aria-hidden="true">{modeIcon}</span>
    </Button>
  </div>
</Preferences>
