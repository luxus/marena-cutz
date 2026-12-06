<script lang="ts">
  import { formatNextSlotLabel } from '../lib/booking';
  import { bookingStore, ensureSummary } from '../lib/booking-client.svelte';
  import { DEFAULT_LOCALE, getUiStrings, type SiteLocale } from '../lib/i18n';
  import { openBookingDrawer } from '../lib/ui.svelte.js';

  let {
    locale = DEFAULT_LOCALE,
    label = undefined,
    testId = 'availability-studio',
  }: {
    locale?: SiteLocale;
    label?: string;
    testId?: string;
  } = $props();

  const ui = $derived(getUiStrings(locale));
  const displayLabel = $derived(label ?? ui.booking.bookButtonTitle);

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
  class="btn-arch-primary w-full flex-col !items-stretch !gap-1 !py-3 !px-5 text-left"
  data-testid={testId}
>
  <span class="flex w-full items-center justify-between gap-3">
    <span>{displayLabel}</span>
    <span aria-hidden="true">↗</span>
  </span>

  {#if summary}
    <span
      class="block w-full truncate font-sans text-[11px] font-medium normal-case tracking-normal opacity-90"
      data-testid="hero-availability-line"
    >
      {ui.booking.heroAvailabilityLine(summary.totalSlots, nextLabel)}
    </span>
  {/if}
</button>
