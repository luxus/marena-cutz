<script lang="ts">
  import { Calendar as CalendarPrimitive } from 'bits-ui';
  import type { DateValue } from '@internationalized/date';

  let {
    value = $bindable<DateValue | undefined>(undefined),
    placeholder = $bindable<DateValue | undefined>(undefined),
    locale = 'de-CH',
    availableDates,
    minValue,
    maxValue,
    loading = false,
    calendarLabel = 'Terminkalender',
    prevLabel = 'Vorheriger Monat',
    nextLabel = 'Nächster Monat',
  }: {
    value?: DateValue | undefined;
    placeholder?: DateValue | undefined;
    locale?: string;
    availableDates: ReadonlySet<string>;
    minValue?: DateValue;
    maxValue?: DateValue;
    loading?: boolean;
    calendarLabel?: string;
    prevLabel?: string;
    nextLabel?: string;
  } = $props();

  function isDateDisabled(date: DateValue): boolean {
    if (loading) return true;
    return !availableDates.has(date.toString());
  }
</script>

<div class="relative border border-outline-variant bg-surface-subtle/40 p-3 sm:p-4">
  <CalendarPrimitive.Root
    type="single"
    bind:value
    bind:placeholder
    weekStartsOn={1}
    weekdayFormat="short"
    fixedWeeks={true}
    disableDaysOutsideMonth={true}
    {locale}
    {minValue}
    {maxValue}
    {calendarLabel}
    {isDateDisabled}
    class="w-full select-none"
  >
    {#snippet children({ months, weekdays })}
      <CalendarPrimitive.Header class="mb-3 flex items-center justify-between gap-2">
        <CalendarPrimitive.PrevButton
          aria-label={prevLabel}
          class="grid h-8 w-8 shrink-0 place-items-center rounded-none border border-outline-variant bg-surface text-on-surface-variant transition-colors hover:border-on-surface hover:text-on-surface disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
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
        </CalendarPrimitive.PrevButton>

        <CalendarPrimitive.Heading
          class="font-display text-sm font-bold uppercase tracking-wider text-on-surface"
        />

        <CalendarPrimitive.NextButton
          aria-label={nextLabel}
          class="grid h-8 w-8 shrink-0 place-items-center rounded-none border border-outline-variant bg-surface text-on-surface-variant transition-colors hover:border-on-surface hover:text-on-surface disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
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
        </CalendarPrimitive.NextButton>
      </CalendarPrimitive.Header>

      {#each months as month (month.value.toString())}
        <CalendarPrimitive.Grid class="w-full border-collapse">
          <CalendarPrimitive.GridHead>
            <CalendarPrimitive.GridRow class="grid grid-cols-7 gap-1 mb-1">
              {#each weekdays as weekday, i (i)}
                <CalendarPrimitive.HeadCell
                  class="py-1 text-center font-mono-num text-[10px] font-medium uppercase tracking-[0.12em] text-on-surface-variant"
                >
                  {weekday.slice(0, 2)}
                </CalendarPrimitive.HeadCell>
              {/each}
            </CalendarPrimitive.GridRow>
          </CalendarPrimitive.GridHead>

          <CalendarPrimitive.GridBody>
            {#each month.weeks as weekDates, weekIdx (weekIdx)}
              <CalendarPrimitive.GridRow class="grid grid-cols-7 gap-1 mt-1">
                {#each weekDates as date (date.toString())}
                  {@const hasSlots = availableDates.has(date.toString())}
                  <CalendarPrimitive.Cell
                    {date}
                    month={month.value}
                    class="relative p-0 text-center"
                  >
                    <CalendarPrimitive.Day
                      class="group relative flex h-9 w-full flex-col items-center justify-center rounded-none border border-transparent font-mono-num text-xs tabular-nums transition-colors cursor-pointer text-on-surface hover:border-accent hover:bg-accent-soft/60 data-[today]:border-outline data-[selected]:border-accent data-[selected]:bg-accent data-[selected]:font-bold data-[selected]:text-on-accent data-[outside-month]:pointer-events-none data-[outside-month]:opacity-20 data-[disabled]:pointer-events-none data-[disabled]:text-on-surface-variant/35 data-[disabled]:hover:border-transparent data-[disabled]:hover:bg-transparent"
                    >
                      {#snippet children({ day, selected, disabled })}
                        <span>{day}</span>
                        {#if hasSlots && !disabled}
                          <span
                            class="mt-0.5 h-1 w-1 {selected ? 'bg-on-accent' : 'bg-accent'}"
                            aria-hidden="true"
                          ></span>
                        {/if}
                      {/snippet}
                    </CalendarPrimitive.Day>
                  </CalendarPrimitive.Cell>
                {/each}
              </CalendarPrimitive.GridRow>
            {/each}
          </CalendarPrimitive.GridBody>
        </CalendarPrimitive.Grid>
      {/each}
    {/snippet}
  </CalendarPrimitive.Root>
</div>
