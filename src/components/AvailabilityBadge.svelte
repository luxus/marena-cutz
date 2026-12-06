<script lang="ts">
  import { formatNextSlotLabel } from '../lib/booking';
  import { bookingStore, ensureSummary } from '../lib/booking-client.svelte';
  import { DEFAULT_LOCALE, getUiStrings, type SiteLocale } from '../lib/i18n';
  import { openBookingDrawer } from '../lib/ui.svelte.js';

  let {
    locale = DEFAULT_LOCALE,
    barberSlug = undefined,
    variant = 'hero',
    extraClass = '',
  }: {
    locale?: SiteLocale;
    barberSlug?: string;
    variant?: 'hero' | 'barber' | 'compact';
    extraClass?: string;
  } = $props();

  const ui = $derived(getUiStrings(locale));

  $effect(() => {
    void ensureSummary(locale);
  });

  const barberSummary = $derived.by(() => {
    if (!barberSlug || !bookingStore.summary) return null;
    const normalized = barberSlug.trim().toLowerCase();
    return bookingStore.summary.barbers.find((b) => b.slugHint === normalized) ?? null;
  });

  const resolved = $derived.by(() => {
    if (!bookingStore.summary) return null;
    if (barberSlug) {
      if (!barberSummary) return null;
      return {
        totalSlots: barberSummary.totalSlots,
        nextSlot: barberSummary.nextSlot,
        targetSlug: barberSummary.slugHint,
      };
    }
    return {
      totalSlots: bookingStore.summary.totalSlots,
      nextSlot: bookingStore.summary.nextSlot,
      targetSlug: bookingStore.summary.nextSlot
        ? (bookingStore.summary.barbers.find(
            (b) => b.staffId === bookingStore.summary?.nextSlot?.staffId
          )?.slugHint ?? null)
        : null,
    };
  });

  const nextLabel = $derived(
    resolved?.nextSlot
      ? formatNextSlotLabel(resolved.nextSlot.date, resolved.nextSlot.time, locale)
      : null
  );

  const containerClass = $derived(
    variant === 'hero'
      ? 'w-full border border-outline-variant bg-surface/85 backdrop-blur-md px-3.5 py-2.5 text-left transition-colors hover:border-accent cursor-pointer'
      : variant === 'barber'
        ? 'mt-5 w-full border border-outline-variant bg-surface-subtle/60 px-3.5 py-2.5 text-left transition-colors hover:border-accent cursor-pointer'
        : 'inline-flex border border-outline-variant bg-surface-subtle/80 px-3.5 py-2 text-left transition-colors hover:border-accent cursor-pointer'
  );
</script>

{#if resolved}
  <button
    type="button"
    aria-haspopup="dialog"
    aria-label={ui.booking.liveAria}
    onclick={() =>
      openBookingDrawer({
        barberSlug: resolved.targetSlug,
        date: resolved.nextSlot?.date ?? null,
      })}
    class="{containerClass} {extraClass}"
    data-testid={barberSlug ? `availability-barber-${barberSlug}` : 'availability-studio'}
  >
    <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <span
        class="inline-flex items-center gap-2 font-mono-num text-[11px] uppercase tracking-[0.08em]"
      >
        <span
          class="h-2 w-2 shrink-0 {resolved.totalSlots > 0 ? 'bg-status-open' : 'bg-outline'}"
          aria-hidden="true"
        ></span>
        <span class="font-semibold text-on-surface">
          {resolved.totalSlots > 0
            ? ui.booking.slotsCount(resolved.totalSlots)
            : ui.booking.noSlots}
        </span>
      </span>

      {#if nextLabel}
        <span class="font-mono-num text-[11px] uppercase tracking-[0.08em] text-on-surface-variant">
          {variant === 'barber' ? ui.booking.nextSlotShort : ui.booking.nextSlotPrefix}:
          <span class="font-semibold text-accent">{nextLabel}</span>
        </span>
      {/if}
    </div>
  </button>
{:else if bookingStore.summaryLoading && !bookingStore.summaryError}
  <div
    class="{variant === 'barber'
      ? 'mt-5'
      : ''} h-9 border border-outline-variant/60 bg-surface-subtle/30 px-3.5 py-2 flex items-center"
    aria-hidden="true"
  >
    <span class="font-mono-num text-[10px] uppercase tracking-[0.12em] text-on-surface-variant/70">
      {ui.booking.loadingLabel}
    </span>
  </div>
{/if}
