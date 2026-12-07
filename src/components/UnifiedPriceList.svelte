<script lang="ts">
  import { tick } from 'svelte';
  import { Button } from '@ui-sdk/svelte/button';
  import { formatNextSlotLabel } from '../lib/booking';
  import {
    bookingStore,
    ensureCatalog,
    ensureSummary,
    loadAvailability,
  } from '../lib/booking-client.svelte';
  import type { ChairAccent, MergedPriceOffer, MergedPriceRow } from '../lib/cms-helpers';
  import { DEFAULT_LOCALE, getUiStrings, type SiteLocale } from '../lib/i18n';
  import { openBookingDrawer } from '../lib/ui.svelte.js';

  interface OfferAvailabilityState {
    loading: boolean;
    error: boolean;
    totalSlots: number | null;
    nextLabel: string | null;
  }

  let {
    rows,
    locale = DEFAULT_LOCALE,
    bookActionLabel = 'Buchen',
  }: {
    rows: MergedPriceRow[];
    locale?: SiteLocale;
    bookActionLabel?: string;
  } = $props();

  const ui = $derived(getUiStrings(locale));

  $effect(() => {
    void ensureSummary(locale);
  });

  let hoveredImageUrl = $state<string | null>(null);
  let expandedKey = $state<string | null>(null);
  let rowEls: Record<string, HTMLDivElement | undefined> = {};
  let offerAvailability = $state<Record<string, OfferAvailabilityState>>({});
  const fetchedOfferKeys = new Set<string>();

  const expandedRow = $derived(
    expandedKey ? (rows.find((row) => row.key === expandedKey) ?? null) : null
  );
  const previewImageUrl = $derived(hoveredImageUrl ?? expandedRow?.imageUrl ?? null);

  function offerAvailKey(offer: MergedPriceOffer): string {
    return `${offer.barberSlug.trim().toLowerCase()}:${offer.serviceId ?? offer.canonicalName.toLowerCase()}:${locale}`;
  }

  function findBarberSummary(barberSlug: string) {
    const normalizedSlug = barberSlug.trim().toLowerCase();
    return bookingStore.summary?.barbers.find((b) => b.slugHint === normalizedSlug) ?? null;
  }

  async function fetchOfferAvailability(offer: MergedPriceOffer, key: string) {
    offerAvailability[key] = { loading: true, error: false, totalSlots: null, nextLabel: null };
    try {
      const normalizedSlug = offer.barberSlug.trim().toLowerCase();
      const barberSummary = findBarberSummary(offer.barberSlug);
      let staffId = offer.staffId || barberSummary?.staffId || '';
      let serviceId = offer.serviceId || '';

      if (!staffId || !serviceId) {
        const catalog = await ensureCatalog(locale);
        const catalogStaff =
          catalog?.staff.find((s) => s.slugHint.trim().toLowerCase() === normalizedSlug) ??
          catalog?.staff.find((s) =>
            s.displayName.toLowerCase().includes(offer.barberName.trim().toLowerCase())
          ) ??
          null;
        if (!staffId && catalogStaff) {
          staffId = catalogStaff.id;
        }
        if (!serviceId && catalogStaff) {
          const targetName = offer.canonicalName.trim().toLowerCase();
          const matchedSvc =
            catalogStaff.services.find((s) => s.name.trim().toLowerCase() === targetName) ?? null;
          if (matchedSvc) {
            serviceId = matchedSvc.id;
          }
        }
      }

      if (!staffId || !serviceId) {
        offerAvailability[key] = { loading: false, error: true, totalSlots: null, nextLabel: null };
        return;
      }

      const data = await loadAvailability(staffId, serviceId, locale);
      offerAvailability[key] = {
        loading: false,
        error: false,
        totalSlots: data.totalSlots,
        nextLabel: data.nextSlot
          ? formatNextSlotLabel(data.nextSlot.date, data.nextSlot.time, locale)
          : null,
      };
    } catch {
      offerAvailability[key] = { loading: false, error: true, totalSlots: null, nextLabel: null };
    }
  }

  $effect(() => {
    const activeRow = expandedRow;
    const summaryReady = Boolean(bookingStore.summary) || bookingStore.summaryError;
    if (!activeRow) return;
    if (!summaryReady && bookingStore.summaryLoading) return;

    for (const offer of activeRow.offers) {
      const barberSummary = findBarberSummary(offer.barberSlug);
      if (barberSummary && offer.serviceId && barberSummary.defaultServiceId === offer.serviceId) {
        continue;
      }
      const key = offerAvailKey(offer);
      if (fetchedOfferKeys.has(key)) continue;
      fetchedOfferKeys.add(key);
      void fetchOfferAvailability(offer, key);
    }
  });

  function getOfferAvailability(offer: MergedPriceOffer): OfferAvailabilityState {
    const barberSummary = findBarberSummary(offer.barberSlug);
    if (barberSummary && offer.serviceId && barberSummary.defaultServiceId === offer.serviceId) {
      const totalSlots = barberSummary.totalSlots;
      const nextSlot = barberSummary.nextSlot ?? null;
      return {
        loading: false,
        error: false,
        totalSlots,
        nextLabel: nextSlot ? formatNextSlotLabel(nextSlot.date, nextSlot.time, locale) : null,
      };
    }
    return (
      offerAvailability[offerAvailKey(offer)] ?? {
        loading: bookingStore.summaryError ? false : true,
        error: bookingStore.summaryError,
        totalSlots: null,
        nextLabel: null,
      }
    );
  }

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

  function chairTextClass(accent: ChairAccent): string {
    if (accent === 'teal') return 'text-chair-teal';
    if (accent === 'pink') return 'text-chair-pink';
    return 'text-chair-orange';
  }

  function formatPriceAmount(price: string): string {
    return price.replace(/\bCHF\b/gi, '').trim();
  }

  function formatChfPrice(price: string): string {
    const amount = formatPriceAmount(price);
    return amount ? `CHF ${amount}` : price;
  }

  function getLayoutTop(el: HTMLElement): number {
    let top = 0;
    let current: HTMLElement | null = el;
    while (current) {
      top += current.offsetTop;
      current = current.offsetParent as HTMLElement | null;
    }
    return top;
  }

  async function toggleRow(key: string) {
    const next = expandedKey === key ? null : key;
    expandedKey = next;
    if (next !== null && typeof window !== 'undefined') {
      await tick();
      requestAnimationFrame(() => {
        const rowEl = rowEls[next];
        if (!rowEl) return;
        const headerHeight =
          document.getElementById('site-header')?.getBoundingClientRect().height ?? 60;
        const targetTop = Math.max(0, getLayoutTop(rowEl) - headerHeight - 12);
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: targetTop, behavior: reduced ? 'auto' : 'smooth' });
      });
    }
  }

  function handleListFocusOut(event: FocusEvent) {
    const current = event.currentTarget as HTMLElement | null;
    const next = event.relatedTarget as Node | null;
    if (current && (!next || !current.contains(next))) {
      hoveredImageUrl = null;
    }
  }

  function mutedAutoplay(node: HTMLVideoElement) {
    node.muted = true;
    node.defaultMuted = true;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      node.pause();
      return;
    }
    void node.play().catch(() => {});
  }
</script>

<div
  class="relative min-w-0 overflow-hidden border border-outline-variant bg-surface px-3.5 py-2 sm:p-5 md:p-6"
>
  <!-- Ambient background photo fade on hover or open row -->
  <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    {#each uniqueImages as imgUrl (imgUrl)}
      {@const isActive = previewImageUrl === imgUrl}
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
    <div
      class="divide-y divide-outline-variant/80"
      onmouseleave={() => (hoveredImageUrl = null)}
      onfocusout={handleListFocusOut}
    >
      {#each rows as row (row.key)}
        {@const isExpanded = expandedKey === row.key}
        {@const detailId = `price-detail-${row.key.replace(/[^a-z0-9]+/gi, '-')}`}
        <div
          bind:this={rowEls[row.key]}
          data-testid="merged-price-row"
          data-expanded={isExpanded ? 'true' : 'false'}
          class="transition-colors hover:bg-surface-subtle/30"
        >
          <div class="flex items-center justify-between gap-2 sm:gap-3 py-2.5 sm:py-3">
            <!-- Left: Product name + duration (toggles details; title grows on expand) -->
            <Button
              aria-expanded={isExpanded}
              aria-controls={detailId}
              onmouseenter={() => (hoveredImageUrl = row.imageUrl ?? null)}
              onfocus={() => (hoveredImageUrl = row.imageUrl ?? null)}
              onclick={() => toggleRow(row.key)}
              data-testid="price-row-toggle"
              data-service-key={row.key}
              class="group min-w-0 flex-1 rounded-none py-0.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
            >
              <span
                data-testid="price-row-title"
                class="block transition-[font-size,color] duration-200 ease-out motion-reduce:transition-none {isExpanded
                  ? 'font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-accent'
                  : 'text-base font-medium text-on-surface group-hover:text-accent'}"
              >
                {row.name}
              </span>
            </Button>

            <!-- Right: Direct-clickable bordered price box(es) when collapsed + chevron toggle -->
            <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {#if !isExpanded}
                {#each row.offers as offer (`quick-${offer.barberSlug}-${offer.serviceId ?? offer.price}`)}
                  <Button
                    aria-haspopup="dialog"
                    aria-label={`${row.name}${offer.duration ? `, ${offer.duration}` : ''}, ${formatChfPrice(offer.price)} (${offer.barberName}), ${bookActionLabel}`}
                    onmouseenter={() => (hoveredImageUrl = offer.imageUrl ?? row.imageUrl ?? null)}
                    onfocus={() => (hoveredImageUrl = offer.imageUrl ?? row.imageUrl ?? null)}
                    onclick={() =>
                      openBookingDrawer({
                        barberSlug: offer.barberSlug,
                        serviceId: offer.serviceId ?? null,
                        serviceName: offer.canonicalName,
                      })}
                    data-testid={`price-quick-book-${offer.barberSlug}-${offer.serviceId ?? 'name'}`}
                    data-chair-accent={offer.chairAccent}
                    class="price-chip-return inline-flex min-h-8 items-center rounded-none border border-outline-variant bg-surface-subtle/60 px-2 sm:px-2.5 py-1 text-xs font-medium tabular-nums transition-colors hover:border-accent hover:bg-accent-soft/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent cursor-pointer {chairTextClass(
                      offer.chairAccent
                    )}"
                  >
                    <span>{formatChfPrice(offer.price)}</span>
                  </Button>
                {/each}
              {/if}

              <Button
                aria-expanded={isExpanded}
                aria-controls={detailId}
                aria-label={row.name}
                onclick={() => toggleRow(row.key)}
                data-testid="price-row-chevron"
                class="grid h-9 w-9 shrink-0 place-items-center rounded-none text-on-surface-variant transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  aria-hidden="true"
                  class="transition-transform duration-200 motion-reduce:transition-none {isExpanded
                    ? 'rotate-180 text-accent'
                    : ''}"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </Button>
            </div>
          </div>

          {#if isExpanded}
            <div
              id={detailId}
              data-testid="price-row-detail"
              class="price-detail-reveal pb-3.5 pt-1.5"
            >
              <div
                class="grid gap-3 border-t border-outline-variant/60 pt-3 sm:grid-cols-[180px_1fr] sm:items-stretch"
              >
                {#if row.videoUrl}
                  <div
                    class="aspect-[4/5] max-w-[240px] sm:max-w-none sm:self-start w-full overflow-hidden border border-outline-variant bg-surface-subtle"
                  >
                    <video
                      use:mutedAutoplay
                      src={row.videoUrl}
                      poster={row.videoPosterUrl ?? row.imageUrl}
                      autoplay
                      muted
                      loop
                      playsinline
                      preload="auto"
                      aria-label={row.name}
                      data-testid="service-detail-video"
                      class="h-full w-full object-cover object-center"
                    ></video>
                  </div>
                {:else if row.imageUrl}
                  <div
                    class="aspect-[4/5] max-w-[240px] sm:max-w-none sm:self-start w-full overflow-hidden border border-outline-variant bg-surface-subtle"
                  >
                    <img
                      src={row.imageUrl}
                      alt={row.name}
                      loading="lazy"
                      decoding="async"
                      class="h-full w-full object-cover object-top"
                    />
                  </div>
                {/if}

                <div class="flex min-w-0 flex-col gap-3 sm:justify-between">
                  <p class="max-w-[60ch] text-sm leading-relaxed text-on-surface-variant">
                    {row.description}
                  </p>

                  <!-- Moved prices & barber names + next-slot availability appear here when expanded -->
                  <div class="mt-auto flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    {#each row.offers as offer (`book-${offer.barberSlug}-${offer.serviceId ?? offer.price}`)}
                      {@const avail = getOfferAvailability(offer)}
                      <Button
                        aria-haspopup="dialog"
                        aria-label={`${row.name}${offer.duration ? `, ${offer.duration}` : ''}, ${formatChfPrice(offer.price)} (${offer.barberName}), ${bookActionLabel}`}
                        onclick={() =>
                          openBookingDrawer({
                            barberSlug: offer.barberSlug,
                            serviceId: offer.serviceId ?? null,
                            serviceName: offer.canonicalName,
                          })}
                        data-testid={`service-link-${offer.barberSlug}-${offer.serviceId ?? 'name'}`}
                        class="group flex w-full sm:w-auto sm:min-w-[260px] flex-col items-start justify-center gap-0.5 rounded-none border border-accent bg-accent-soft/50 px-3.5 py-2 text-left text-sm font-semibold text-on-surface transition-colors hover:bg-accent hover:text-on-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent cursor-pointer"
                      >
                        <span class="flex w-full items-center justify-between gap-3">
                          <span class="inline-flex items-center gap-2.5">
                            <span
                              class="h-2.5 w-2.5 shrink-0 {chairSquareClass(offer.chairAccent)}"
                              data-chair-accent={offer.chairAccent}
                              aria-hidden="true"
                            ></span>
                            <span>{ui.barbers.bookWith(offer.barberName)}</span>
                          </span>
                          <span class="text-xs font-medium tabular-nums opacity-90">
                            {formatChfPrice(offer.price)}
                          </span>
                        </span>
                        {#if offer.duration}
                          <span
                            data-testid="service-link-duration"
                            class="pl-5 text-xs font-normal opacity-80"
                          >
                            {offer.duration}
                          </span>
                        {/if}
                        <span
                          data-testid="service-link-availability"
                          class="mt-0.5 pl-5 text-xs font-normal leading-snug opacity-90"
                        >
                          {#if !avail.loading && avail.totalSlots !== null}
                            {#if avail.totalSlots > 0}
                              <span>
                                {ui.booking.availabilityCountShort(avail.totalSlots)}
                              </span>{#if avail.nextLabel}<span>
                                  {ui.booking.nextSlotInlineJoin}
                                </span><span
                                  class="font-semibold tabular-nums text-accent group-hover:text-on-accent"
                                >
                                  {avail.nextLabel}
                                </span>{/if}
                            {:else}
                              <span>
                                {offer.inquiryOnEmpty
                                  ? ui.booking.inquiryButtonLabel
                                  : ui.booking.noSlots}
                              </span>
                            {/if}
                          {:else if avail.error}
                            <span>{ui.booking.windowNote}</span>
                          {:else}
                            <span class="animate-pulse motion-reduce:animate-none">
                              {ui.booking.searchingNextSlot}
                            </span>
                          {/if}
                        </span>
                      </Button>
                    {/each}
                  </div>
                </div>
              </div>
            </div>
          {/if}
        </div>
      {/each}
    </div>
  </div>
</div>
