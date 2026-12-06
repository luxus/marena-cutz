<script lang="ts">
  import type { BarberServiceRow } from '../lib/cms';
  import { openBookingDrawer } from '../lib/ui.svelte.js';

  let {
    barberSlug,
    barberName,
    barberPosition = '',
    chairAccent = 'teal',
    bookActionLabel = 'Buchen',
    services,
    nameEdit = undefined,
    positionEdit = undefined,
    servicesEdit = undefined,
  }: {
    barberSlug: string;
    barberName: string;
    barberPosition?: string;
    chairAccent?: 'orange' | 'tangerine' | 'teal' | 'pink';
    bookActionLabel?: string;
    services: BarberServiceRow[];
    nameEdit?: Record<string, unknown>;
    positionEdit?: Record<string, unknown>;
    servicesEdit?: Record<string, unknown>;
  } = $props();

  let activeImageUrl = $state<string | null>(null);

  const uniqueImages = $derived(
    Array.from(new Set(services.map((s) => s.imageUrl).filter((u): u is string => Boolean(u))))
  );

  const chairSquareClass = $derived(
    chairAccent === 'teal'
      ? 'bg-chair-teal'
      : chairAccent === 'pink'
        ? 'bg-chair-pink'
        : 'bg-chair-orange'
  );

  function handleListFocusOut(event: FocusEvent) {
    const current = event.currentTarget as HTMLElement | null;
    const next = event.relatedTarget as Node | null;
    if (current && (!next || !current.contains(next))) {
      activeImageUrl = null;
    }
  }
</script>

<div class="relative overflow-hidden flex flex-col justify-between bg-surface p-6 md:p-8">
  <!-- Ambient background photo fade on service hover/focus -->
  <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    {#each uniqueImages as imgUrl (imgUrl)}
      {@const isActive = activeImageUrl === imgUrl}
      <img
        src={imgUrl}
        alt=""
        loading="lazy"
        decoding="async"
        data-testid="service-bg-preview"
        data-active={isActive ? 'true' : 'false'}
        class="absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ease-out motion-reduce:transition-none {isActive
          ? 'opacity-25 dark:opacity-30 scale-100'
          : 'opacity-0 scale-105'}"
      />
    {/each}
    <div class="absolute inset-0 bg-gradient-to-r from-surface via-surface/85 to-surface/45"></div>
  </div>

  <div class="relative z-10">
    <div
      class="flex flex-wrap items-baseline justify-between gap-4 border-b border-outline-variant pb-5"
    >
      <div class="flex items-center gap-3">
        <span class="h-2.5 w-2.5 shrink-0 {chairSquareClass}" aria-hidden="true"></span>
        <div>
          <h3
            class="font-display text-2xl font-extrabold uppercase tracking-tight text-on-surface md:text-3xl"
            {...nameEdit}
          >
            {barberName}
          </h3>
          {#if barberPosition}
            <p class="text-studio-kicker mt-0.5 text-on-surface-variant" {...positionEdit}>
              {barberPosition}
            </p>
          {/if}
        </div>
      </div>

      <button
        type="button"
        aria-haspopup="dialog"
        onclick={() => openBookingDrawer({ barberSlug })}
        class="inline-flex items-center gap-1.5 rounded-none border-b border-outline pb-0.5 font-mono-num text-[11px] uppercase tracking-[0.12em] text-on-surface transition-colors hover:border-accent hover:text-accent cursor-pointer"
      >
        <span>{bookActionLabel}</span>
        <span aria-hidden="true">↗</span>
      </button>
    </div>

    <div
      class="divide-y divide-outline-variant/80"
      onmouseleave={() => (activeImageUrl = null)}
      onfocusout={handleListFocusOut}
      {...servicesEdit}
    >
      {#each services as svc, idx (svc.serviceId ?? `${svc.name}-${idx}`)}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`${svc.name} (${barberName}) — ${bookActionLabel}`}
          onmouseenter={() => (activeImageUrl = svc.imageUrl ?? null)}
          onfocus={() => (activeImageUrl = svc.imageUrl ?? null)}
          onclick={() =>
            openBookingDrawer({
              barberSlug,
              serviceId: svc.serviceId ?? null,
              serviceName: svc.canonicalName || svc.name,
            })}
          class="group flex w-full items-baseline justify-between gap-4 py-3.5 px-2 -mx-2 rounded-none text-left transition-colors hover:bg-surface-subtle/50 cursor-pointer"
          data-testid={`service-link-${barberSlug}-${svc.serviceId ?? 'name'}`}
        >
          <span class="min-w-0">
            <span
              class="block text-base font-medium text-on-surface transition-colors group-hover:text-accent"
            >
              {svc.name}
            </span>
            {#if svc.duration}
              <span
                class="font-mono-num text-[11px] uppercase tracking-[0.08em] text-on-surface-variant"
              >
                {svc.duration}
              </span>
            {/if}
          </span>
          <span class="flex items-baseline gap-2 shrink-0">
            <span
              class="font-mono-num text-sm font-semibold tabular-nums {svc.featured
                ? 'text-accent'
                : 'text-on-surface'}"
            >
              {svc.price}
            </span>
            <span
              class="font-mono-num text-xs text-on-surface-variant opacity-45 transition-all group-hover:opacity-100 group-hover:text-accent"
              aria-hidden="true"
            >
              ↗
            </span>
          </span>
        </button>
      {/each}
    </div>
  </div>
</div>
