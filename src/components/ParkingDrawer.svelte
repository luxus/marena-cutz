<script lang="ts">
  import { parkingDrawer } from '../lib/ui.svelte.js';
  import Drawer from './Drawer.svelte';

  let {
    title = 'Hinweise zur Anfahrt & Parken',
    image = '',
    imageAlt = 'Parkplatz vor dem Studio',
    entrance = '',
    entranceLabel = 'Eingang',
    parking = '',
    parkingLabel = 'Parkplätze',
    transit = '',
    transitLabel = 'ÖV',
    mapsUrl = '',
    mapsLabel = 'Google Maps Route öffnen',
    closeAria = 'Schließen',
  }: {
    title?: string;
    image?: string;
    imageAlt?: string;
    entrance?: string;
    entranceLabel?: string;
    parking?: string;
    parkingLabel?: string;
    transit?: string;
    transitLabel?: string;
    mapsUrl?: string;
    mapsLabel?: string;
    closeAria?: string;
  } = $props();
</script>

<Drawer bind:open={parkingDrawer.open} {title} {closeAria}>
  <div class="space-y-4 text-sm leading-relaxed">
    {#if entrance}
      <div class="border border-outline-variant bg-surface-subtle/60 p-4 space-y-1">
        <h3 class="text-studio-kicker text-on-surface">{entranceLabel}</h3>
        <p class="text-on-surface-variant">{entrance}</p>
      </div>
    {/if}
    {#if parking}
      <div class="border border-outline-variant bg-surface-subtle/60 p-4 space-y-1">
        <h3 class="text-studio-kicker text-on-surface">{parkingLabel}</h3>
        <p class="text-on-surface-variant">{parking}</p>
      </div>
    {/if}
    {#if transit}
      <div class="border border-outline-variant bg-surface-subtle/60 p-4 space-y-1">
        <h3 class="text-studio-kicker text-on-surface">{transitLabel}</h3>
        <p class="text-on-surface-variant">{transit}</p>
      </div>
    {/if}
    {#if image}
      <div class="overflow-hidden border border-outline-variant">
        <img src={image} alt={imageAlt} class="w-full object-cover" loading="lazy" />
      </div>
    {/if}
    {#if mapsUrl}
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        class="btn-arch-primary w-full justify-between"
      >
        <span>{mapsLabel}</span>
        <span aria-hidden="true">↗</span>
      </a>
    {/if}
  </div>
</Drawer>
