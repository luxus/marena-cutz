<script lang="ts">
  import { getSwissOpeningStatus, type OpeningHourItem } from '../lib/hours';

  let {
    openingHours,
  }: {
    openingHours: OpeningHourItem[];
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

<div class="rounded-2xl border border-outline-variant bg-surface p-6 md:p-8">
  <div
    class="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-5"
  >
    <div>
      <p class="text-studio-kicker text-on-surface-variant">Studio-Zeiten</p>
      <h3 class="mt-1 font-display text-2xl font-bold tracking-tight text-on-surface">
        Öffnungszeiten
      </h3>
    </div>

    <div
      class="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold"
      class:border-status-open={status.isOpen}
      class:text-status-open={status.isOpen}
      class:border-outline-variant={!status.isOpen}
      class:text-on-surface-variant={!status.isOpen}
    >
      <span
        class="h-2 w-2 rounded-full"
        class:bg-status-open={status.isOpen}
        class:bg-outline={!status.isOpen}
        aria-hidden="true"
      ></span>
      <span>{status.label}</span>
      <span class="font-normal opacity-80">· {status.sublabel}</span>
    </div>
  </div>

  <dl class="mt-3 divide-y divide-outline-variant/70">
    {#each openingHours as item, idx (item.day)}
      {@const isToday = idx === status.todayIndex}
      {@const isClosed = item.hours.toLowerCase().includes('geschlossen')}
      <div
        class="flex items-center justify-between gap-4 rounded-lg px-2.5 py-3 text-sm transition-colors"
        class:bg-surface-subtle={isToday}
      >
        <dt class="flex items-center gap-2.5 font-medium text-on-surface">
          <span>{item.day}</span>
          {#if isToday}
            <span
              class="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-on-accent"
            >
              Heute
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
