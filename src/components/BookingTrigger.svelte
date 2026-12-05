<script lang="ts">
  import { bookingDrawer } from '../lib/ui.svelte.js';

  let {
    variant = 'primary',
    size = 'md',
    extraClass = '',
    label = 'Termin buchen',
    showArrow = true,
  }: {
    variant?: 'primary' | 'inverted';
    size?: 'xs' | 'sm' | 'md';
    extraClass?: string;
    label?: string;
    showArrow?: boolean;
  } = $props();

  const baseClass = $derived(
    variant === 'inverted'
      ? 'inline-flex items-center justify-center gap-3 rounded-full bg-white font-semibold text-black transition-colors hover:bg-accent hover:text-white cursor-pointer'
      : 'btn-studio-primary'
  );

  const sizeClass = $derived(
    size === 'xs'
      ? '!px-5 !py-2.5 !text-xs'
      : size === 'sm'
        ? '!px-5 !py-2.5 !text-sm'
        : variant === 'inverted'
          ? 'px-7 py-4 text-sm'
          : ''
  );
</script>

<button
  type="button"
  aria-haspopup="dialog"
  onclick={() => (bookingDrawer.open = true)}
  class="{baseClass} {sizeClass} {extraClass}"
>
  <span>{label}</span>
  {#if showArrow}
    <span aria-hidden="true">↗</span>
  {/if}
</button>
