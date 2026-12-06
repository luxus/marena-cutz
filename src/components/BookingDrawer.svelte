<script lang="ts">
  import { bookingDrawer } from '../lib/ui.svelte.js';
  import Drawer from './Drawer.svelte';

  let {
    bookingUrl,
    drawerTitle = 'Wichtige Hinweise zur Terminbuchung',
    paymentNote = '',
    availabilityTitle = 'Termine & Walk-ins',
    availabilityText = '',
    cancellationTitle = 'Terminvereinbarungen',
    cancellationText = '',
    ctaLabel = 'Ich habe verstanden — Termin buchen',
    cancelLabel = 'Abbrechen',
    closeAria = 'Schließen',
  }: {
    bookingUrl: string;
    drawerTitle?: string;
    paymentNote?: string;
    availabilityTitle?: string;
    availabilityText?: string;
    cancellationTitle?: string;
    cancellationText?: string;
    ctaLabel?: string;
    cancelLabel?: string;
    closeAria?: string;
  } = $props();
</script>

<Drawer bind:open={bookingDrawer.open} title={drawerTitle} {closeAria}>
  <div class="space-y-4">
    {#if paymentNote}
      <div class="flex items-center gap-3 border border-accent/40 bg-accent-soft px-4 py-3.5">
        <span class="h-2 w-2 bg-accent shrink-0" aria-hidden="true"></span>
        <p class="font-mono-num text-xs font-semibold uppercase tracking-[0.06em] text-on-surface">
          {paymentNote}
        </p>
      </div>
    {/if}

    {#if availabilityText}
      <div class="border border-outline-variant bg-surface-subtle/60 p-4 space-y-1.5">
        <p class="text-studio-kicker text-on-surface">{availabilityTitle}</p>
        <p class="text-sm text-on-surface-variant leading-relaxed">{availabilityText}</p>
      </div>
    {/if}

    {#if cancellationText}
      <div class="border border-outline-variant bg-surface-subtle/60 p-4 space-y-1.5">
        <p class="text-studio-kicker text-on-surface">{cancellationTitle}</p>
        <p class="text-sm text-on-surface-variant leading-relaxed">{cancellationText}</p>
      </div>
    {/if}

    <div class="pt-2 flex flex-col gap-2.5">
      <a
        href={bookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        onclick={() => (bookingDrawer.open = false)}
        class="btn-arch-primary w-full justify-between"
      >
        <span>{ctaLabel}</span>
        <span aria-hidden="true">↗</span>
      </a>
      <button
        type="button"
        onclick={() => (bookingDrawer.open = false)}
        class="btn-arch-secondary w-full justify-center"
      >
        {cancelLabel}
      </button>
    </div>
  </div>
</Drawer>
