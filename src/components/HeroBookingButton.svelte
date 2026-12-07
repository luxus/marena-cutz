<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button';
  import { formatNextSlotLabel } from '../lib/booking';
  import { bookingStore, ensureSummary } from '../lib/booking-client.svelte';
  import { DEFAULT_LOCALE, getUiStrings, type SiteLocale } from '../lib/i18n';
  import { openBookingDrawer } from '../lib/ui.svelte.js';

  let {
    locale = DEFAULT_LOCALE,
    barberSlug = null,
    label = undefined,
    testId = undefined,
  }: {
    locale?: SiteLocale;
    barberSlug?: string | null;
    label?: string;
    testId?: string;
  } = $props();

  const ui = $derived(getUiStrings(locale));
  const displayLabel = $derived(label ?? ui.booking.bookButtonTitle);

  $effect(() => {
    void ensureSummary(locale);
  });

  const summary = $derived(bookingStore.summary);
  const normalizedSlug = $derived(barberSlug?.trim().toLowerCase() ?? null);

  const barberSummary = $derived(
    normalizedSlug ? (summary?.barbers.find((b) => b.slugHint === normalizedSlug) ?? null) : null
  );

  const totalSlots = $derived(
    normalizedSlug ? (barberSummary?.totalSlots ?? null) : (summary?.totalSlots ?? null)
  );

  const nextSlot = $derived(
    normalizedSlug ? (barberSummary?.nextSlot ?? null) : (summary?.nextSlot ?? null)
  );

  const nextLabel = $derived(
    nextSlot ? formatNextSlotLabel(nextSlot.date, nextSlot.time, locale) : null
  );

  const targetSlug = $derived(
    normalizedSlug ??
      (summary?.nextSlot
        ? (summary.barbers.find((b) => b.staffId === summary.nextSlot?.staffId)?.slugHint ?? null)
        : null)
  );

  const resolvedTestId = $derived(
    testId ?? (normalizedSlug ? `availability-barber-${normalizedSlug}` : 'availability-studio')
  );
</script>

<Button
  aria-haspopup="dialog"
  onclick={() =>
    openBookingDrawer({
      barberSlug: targetSlug,
      date: nextSlot?.date ?? null,
    })}
  class="group flex w-full flex-col overflow-hidden rounded-none border border-accent bg-surface text-left transition-colors hover:border-on-surface cursor-pointer"
  data-testid={resolvedTestId}
>
  <span
    class="flex w-full items-center justify-between gap-3 bg-accent px-5 py-3 font-mono-num text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-on-accent transition-colors group-hover:bg-primary group-hover:text-on-primary"
  >
    <span class="truncate">{displayLabel}</span>
    <span
      aria-hidden="true"
      class="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
    >
      ↗
    </span>
  </span>

  <span
    class="flex w-full items-center gap-2 border-t border-outline-variant bg-surface/95 px-5 py-2.5 text-[11px] leading-snug"
  >
    {#if totalSlots !== null}
      <span
        class="h-2 w-2 shrink-0 {totalSlots > 0 ? 'bg-chair-teal' : 'bg-outline'}"
        data-testid="availability-teal-square"
        aria-hidden="true"
      ></span>
      <span
        class="min-w-0 truncate font-sans font-medium normal-case tracking-normal"
        data-testid="hero-availability-line"
      >
        {#if totalSlots > 0}
          <span class="font-semibold text-on-surface">
            {ui.booking.availabilityCountShort(totalSlots)}
          </span>
          {#if nextLabel}
            <span class="text-on-surface-variant">{ui.booking.nextSlotInlineJoin}</span>
            <span class="font-mono-num font-semibold text-accent">{nextLabel}</span>
          {/if}
        {:else}
          <span class="text-on-surface-variant">{ui.booking.noSlots}</span>
        {/if}
      </span>
    {:else if bookingStore.summaryError}
      <span class="h-2 w-2 shrink-0 bg-outline" aria-hidden="true"></span>
      <span
        class="min-w-0 truncate font-sans font-medium normal-case tracking-normal text-on-surface-variant"
      >
        {ui.booking.windowNote}
      </span>
    {:else}
      <span
        class="h-2 w-2 shrink-0 bg-chair-teal animate-pulse motion-reduce:animate-none"
        data-testid="availability-teal-square"
        aria-hidden="true"
      ></span>
      <span
        class="min-w-0 truncate font-sans font-medium normal-case tracking-normal text-on-surface-variant animate-pulse motion-reduce:animate-none"
        data-testid="hero-availability-loading"
      >
        {ui.booking.searchingNextSlot}
      </span>
    {/if}
  </span>
</Button>
