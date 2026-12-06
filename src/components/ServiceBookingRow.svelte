<script lang="ts">
  import { openBookingDrawer } from '../lib/ui.svelte.js';

  let {
    barberSlug,
    serviceId = undefined,
    serviceName,
    canonicalName = undefined,
    duration = '',
    price,
    featured = false,
    ariaLabel,
  }: {
    barberSlug: string;
    serviceId?: string;
    serviceName: string;
    canonicalName?: string;
    duration?: string;
    price: string;
    featured?: boolean;
    ariaLabel: string;
  } = $props();
</script>

<button
  type="button"
  aria-haspopup="dialog"
  aria-label={ariaLabel}
  onclick={() =>
    openBookingDrawer({
      barberSlug,
      serviceId: serviceId ?? null,
      serviceName: canonicalName || serviceName,
    })}
  class="group flex w-full items-baseline justify-between gap-4 py-3.5 px-2 -mx-2 rounded-none text-left transition-colors hover:bg-surface-subtle/60 cursor-pointer"
  data-testid={`service-link-${barberSlug}-${serviceId ?? 'name'}`}
>
  <span class="min-w-0">
    <span
      class="block text-base font-medium text-on-surface transition-colors group-hover:text-accent"
    >
      {serviceName}
    </span>
    {#if duration}
      <span class="font-mono-num text-[11px] uppercase tracking-[0.08em] text-on-surface-variant">
        {duration}
      </span>
    {/if}
  </span>
  <span class="flex items-baseline gap-2 shrink-0">
    <span
      class="font-mono-num text-sm font-semibold tabular-nums {featured
        ? 'text-accent'
        : 'text-on-surface'}"
    >
      {price}
    </span>
    <span
      class="font-mono-num text-xs text-on-surface-variant opacity-45 transition-all group-hover:opacity-100 group-hover:text-accent"
      aria-hidden="true"
    >
      ↗
    </span>
  </span>
</button>
