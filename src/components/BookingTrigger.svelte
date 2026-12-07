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
    variant?: 'primary' | 'header';
    extraClass?: string;
    label?: string;
    showArrow?: boolean;
    barberSlug?: string | null;
  } = $props();

  const baseClass = $derived(
    variant === 'header'
      ? 'inline-flex items-center justify-center gap-2 rounded-none border border-accent bg-accent px-4 py-2 font-mono-num text-[11px] font-semibold uppercase tracking-[0.12em] text-on-accent transition-colors hover:border-on-surface hover:bg-primary hover:text-on-primary cursor-pointer'
      : 'btn-arch-primary'
  );
</script>

<Button
  aria-haspopup="dialog"
  onclick={() => openBookingDrawer({ barberSlug })}
  class="{baseClass} {extraClass}"
>
  <span>{label}</span>
  {#if showArrow}
    <span aria-hidden="true">↗</span>
  {/if}
</Button>
