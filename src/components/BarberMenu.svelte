<script lang="ts">
  import { activeBarberFilter, bookingDrawer } from '../lib/ui.svelte.js';

  type Service = {
    name: string;
    duration?: string;
    price: string;
    featured?: boolean;
  };

  type BarberItem = {
    slug: string;
    name: string;
    position: string;
    chairAccent: 'tangerine' | 'teal' | 'pink';
    imageSrc: string;
    imageAlt: string;
    services: Service[];
  };

  let { barbers }: { barbers: BarberItem[] } = $props();

  const filteredBarbers = $derived(
    activeBarberFilter.current === 'all'
      ? barbers
      : barbers.filter((b) => b.slug === activeBarberFilter.current)
  );

  function accentDotClass(accent: BarberItem['chairAccent']): string {
    if (accent === 'teal') return 'bg-chair-teal';
    if (accent === 'pink') return 'bg-chair-pink';
    return 'bg-chair-orange';
  }
</script>

<div>
  {#if barbers.length > 1}
    <div class="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Barber filtern">
      <button
        type="button"
        onclick={() => (activeBarberFilter.current = 'all')}
        class="rounded-full px-4 py-2 text-xs font-semibold tracking-wide uppercase transition-colors cursor-pointer {activeBarberFilter.current ===
        'all'
          ? 'bg-primary text-on-primary'
          : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-outline hover:text-on-surface'}"
      >
        Alle Barbers ({barbers.length})
      </button>
      {#each barbers as barber (barber.slug)}
        <button
          type="button"
          onclick={() => (activeBarberFilter.current = barber.slug)}
          class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-wide uppercase transition-colors cursor-pointer {activeBarberFilter.current ===
          barber.slug
            ? 'bg-primary text-on-primary'
            : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-outline hover:text-on-surface'}"
        >
          <span class="h-2 w-2 rounded-full {accentDotClass(barber.chairAccent)}" aria-hidden="true"
          ></span>
          {barber.name}
        </button>
      {/each}
    </div>
  {/if}

  <div
    class="grid gap-6 {filteredBarbers.length === 1
      ? 'grid-cols-1 max-w-2xl'
      : 'grid-cols-1 lg:grid-cols-2'}"
  >
    {#each filteredBarbers as barber (barber.slug)}
      <article
        class="flex flex-col justify-between rounded-2xl border border-outline-variant bg-surface p-6 md:p-8"
      >
        <div>
          <!-- Barber header -->
          <div class="flex items-center justify-between gap-4 border-b border-outline-variant pb-5">
            <div class="flex items-center gap-4 min-w-0">
              <img
                src={barber.imageSrc}
                alt={barber.imageAlt}
                class="h-14 w-14 shrink-0 rounded-xl border border-outline-variant object-cover object-top"
                loading="lazy"
              />
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span
                    class="h-2.5 w-2.5 rounded-full shrink-0 {accentDotClass(barber.chairAccent)}"
                    aria-hidden="true"
                  ></span>
                  <h3
                    class="font-display text-2xl font-extrabold tracking-tight text-on-surface truncate"
                  >
                    {barber.name}
                  </h3>
                </div>
                {#if barber.position}
                  <p class="text-studio-kicker mt-0.5 text-on-surface-variant">{barber.position}</p>
                {/if}
              </div>
            </div>

            <span
              class="font-mono-num shrink-0 rounded-full border border-outline-variant bg-surface-subtle px-3 py-1 text-[11px] font-medium text-on-surface-variant"
            >
              {barber.services.length} Services
            </span>
          </div>

          <!-- Services list: all services visible upfront -->
          <ul class="mt-4 divide-y divide-outline-variant/70">
            {#each barber.services as service (service.name)}
              <li
                class="flex items-baseline justify-between gap-4 py-3.5 {service.featured
                  ? 'rounded-xl bg-surface-subtle/80 px-3.5 -mx-3.5 border-b-0'
                  : ''}"
              >
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-[15px] font-medium text-on-surface">{service.name}</span>
                    {#if service.featured}
                      <span
                        class="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent"
                      >
                        Standard
                      </span>
                    {/if}
                  </div>
                  {#if service.duration}
                    <p class="font-mono-num mt-0.5 text-xs text-on-surface-variant uppercase">
                      {service.duration}
                    </p>
                  {/if}
                </div>
                <span class="font-mono-num shrink-0 text-base font-semibold text-on-surface">
                  {service.price}
                </span>
              </li>
            {/each}
          </ul>
        </div>

        <div class="mt-6 pt-5 border-t border-outline-variant">
          <button
            type="button"
            aria-haspopup="dialog"
            onclick={() => (bookingDrawer.open = true)}
            class="btn-studio-primary w-full justify-between"
          >
            <span>Bei {barber.name} buchen</span>
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </article>
    {/each}
  </div>
</div>
