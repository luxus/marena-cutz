<script lang="ts">
  import { getSwissOpeningStatus, type OpeningHourItem } from '../lib/hours';

  let {
    openingHours,
    compact = false,
  }: {
    openingHours: OpeningHourItem[];
    compact?: boolean;
  } = $props();

  let now = $state(new Date());

  $effect(() => {
    const id = setInterval(() => {
      now = new Date();
    }, 60_000);
    return () => clearInterval(id);
  });

  const status = $derived(getSwissOpeningStatus(openingHours, now));
</script>

<a
  href="#ueber"
  class="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:border-outline"
  title={`Studio-Status (Schweizer Zeit): ${status.label} · ${status.sublabel}`}
>
  <span
    class="h-2 w-2 rounded-full shrink-0"
    class:bg-status-open={status.isOpen}
    class:bg-outline={!status.isOpen}
    aria-hidden="true"
  ></span>
  {#if compact}
    <span class="font-mono-num text-[11px] uppercase tracking-wide">
      {status.isOpen ? 'Offen' : 'Zu'}
    </span>
  {:else}
    <span class="whitespace-nowrap">
      {status.isOpen ? 'Offen' : 'Geschlossen'}
      <span class="text-on-surface-variant font-normal">· {status.sublabel}</span>
    </span>
  {/if}
</a>
