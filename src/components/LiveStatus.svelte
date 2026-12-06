<script lang="ts">
  import { getSwissOpeningStatus, type OpeningHourItem } from '../lib/hours';
  import { localePath, type SiteLocale } from '../lib/i18n';

  let {
    openingHours,
    locale = 'de',
    compact = false,
  }: {
    openingHours: OpeningHourItem[];
    locale?: SiteLocale;
    compact?: boolean;
  } = $props();

  let now = $state(new Date());

  $effect(() => {
    const id = setInterval(() => {
      now = new Date();
    }, 60_000);
    return () => clearInterval(id);
  });

  const status = $derived(getSwissOpeningStatus(openingHours, now, locale));
  const hoursHref = $derived(`${localePath(locale, '/')}#oeffnungszeiten`);
</script>

<a
  href={hoursHref}
  class="inline-flex items-center gap-2 font-mono-num text-[11px] uppercase tracking-[0.11em] text-on-surface-variant transition-colors hover:text-on-surface"
  title={`Studio Status (Europe/Zurich): ${status.label} · ${status.sublabel}`}
>
  <span
    class="h-2 w-2 shrink-0"
    class:bg-status-open={status.isOpen}
    class:bg-outline={!status.isOpen}
    aria-hidden="true"
  ></span>
  {#if compact}
    <span class="text-on-surface">{status.label}</span>
  {:else}
    <span class="whitespace-nowrap">
      <span class="font-semibold text-on-surface">{status.label}</span>
      <span> · {status.sublabel}</span>
    </span>
  {/if}
</a>
