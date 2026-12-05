<script lang="ts">
  import { defaultTheme } from '../lib/themes';
  import { userTheme } from '../lib/ui.svelte.js';

  const theme = defaultTheme;
  const modeIcon = $derived(userTheme.mode === 'dark' ? '☀︎' : '☾');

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

      localStorage.setItem('theme', theme);
      localStorage.setItem('mode', newMode);

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', newMode === 'dark' ? '#0e0e10' : '#f6f5f1');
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
  class="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-surface text-on-surface hover:border-outline hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent transition cursor-pointer"
  aria-label="Hell- oder Dunkelmodus umschalten"
  onclick={toggleMode}
  type="button"
>
  <span class="text-sm leading-none" aria-hidden="true">{modeIcon}</span>
</button>
