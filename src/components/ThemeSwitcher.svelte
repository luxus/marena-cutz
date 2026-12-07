<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button';
  import { Preferences, usePreference } from '@ui-sdk/svelte/preferences';
  import {
    SegmentedControl,
    SegmentedControlIndicator,
    SegmentedControlItem,
  } from '@ui-sdk/svelte/segmented-control';
  import {
    getThemeMetaColor,
    modePreference,
    themePreference,
    THEMES,
    type ThemeMode,
    type ThemeName,
  } from '../lib/themes';

  let {
    toLightLabel = 'Zum Hellmodus wechseln',
    toDarkLabel = 'Zum Dunkelmodus wechseln',
    pickerAria = 'Farbschema wählen',
    studioLabel = 'Studio',
    paleLabel = 'Pale',
  }: {
    toLightLabel?: string;
    toDarkLabel?: string;
    pickerAria?: string;
    studioLabel?: string;
    paleLabel?: string;
  } = $props();

  const themeState = usePreference(themePreference);
  const modeState = usePreference(modePreference);

  const activeTheme = $derived<ThemeName>((themeState.current.value as ThemeName) ?? 'studio');
  const activeMode = $derived<ThemeMode>((modeState.current.value as ThemeMode) ?? 'dark');
  const modeIcon = $derived(activeMode === 'dark' ? '☀︎' : '☾');
  const activeAriaLabel = $derived(activeMode === 'dark' ? toLightLabel : toDarkLabel);

  const themeLabels = $derived<Record<ThemeName, string>>({
    studio: studioLabel,
    pale: paleLabel,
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

  function syncDocumentMeta(nextTheme: ThemeName, nextMode: ThemeMode) {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;
    html.dataset.theme = nextTheme;
    html.dataset.mode = nextMode;
    html.classList.remove('light', 'dark');
    html.classList.add(nextMode);
    document.cookie = `theme=${nextMode}; path=/; max-age=31536000; SameSite=Lax`;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', getThemeMetaColor(nextTheme, nextMode));
    }
  }

  function selectTheme(next: string | null) {
    if (next !== 'studio' && next !== 'pale') return;
    if (next === activeTheme) return;
    withTransition(() => {
      themePreference.set(next);
      syncDocumentMeta(next, activeMode);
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

<Preferences preferences={[themePreference, modePreference]}>
  <div class="flex items-center gap-1.5">
    <SegmentedControl
      aria-label={pickerAria}
      value={activeTheme}
      onValueChange={selectTheme}
      data-testid="theme-switcher"
      class="h-8 border border-outline-variant bg-background p-0.5"
    >
      <SegmentedControlIndicator class="border border-outline-variant bg-surface-subtle" />
      {#each THEMES as item (item.id)}
        <SegmentedControlItem
          value={item.id}
          data-testid={`theme-option-${item.id}`}
          class="relative z-10 inline-flex h-full items-center gap-1.5 px-2.5 font-mono-num text-[10px] font-medium uppercase tracking-[0.1em] text-on-surface-variant transition-colors cursor-pointer data-[checked]:text-on-surface hover:text-on-surface"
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

    <Button
      class="flex h-8 w-8 items-center justify-center rounded-none border border-outline-variant bg-background text-on-surface hover:border-on-surface hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent transition-colors cursor-pointer"
      aria-label={activeAriaLabel}
      onclick={toggleMode}
      data-testid="mode-switcher"
    >
      <span class="text-xs leading-none" aria-hidden="true">{modeIcon}</span>
    </Button>
  </div>
</Preferences>
