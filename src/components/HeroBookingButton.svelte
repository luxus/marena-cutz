<script lang="ts">
  import { formatNextSlotLabel } from '../lib/booking';
  import { bookingStore, ensureSummary } from '../lib/booking-client.svelte';
  import { DEFAULT_LOCALE, getUiStrings, type SiteLocale } from '../lib/i18n';
  import { openBookingDrawer } from '../lib/ui.svelte.js';

  let {
    locale = DEFAULT_LOCALE,
    label = 'Termin',
  }: {
    locale?: SiteLocale;
    label?: string;
  } = $props();

  const ui = $derived(getUiStrings(locale));

  $effect(() => {
    void ensureSummary(locale);
  });

  const summary = $derived(bookingStore.summary);

  const nextLabel = $derived(
    summary?.nextSlot
      ? formatNextSlotLabel(summary.nextSlot.date, summary.nextSlot.time, locale)
      : null
  );

  const targetSlug = $derived(
    summary?.nextSlot
      ? (summary.barbers.find((b) => b.staffId === summary.nextSlot?.staffId)?.slugHint ?? null)
      : null
  );
</script>

<button
  type="button"
  aria-haspopup="dialog"
  onclick={() =>
    openBookingDrawer({
      barberSlug: targetSlug,
      date: summary?.nextSlot?.date ?? null,
    })}
  class="btn-arch-primary w-full flex-col !items-stretch !gap-0 !py-3.5 !px-5 text-left"
  data-testid="availability-studio"
>
  <span class="flex w-full items-center justify-between gap-3">
    <span>{label}</span>
    <span aria-hidden="true">↗</span>
  </span>

  {#if summary}
    <span
      class="mt-2 pt-2 border-t border-current/25 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] font-medium tracking-[0.08em] opacity-95"
    >
      <span class="inline-flex items-center gap-1.5">
        <span class="h-1.5 w-1.5 shrink-0 bg-current" aria-hidden="true"></span>
        <span>
          {summary.totalSlots > 0 ? ui.booking.slotsCount(summary.totalSlots) : ui.booking.noSlots}
        </span>
      </span>

      {#if nextLabel}
        <span>
          {ui.booking.nextSlotShort}: {nextLabel}
        </span>
      {/if}
    </span>
  {/if}
</button>
