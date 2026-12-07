<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button';
  import type { BarberGalleryItem, ChairAccent } from '../lib/cms';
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
    chairAccent?: ChairAccent;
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
  function handleFocusOut(event: FocusEvent) {
    const current = event.currentTarget as HTMLElement | null;
    const next = event.relatedTarget as Node | null;
    if (current && (!next || !current.contains(next))) {
      paused = false;
    }
  }
</script>

{#if items.length > 0}
  <div
    class="group/gallery flex items-center justify-between gap-3 bg-surface-subtle/50 p-2.5 transition-colors hover:bg-surface-subtle"
    role="region"
    aria-label={`${barberName} ${openLabel}`}
    onmouseenter={() => (paused = true)}
    onmouseleave={() => (paused = false)}
    onfocusin={() => (paused = true)}
    onfocusout={handleFocusOut}
  >
    <div class="flex shrink-0 items-center gap-1.5">
      {#each visibleItems as entry, slot (entry.index + '-' + entry.item.src)}
        <Button
          aria-haspopup="dialog"
          aria-label={entry.item.caption
            ? `${barberName}: ${entry.item.caption}`
            : `${barberName} ${openLabel}`}
          onclick={() => openGalleryDrawer(barberSlug, entry.index)}
          data-testid="barber-mini-carousel-thumb"
          class="group/thumb relative h-14 w-11 sm:h-16 sm:w-12 shrink-0 overflow-hidden border bg-surface-ink cursor-pointer transition-[border-color,opacity] duration-300 motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent {slot ===
          0
            ? 'border-on-surface/40'
            : 'border-outline-variant'}"
        >
          {#if slot === 0}
            <span
              class="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 {chairSquareClass}"
              aria-hidden="true"
            ></span>
          {/if}
          <img
            src={entry.item.src}
            alt={entry.item.alt}
            loading="lazy"
            decoding="async"
            class="h-full w-full object-cover object-top transition-transform duration-300 group-hover/thumb:scale-105 motion-reduce:transition-none motion-reduce:group-hover/thumb:scale-100 {slot >
            0
              ? 'brightness-[0.88] saturate-[0.85] group-hover/thumb:brightness-105 group-hover/thumb:saturate-100'
              : ''}"
          />
        </Button>
      {/each}
    </div>

    <Button
      aria-haspopup="dialog"
      onclick={() => openGalleryDrawer(barberSlug, offset)}
      data-testid={`barber-gallery-trigger-${barberSlug}`}
      class="flex min-w-0 flex-1 items-center justify-between gap-2 pl-1 text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span class="min-w-0">
        <span
          class="inline-flex max-w-full items-center gap-2 text-sm font-semibold text-on-surface transition-colors group-hover/gallery:text-accent"
        >
          <span class="h-1.5 w-1.5 shrink-0 {chairSquareClass}" aria-hidden="true"></span>
          <span class="truncate">{openLabel}</span>
        </span>
        {#if visibleItems[0]?.item.caption}
          <span class="mt-0.5 block truncate text-sm text-on-surface-variant">
            {visibleItems[0].item.caption}
          </span>
        {/if}
      </span>
      <span
        aria-hidden="true"
        class="shrink-0 px-1 text-sm text-on-surface-variant transition-colors group-hover/gallery:text-accent"
      >
        ↗
      </span>
    </Button>
  </div>
{/if}
