<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    open = $bindable(false),
    title = '',
    closeAria = 'Schliessen',
    maxWidthClass = 'max-w-lg',
    fullScreenMobile = false,
    children,
  }: {
    open: boolean;
    title: string;
    closeAria?: string;
    maxWidthClass?: string;
    fullScreenMobile?: boolean;
    children?: Snippet;
  } = $props();

  let panel: HTMLDivElement | undefined = $state();
  let previouslyFocused: HTMLElement | null = null;
  const headingId = `drawer-title-${Math.random().toString(36).slice(2, 9)}`;

  function close() {
    open = false;
  }

  function getFocusable(root: HTMLElement): HTMLElement[] {
    const selector =
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
    return Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
      (el) => el.tabIndex !== -1 && !el.hasAttribute('disabled') && el.getClientRects().length > 0
    );
  }

  function onKeydown(e: KeyboardEvent) {
    if (!open) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }

    if (e.key !== 'Tab' || !panel) return;

    const focusable = getFocusable(panel);
    if (focusable.length === 0) {
      e.preventDefault();
      panel.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (e.shiftKey) {
      if (active === first || !panel.contains(active)) {
        e.preventDefault();
        last.focus();
      }
    } else if (active === last || !panel.contains(active)) {
      e.preventDefault();
      first.focus();
    }
  }

  $effect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const id = requestAnimationFrame(() => {
      if (!panel) return;
      const focusable = getFocusable(panel);
      (focusable[0] ?? panel).focus();
    });

    return () => {
      cancelAnimationFrame(id);
      document.body.style.overflow = prevOverflow;
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
      previouslyFocused = null;
    };
  });

  function portal(node: HTMLElement) {
    document.body.appendChild(node);
    $effect(() => () => node.remove());
  }
</script>

<svelte:window onkeydown={onKeydown} />

{#if open}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div
    use:portal
    class="drawer-backdrop fixed inset-0 z-[100] bg-black/55 backdrop-blur-sm"
    onclick={close}
    aria-hidden="true"
  ></div>

  <div
    use:portal
    class="fixed inset-0 z-[101] flex justify-center sm:items-center sm:p-4 pointer-events-none {fullScreenMobile
      ? 'items-start'
      : 'items-end'}"
  >
    <div
      bind:this={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      tabindex="-1"
      class="drawer-sheet pointer-events-auto w-full {maxWidthClass} rounded-none bg-surface text-on-surface shadow-2xl outline-none {fullScreenMobile
        ? 'flex flex-col h-[100dvh] max-h-[100dvh] sm:h-auto sm:max-h-[92dvh] overflow-hidden border-0 sm:border sm:border-outline-variant'
        : 'max-h-[88dvh] overflow-y-auto border border-outline-variant'}"
    >
      <div
        class="flex items-center justify-between gap-4 border-b border-outline-variant {fullScreenMobile
          ? 'shrink-0 px-4 py-3 sm:px-6 sm:py-4'
          : 'px-6 py-4'}"
      >
        <h2
          id={headingId}
          class="font-display text-lg font-bold uppercase tracking-tight text-on-surface"
        >
          {title}
        </h2>
        <button
          type="button"
          onclick={close}
          aria-label={closeAria}
          class="grid h-8 w-8 shrink-0 place-items-center rounded-none border border-outline-variant bg-surface-subtle text-on-surface-variant hover:border-on-surface hover:text-on-surface transition-colors cursor-pointer"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div
        class={fullScreenMobile
          ? 'flex flex-1 min-h-0 flex-col overflow-y-auto px-4 py-3 sm:px-6 sm:py-5'
          : 'px-6 py-6'}
      >
        {@render children?.()}
      </div>
    </div>
  </div>
{/if}
