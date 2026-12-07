<script lang="ts">
  import {
    Calendar,
    CalendarDay,
    CalendarGrid,
    CalendarHeading,
    CalendarNext,
    CalendarPrevious,
    CalendarWeekday,
    CalendarWeekdays,
    CalendarWeeks,
  } from '@ui-sdk/svelte/calendar';

  let {
    value = $bindable<string | null>(null),
    month = $bindable<string | undefined>(undefined),
    locale = 'de-CH',
    availableDates,
    minValue,
    maxValue,
    loading = false,
    calendarLabel = 'Terminkalender',
    prevLabel = 'Vorheriger Monat',
    nextLabel = 'Nächster Monat',
    onDateSelect,
  }: {
    value?: string | null;
    month?: string | undefined;
    locale?: string;
    availableDates: ReadonlySet<string>;
    minValue?: string;
    maxValue?: string;
    loading?: boolean;
    calendarLabel?: string;
    prevLabel?: string;
    nextLabel?: string;
    onDateSelect?: (isoDate: string) => void;
  } = $props();

  function isDateUnavailable(date: string): boolean {
    if (loading) return true;
    return !availableDates.has(date);
  }

  function handleWrapperClick(event: MouseEvent) {
    if (!onDateSelect || !value) return;
    const cell = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      '[data-slot="calendar-day"]'
    );
    if (!cell) return;
    if (
      cell.hasAttribute('data-selected') &&
      !cell.hasAttribute('data-disabled') &&
      !cell.hasAttribute('data-unavailable')
    ) {
      onDateSelect(value);
    }
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  onclick={handleWrapperClick}
  class="relative border border-outline-variant bg-surface-subtle/40 p-2.5 sm:p-4"
>
  <Calendar
    mode="single"
    bind:value
    bind:month
    onValueChange={(next) => {
      if (typeof next === 'string' && next) {
        onDateSelect?.(next);
      }
    }}
    weekStartsOn={1}
    weekdayFormat="short"
    fixedWeeks={true}
    showOutsideDays={false}
    {locale}
    min={minValue}
    max={maxValue}
    unavailable={isDateUnavailable}
    aria-label={calendarLabel}
    class="w-full select-none"
  >
    <div class="mb-3 flex items-center justify-between gap-2">
      <CalendarPrevious
        aria-label={prevLabel}
        class="grid h-8 w-8 shrink-0 place-items-center rounded-none border border-outline-variant bg-surface text-on-surface-variant transition-colors hover:border-on-surface hover:text-on-surface data-[disabled]:pointer-events-none data-[disabled]:opacity-30 cursor-pointer"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
      </CalendarPrevious>

      <CalendarHeading class="font-display text-sm font-bold text-on-surface" />

      <CalendarNext
        aria-label={nextLabel}
        class="grid h-8 w-8 shrink-0 place-items-center rounded-none border border-outline-variant bg-surface text-on-surface-variant transition-colors hover:border-on-surface hover:text-on-surface data-[disabled]:pointer-events-none data-[disabled]:opacity-30 cursor-pointer"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </CalendarNext>
    </div>

    <CalendarGrid class="block w-full border-collapse">
      <CalendarWeekdays class="block mb-1 [&_tr]:grid [&_tr]:grid-cols-7 [&_tr]:gap-1">
        {#snippet children(index)}
          <CalendarWeekday
            {index}
            class="py-1 text-center text-sm font-medium text-on-surface-variant"
          >
            {#snippet children(weekdayState)}
              {weekdayState.label.slice(0, 2)}
            {/snippet}
          </CalendarWeekday>
        {/snippet}
      </CalendarWeekdays>

      <CalendarWeeks class="block [&_tr]:grid [&_tr]:grid-cols-7 [&_tr]:gap-1 [&_tr]:mt-1">
        {#snippet children(cell)}
          {@const hasSlots = availableDates.has(cell.date)}
          <CalendarDay
            value={cell.date}
            class="group relative flex h-8 sm:h-9 w-full flex-col items-center justify-center rounded-none border border-transparent p-0 text-sm tabular-nums transition-colors cursor-pointer text-on-surface hover:border-accent hover:bg-accent-soft/60 data-[today]:border-outline data-[selected]:border-accent data-[selected]:bg-accent data-[selected]:font-bold data-[selected]:text-on-accent data-[outside-month]:pointer-events-none data-[outside-month]:opacity-20 data-[disabled]:pointer-events-none data-[disabled]:text-on-surface-variant/35 data-[disabled]:hover:border-transparent data-[disabled]:hover:bg-transparent data-[unavailable]:pointer-events-none data-[unavailable]:text-on-surface-variant/35 data-[unavailable]:hover:border-transparent data-[unavailable]:hover:bg-transparent"
          >
            {#snippet children(dayState)}
              <span>{dayState.label}</span>
              {#if hasSlots && !dayState.disabled && !dayState.unavailable}
                <span
                  class="mt-0.5 h-1 w-1 {dayState.selected ? 'bg-on-accent' : 'bg-accent'}"
                  aria-hidden="true"
                ></span>
              {/if}
            {/snippet}
          </CalendarDay>
        {/snippet}
      </CalendarWeeks>
    </CalendarGrid>
  </Calendar>
</div>
