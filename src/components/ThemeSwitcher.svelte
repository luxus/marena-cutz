<script lang="ts">
  import { defaultTheme } from '../lib/themes';
  import { userTheme } from '../lib/ui.svelte.js';

  let {
    toLightLabel = 'Zum Hellmodus wechseln',
    toDarkLabel = 'Zum Dunkelmodus wechseln',
  }: {
    toLightLabel?: string;
    toDarkLabel?: string;
  } = $props();

  const theme = defaultTheme;
  const modeIcon = $derived(userTheme.mode === 'dark' ? '☀︎' : '☾');
  const activeAriaLabel = $derived(userTheme.mode === 'dark' ? toLightLabel : toDarkLabel);

  if (typeof document !== 'undefined') {
    const html = document.documentElement;
    if (html.dataset.mode && html.dataset.mode !== userTheme.mode) {
      userTheme.mode = html.dataset.mode;
    }
    userTheme.theme = theme;
    html.dataset.theme = theme;
  }

  function applyMode(newMode: 'light' | 'dark') {
    const doChange = () => {
      userTheme.theme = theme;
      userTheme.mode = newMode;

      const html = document.documentElement;
      html.dataset.theme = theme;
      html.dataset.mode = newMode;
      html.classList.remove('light', 'dark');
      html.classList.add(newMode);

      localStorage.setItem('theme', theme);
      localStorage.setItem('mode', newMode);
      document.cookie = `theme=${newMode}; path=/; max-age=31536000; SameSite=Lax`;

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', newMode === 'dark' ? '#0b0b0c' : '#f5f4f0');
      }

      const url = new URL(window.location.href);
      url.searchParams.set('theme', theme);
      url.searchParams.set('mode', newMode);
      history.replaceState(null, '', url.toString());
    };

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && document.startViewTransition) {
      document.startViewTransition(doChange);
    } else {
      doChange();
    }
  }

  function toggleMode() {
    applyMode(userTheme.mode === 'dark' ? 'light' : 'dark');
  }
</script>

<button
  class="flex h-8 w-8 items-center justify-center rounded-none border border-outline-variant bg-surface/85 text-on-surface hover:border-on-surface hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent transition-colors cursor-pointer"
  aria-label={activeAriaLabel}
  onclick={toggleMode}
  type="button"
>
  <span class="text-xs leading-none" aria-hidden="true">{modeIcon}</span>
</button>
