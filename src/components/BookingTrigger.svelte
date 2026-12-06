<script lang="ts">
  import { openBookingDrawer } from '../lib/ui.svelte.js';

  let {
    variant = 'primary',
    size = 'md',
    extraClass = '',
    label = 'Termin buchen',
    showArrow = true,
    barberSlug = null,
  }: {
    variant?: 'primary' | 'secondary' | 'header' | 'inline';
    size?: 'xs' | 'sm' | 'md';
    extraClass?: string;
    label?: string;
    showArrow?: boolean;
    barberSlug?: string | null;
  } = $props();

  const baseClass = $derived(
    variant === 'header'
      ? 'inline-flex items-center justify-center gap-2 rounded-none border border-accent bg-accent px-4 py-2 font-mono-num text-[11px] font-semibold uppercase tracking-[0.12em] text-on-accent transition-colors hover:border-on-surface hover:bg-primary hover:text-on-primary cursor-pointer'
      : variant === 'inline'
        ? 'inline-flex items-center gap-1.5 rounded-none border-b border-outline pb-0.5 font-mono-num text-[11px] uppercase tracking-[0.12em] text-on-surface transition-colors hover:border-accent hover:text-accent cursor-pointer'
        : variant === 'secondary'
          ? 'btn-arch-secondary'
          : 'btn-arch-primary'
  );

  const sizeClass = $derived(
    variant === 'inline' || variant === 'header'
      ? ''
      : size === 'xs'
        ? '!px-4 !py-2.5 !text-[11px]'
        : size === 'sm'
          ? '!px-5 !py-3 !text-xs'
          : ''
  );
</script>

<button
  type="button"
  aria-haspopup="dialog"
  onclick={() => openBookingDrawer({ barberSlug })}
  class="{baseClass} {sizeClass} {extraClass}"
>
  <span>{label}</span>
  {#if showArrow}
    <span aria-hidden="true">↗</span>
  {/if}
</button>
