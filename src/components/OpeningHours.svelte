<script lang="ts">
  import { getSwissOpeningStatus, type OpeningHourItem } from '../lib/hours';
  import type { SiteLocale } from '../lib/i18n';

  let {
    openingHours,
    locale = 'de',
    eyebrow = 'Studio & Zeiten',
    heading = 'Öffnungszeiten',
  }: {
    openingHours: OpeningHourItem[];
    locale?: SiteLocale;
    eyebrow?: string;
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

<div class="h-full border border-outline-variant bg-surface p-5 md:p-6">
  <div
    class="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4"
  >
    <div>
      <p class="text-studio-kicker text-on-surface-variant">{eyebrow}</p>
      <h3 class="mt-1 font-display text-2xl font-bold uppercase tracking-tight text-on-surface">
        {heading}
      </h3>
    </div>

    <div
      class="inline-flex items-center gap-2 border px-3 py-1.5 font-mono-num text-[11px] uppercase tracking-[0.1em]"
      class:border-status-open={status.isOpen}
      class:text-status-open={status.isOpen}
      class:border-outline-variant={!status.isOpen}
      class:text-on-surface-variant={!status.isOpen}
    >
      <span
        class="h-2 w-2"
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
        class="flex items-center justify-between gap-4 px-3 py-2.5 text-sm transition-colors"
        class:bg-surface-subtle={isToday}
        class:border-l-2={isToday}
        class:border-l-accent={isToday}
      >
        <dt class="flex items-center gap-2.5 font-medium text-on-surface">
          <span>{item.day}</span>
          {#if isToday}
            <span
              class="bg-accent px-1.5 py-0.5 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-on-accent"
            >
              {todayLabel}
            </span>
          {/if}
        </dt>
        <dd
          class="font-mono-num text-[13px] tracking-tight"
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
