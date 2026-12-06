<script lang="ts">
  import { DEFAULT_LOCALE, detectSuggestedLocale, localePath, type SiteLocale } from '../lib/i18n';

  let {
    currentLocale = DEFAULT_LOCALE,
    basePath = '/',
  }: {
    currentLocale?: SiteLocale;
    basePath?: string;
  } = $props();

  const STORAGE_KEY = 'mc-locale-choice';

  const PROMPT_COPY: Record<
    Exclude<SiteLocale, 'de'>,
    { title: string; switchLabel: string; stayLabel: string; closeAria: string }
  > = {
    en: {
      title: 'View this page in English?',
      switchLabel: 'Switch to English',
      stayLabel: 'Auf Deutsch bleiben',
      closeAria: 'Dismiss language suggestion',
    },
    fr: {
      title: 'Afficher cette page en français ?',
      switchLabel: 'Passer en français',
      stayLabel: 'Auf Deutsch bleiben',
      closeAria: 'Fermer la suggestion de langue',
    },
    it: {
      title: 'Visualizzare questa pagina in italiano?',
      switchLabel: 'Passa all’italiano',
      stayLabel: 'Auf Deutsch bleiben',
      closeAria: 'Chiudi suggerimento lingua',
    },
  };

  let suggestedLocale = $state<Exclude<SiteLocale, 'de'> | null>(null);

  $effect(() => {
    if (currentLocale !== DEFAULT_LOCALE) return;
    try {
      if (localStorage.getItem(STORAGE_KEY)) return;
      const langs =
        navigator.languages && navigator.languages.length > 0
          ? navigator.languages
          : navigator.language
            ? [navigator.language]
            : [];
      suggestedLocale = detectSuggestedLocale(langs, currentLocale);
    } catch {
      suggestedLocale = null;
    }
  });

  function stayGerman() {
    try {
      localStorage.setItem(STORAGE_KEY, 'de');
    } catch {
      // Ignore storage errors
    }
    suggestedLocale = null;
  }

  function switchLocale(target: Exclude<SiteLocale, 'de'>) {
    try {
      localStorage.setItem(STORAGE_KEY, target);
    } catch {
      // Ignore storage errors
    }
    window.location.assign(localePath(target, basePath));
  }
  function onWindowKeydown(e: KeyboardEvent) {
    if (suggestedLocale && e.key === 'Escape') {
      e.preventDefault();
      stayGerman();
    }
  }
</script>

<svelte:window onkeydown={onWindowKeydown} />

{#if suggestedLocale}
  {@const copy = PROMPT_COPY[suggestedLocale]}
  <aside
    aria-label={copy.title}
    data-testid="locale-prompt"
    class="fixed bottom-16 lg:bottom-5 right-4 left-4 sm:left-auto sm:max-w-md z-[60] border border-outline-variant bg-surface/95 backdrop-blur-md p-4 shadow-2xl"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="space-y-1">
        <p class="font-mono-num text-[10px] uppercase tracking-[0.12em] text-accent">
          DE / {suggestedLocale.toUpperCase()}
        </p>
        <p class="text-sm font-medium text-on-surface">{copy.title}</p>
      </div>
      <button
        type="button"
        onclick={stayGerman}
        aria-label={copy.closeAria}
        class="grid h-9 w-9 shrink-0 place-items-center border border-outline-variant bg-surface-subtle text-on-surface-variant hover:border-on-surface hover:text-on-surface transition-colors cursor-pointer"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </div>

    <div class="mt-3 flex flex-wrap gap-2">
      <button
        type="button"
        onclick={() => switchLocale(suggestedLocale!)}
        data-testid="locale-prompt-switch"
        class="btn-arch-primary !py-2 !px-3.5 !text-[11px]"
      >
        {copy.switchLabel}
      </button>
      <button
        type="button"
        onclick={stayGerman}
        data-testid="locale-prompt-stay"
        class="btn-arch-secondary !py-2 !px-3.5 !text-[11px]"
      >
        {copy.stayLabel}
      </button>
    </div>
  </aside>
{/if}
