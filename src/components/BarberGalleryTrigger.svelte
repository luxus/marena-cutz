<script lang="ts">
  import type { BarberGalleryItem } from '../lib/cms';
  import { openGalleryDrawer } from '../lib/ui.svelte.js';

  let {
    barberSlug,
    barberName,
    chairAccent = 'teal',
    items = [],
    openLabel = 'Galerie',
  }: {
    barberSlug: string;
    barberName: string;
    chairAccent?: 'orange' | 'tangerine' | 'teal' | 'pink';
    items: BarberGalleryItem[];
    openLabel?: string;
  } = $props();

  let offset = $state(0);
  let paused = $state(false);

  const chairSquareClass = $derived(
    chairAccent === 'teal'
      ? 'bg-chair-teal'
      : chairAccent === 'pink'
        ? 'bg-chair-pink'
        : 'bg-chair-orange'
  );

  const visibleItems = $derived.by(() => {
    if (items.length === 0) return [];
    const count = Math.min(3, items.length);
    return Array.from({ length: count }, (_, slot) => {
      const index = (offset + slot) % items.length;
      return { item: items[index], index };
    });
  });

  $effect(() => {
    if (items.length <= 3 || paused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const id = setInterval(() => {
      offset = (offset + 1) % items.length;
    }, 3500);
    return () => clearInterval(id);
  });
</script>

{#if items.length > 0}
  <div
    class="mt-6 border border-outline-variant bg-surface-subtle/40 p-2.5"
    role="region"
    aria-label={`${barberName} ${openLabel}`}
    onmouseenter={() => (paused = true)}
    onmouseleave={() => (paused = false)}
    onfocusin={() => (paused = true)}
    onfocusout={() => (paused = false)}
  >
    <button
      type="button"
      aria-haspopup="dialog"
      onclick={() => openGalleryDrawer(barberSlug, offset)}
      data-testid={`barber-gallery-trigger-${barberSlug}`}
      class="mb-2 flex w-full items-center justify-between gap-2 text-left font-mono-num text-[11px] uppercase tracking-[0.1em] text-on-surface transition-colors hover:text-accent cursor-pointer"
    >
      <span class="inline-flex items-center gap-2 min-w-0">
        <span class="h-1.5 w-1.5 shrink-0 {chairSquareClass}" aria-hidden="true"></span>
        <span class="truncate">{openLabel}</span>
      </span>
      <span aria-hidden="true" class="shrink-0">↗</span>
    </button>

    <div class="grid grid-cols-3 gap-1">
      {#each visibleItems as entry (entry.index + '-' + entry.item.src)}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={entry.item.caption
            ? `${barberName}: ${entry.item.caption}`
            : `${barberName} ${openLabel}`}
          onclick={() => openGalleryDrawer(barberSlug, entry.index)}
          data-testid="barber-mini-carousel-thumb"
          class="group/thumb relative aspect-[3/4] w-full overflow-hidden border border-outline-variant bg-surface cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <img
            src={entry.item.src}
            alt={entry.item.alt}
            loading="lazy"
            decoding="async"
            class="h-full w-full object-cover object-top transition-transform duration-300 group-hover/thumb:scale-[1.04]"
          />
        </button>
      {/each}
    </div>
  </div>
{/if}
