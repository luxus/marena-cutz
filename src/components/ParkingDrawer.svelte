<script lang="ts">
  import { parkingDrawer } from '../lib/ui.svelte.js';
  import Drawer from './Drawer.svelte';

  let {
    title = 'Hinweise zur Anfahrt & Parken',
    image = '',
    entrance = '',
    parking = '',
    transit = '',
    mapsUrl = '',
  }: {
    title?: string;
    image?: string;
    entrance?: string;
    parking?: string;
    transit?: string;
    mapsUrl?: string;
  } = $props();
</script>

<Drawer bind:open={parkingDrawer.open} {title}>
  <div class="space-y-4 text-sm leading-relaxed">
    {#if entrance}
      <div class="rounded-2xl border border-outline-variant bg-surface-subtle/60 p-4 space-y-1">
        <h3 class="text-studio-kicker text-on-surface">Eingang</h3>
        <p class="text-on-surface-variant">{entrance}</p>
      </div>
    {/if}
    {#if parking}
      <div class="rounded-2xl border border-outline-variant bg-surface-subtle/60 p-4 space-y-1">
        <h3 class="text-studio-kicker text-on-surface">Parkplätze</h3>
        <p class="text-on-surface-variant">{parking}</p>
      </div>
    {/if}
    {#if transit}
      <div class="rounded-2xl border border-outline-variant bg-surface-subtle/60 p-4 space-y-1">
        <h3 class="text-studio-kicker text-on-surface">ÖV</h3>
        <p class="text-on-surface-variant">{transit}</p>
      </div>
    {/if}
    {#if image}
      <div class="overflow-hidden rounded-2xl border border-outline-variant">
        <img
          src={image}
          alt="Parkplatz vor dem Studio"
          class="w-full object-cover"
          loading="lazy"
        />
      </div>
    {/if}
    {#if mapsUrl}
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        class="btn-studio-primary w-full justify-between"
      >
        <span>In Google Maps öffnen</span>
        <span aria-hidden="true">↗</span>
      </a>
    {/if}
  </div>
</Drawer>
