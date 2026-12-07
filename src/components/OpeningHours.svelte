<script lang="ts">
  import { getSwissOpeningStatus, type OpeningHourItem } from '../lib/hours';
  import type { SiteLocale } from '../lib/i18n';

  let {
    openingHours,
    locale = 'de',
    heading = 'Öffnungszeiten',
  }: {
    openingHours: OpeningHourItem[];
    locale?: SiteLocale;
    heading?: string;
  } = $props();

  const TODAY_LABELS: Record<SiteLocale, string> = {
    de: 'Heute',
    en: 'Today',
    fr: "Aujourd'hui",
    it: 'Oggi',
  };

  let now = $state(new Date());

  $effect(() => {
    const id = setInterval(() => {
      now = new Date();
    }, 60_000);
    return () => clearInterval(id);
  });

  const status = $derived(getSwissOpeningStatus(openingHours, now, locale));
  const todayLabel = $derived(TODAY_LABELS[locale] ?? 'Heute');
</script>

<div class="h-full bg-surface p-6">
  <div
    class="flex flex-wrap items-baseline justify-between gap-3 border-b border-outline-variant pb-4"
  >
    <h3 class="font-display text-base font-extrabold tracking-[-0.02em] text-on-surface">
      {heading}
    </h3>

    <div
      class="inline-flex items-center gap-2 text-sm font-medium tabular-nums"
      class:text-status-open={status.isOpen}
      class:text-on-surface-variant={!status.isOpen}
    >
      <span
        class="h-2 w-2 shrink-0"
        class:bg-status-open={status.isOpen}
        class:bg-outline={!status.isOpen}
        aria-hidden="true"
      ></span>
      <span class="font-semibold">{status.label}</span>
      <span class="opacity-80">· {status.sublabel}</span>
    </div>
  </div>

  <dl class="mt-2 divide-y divide-outline-variant/80">
    {#each openingHours as item, idx (item.day)}
      {@const isToday = idx === status.todayIndex}
      {@const lower = item.hours.toLowerCase()}
      {@const isClosed =
        lower.includes('geschlossen') ||
        lower.includes('closed') ||
        lower.includes('ferm') ||
        lower.includes('chiuso')}
      <div
        class="flex items-center justify-between gap-4 px-3 py-2.5 text-base transition-colors"
        class:bg-surface-subtle={isToday}
        class:border-l-2={isToday}
        class:border-l-accent={isToday}
      >
        <dt class="flex items-center gap-2 font-medium text-on-surface">
          <span>{item.day}</span>
          {#if isToday}
            <span class="text-sm font-semibold text-accent">
              · {todayLabel}
            </span>
          {/if}
        </dt>
        <dd
          class="text-base tabular-nums"
          class:text-on-surface-variant={isClosed}
          class:font-semibold={!isClosed}
          class:text-on-surface={!isClosed}
        >
          {item.hours}
        </dd>
      </div>
    {/each}
  </dl>
</div>
