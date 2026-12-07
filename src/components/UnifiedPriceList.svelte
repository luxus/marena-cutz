<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button';
  import { ANY_BARBER_ID } from '../lib/booking';
  import type { ChairAccent, MergedPriceBarber, MergedPriceRow } from '../lib/cms-helpers';
  import { openBookingDrawer } from '../lib/ui.svelte.js';

  let {
    barbers,
    rows,
    bookActionLabel = 'Buchen',
    selectServiceHint = 'Service auswählen zum Termin vereinbaren',
  }: {
    barbers: MergedPriceBarber[];
    rows: MergedPriceRow[];
    bookActionLabel?: string;
    selectServiceHint?: string;
  } = $props();

  let activeImageUrl = $state<string | null>(null);

  const uniqueImages = $derived.by(() => {
    const urls = new Set<string>();
    for (const row of rows) {
      if (row.imageUrl) urls.add(row.imageUrl);
      for (const offer of row.offers) {
        if (offer.imageUrl) urls.add(offer.imageUrl);
      }
    }
    return Array.from(urls);
  });

  function chairSquareClass(accent: ChairAccent): string {
    if (accent === 'teal') return 'bg-chair-teal';
    if (accent === 'pink') return 'bg-chair-pink';
    return 'bg-chair-orange';
  }

  function handleListFocusOut(event: FocusEvent) {
    const current = event.currentTarget as HTMLElement | null;
    const next = event.relatedTarget as Node | null;
    if (current && (!next || !current.contains(next))) {
      activeImageUrl = null;
    }
  }
</script>

<div class="relative min-w-0 overflow-hidden border border-outline-variant bg-surface p-6 md:p-8">
  <!-- Ambient background photo fade on service hover/focus -->
  <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    {#each uniqueImages as imgUrl (imgUrl)}
      {@const isActive = activeImageUrl === imgUrl}
      <img
        src={imgUrl}
        alt=""
        loading="lazy"
        decoding="async"
        data-testid="service-bg-preview"
        data-active={isActive ? 'true' : 'false'}
        class="absolute inset-0 h-full w-full object-cover object-center transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none {isActive
          ? 'opacity-25 dark:opacity-30 scale-100'
          : 'opacity-0 scale-105'}"
      />
    {/each}
    <div class="absolute inset-0 bg-gradient-to-r from-surface via-surface/85 to-surface/45"></div>
  </div>

  <div class="relative z-10">
    <!-- Barber color legend + unified name/title lockup -->
    <div
      class="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-5"
    >
      <div class="flex flex-wrap items-start gap-x-8 gap-y-3">
        {#each barbers as barber (barber.slug)}
          <div>
            <div class="flex items-center gap-3">
              <span
                class="h-2.5 w-2.5 shrink-0 {chairSquareClass(barber.chairAccent)}"
                data-chair-accent={barber.chairAccent}
                aria-hidden="true"
              ></span>
              <h3
                class="font-display text-base font-semibold tracking-[-0.02em] text-on-surface"
                {...barber.nameEdit}
              >
                {barber.name}
              </h3>
            </div>
            {#if barber.position}
              <p class="mt-1 text-sm font-medium text-on-surface-variant" {...barber.positionEdit}>
                {barber.position}
              </p>
            {/if}
          </div>
        {/each}
      </div>

      <p class="text-sm text-on-surface-variant" data-testid="service-select-hint">
        {selectServiceHint}
      </p>
    </div>

    <div
      class="divide-y divide-outline-variant/80"
      onmouseleave={() => (activeImageUrl = null)}
      onfocusout={handleListFocusOut}
    >
      {#each rows as row (row.key)}
        {#if row.offers.length === 1}
          {@const offer = row.offers[0]}
          <div data-testid="merged-price-row">
            <Button
              aria-haspopup="dialog"
              aria-label={`${row.name}${row.durationLabel ? `, ${row.durationLabel}` : ''}, ${offer.price} (${offer.barberName}), ${bookActionLabel}`}
              onmouseenter={() => (activeImageUrl = offer.imageUrl ?? row.imageUrl ?? null)}
              onfocus={() => (activeImageUrl = offer.imageUrl ?? row.imageUrl ?? null)}
              onclick={() =>
                openBookingDrawer({
                  barberSlug: offer.barberSlug,
                  serviceId: offer.serviceId ?? null,
                  serviceName: offer.canonicalName,
                })}
              class="group flex w-full items-baseline justify-between gap-4 py-3.5 px-2 -mx-2 rounded-none text-left transition-colors hover:bg-surface-subtle/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
              data-testid={`service-link-${offer.barberSlug}-${offer.serviceId ?? 'name'}`}
            >
              <span class="min-w-0">
                <span
                  class="block text-base font-medium text-on-surface transition-colors group-hover:text-accent"
                >
                  {row.name}
                </span>
                {#if row.durationLabel}
                  <span class="block text-sm text-on-surface-variant">
                    {row.durationLabel}
                  </span>
                {/if}
              </span>
              <span class="flex items-baseline gap-2 shrink-0">
                <span
                  class="text-base font-semibold tabular-nums {row.featured
                    ? 'text-accent'
                    : 'text-on-surface'}"
                >
                  {offer.price}
                </span>
                <span
                  class="text-sm text-on-surface-variant opacity-50 transition-[opacity,color] group-hover:opacity-100 group-hover:text-accent motion-reduce:transition-none"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </span>
            </Button>
          </div>
        {:else}
          <div
            data-testid="merged-price-row"
            class="flex flex-col gap-2.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
            <Button
              aria-haspopup="dialog"
              aria-label={`${row.name}${row.durationLabel ? `, ${row.durationLabel}` : ''}, ${bookActionLabel}`}
              onmouseenter={() => (activeImageUrl = row.imageUrl ?? null)}
              onfocus={() => (activeImageUrl = row.imageUrl ?? null)}
              onclick={() =>
                openBookingDrawer({
                  barberSlug: ANY_BARBER_ID,
                  serviceName: row.canonicalName,
                })}
              class="group min-w-0 flex-1 text-left px-2 -mx-2 py-0.5 rounded-none transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
            >
              <span
                class="block text-base font-medium text-on-surface transition-colors group-hover:text-accent"
              >
                {row.name}
              </span>
              {#if row.durationLabel}
                <span class="block text-sm text-on-surface-variant">
                  {row.durationLabel}
                </span>
              {/if}
            </Button>

            <div class="flex flex-wrap items-center gap-2 shrink-0">
              {#each row.offers as offer (`${offer.barberSlug}-${offer.serviceId ?? offer.price}`)}
                <Button
                  aria-haspopup="dialog"
                  aria-label={`${row.name}${offer.duration ? `, ${offer.duration}` : ''}, ${offer.price} (${offer.barberName}), ${bookActionLabel}`}
                  onmouseenter={() => (activeImageUrl = offer.imageUrl ?? row.imageUrl ?? null)}
                  onfocus={() => (activeImageUrl = offer.imageUrl ?? row.imageUrl ?? null)}
                  onclick={() =>
                    openBookingDrawer({
                      barberSlug: offer.barberSlug,
                      serviceId: offer.serviceId ?? null,
                      serviceName: offer.canonicalName,
                    })}
                  data-testid={`service-link-${offer.barberSlug}-${offer.serviceId ?? 'name'}`}
                  class="inline-flex items-center gap-2 rounded-none border border-outline-variant bg-surface-subtle/60 px-3 py-1.5 text-base font-semibold tabular-nums transition-colors hover:border-accent hover:bg-accent-soft/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent cursor-pointer {offer.featured
                    ? 'text-accent'
                    : 'text-on-surface'}"
                >
                  <span>{offer.price}</span>
                  <span
                    class="h-2.5 w-2.5 shrink-0 {chairSquareClass(offer.chairAccent)}"
                    data-chair-accent={offer.chairAccent}
                    aria-hidden="true"
                  ></span>
                </Button>
              {/each}
            </div>
          </div>
        {/if}
      {/each}
    </div>
  </div>
</div>
