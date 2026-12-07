<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button';
  import { openBookingDrawer } from '../lib/ui.svelte.js';

  let {
    variant = 'header',
    extraClass = '',
    label = 'Termin buchen',
    showArrow = true,
    barberSlug = null,
  }: {
    variant?: 'primary' | 'header' | 'dock';
    extraClass?: string;
    label?: string;
    showArrow?: boolean;
    barberSlug?: string | null;
  } = $props();

  const baseClass = $derived(
    variant === 'dock'
      ? 'relative flex h-full w-full flex-col items-center justify-center gap-1 py-2.5 text-sm font-semibold whitespace-nowrap text-accent transition-colors hover:text-on-surface cursor-pointer'
      : variant === 'header'
        ? 'inline-flex items-center justify-center gap-2 rounded-none border border-accent bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition-colors hover:border-on-surface hover:bg-primary hover:text-on-primary cursor-pointer'
        : 'btn-arch-primary'
  );
</script>

<Button
  aria-haspopup="dialog"
  onclick={() => openBookingDrawer({ barberSlug })}
  class="{baseClass} {extraClass}"
>
  {#if variant === 'dock'}
    <span
      class="pointer-events-none absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 bg-accent"
      aria-hidden="true"
    ></span>
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="square"
      stroke-linejoin="miter"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="17" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
    <span>{label}</span>
  {:else}
    <span>{label}</span>
    {#if showArrow}
      <span aria-hidden="true">↗</span>
    {/if}
  {/if}
</Button>
