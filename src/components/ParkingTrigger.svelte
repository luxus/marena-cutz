<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button';
  import { openParkingDrawer } from '../lib/ui.svelte.js';

  let {
    extraClass = '',
    label = 'Hinweise: Anreise & Parken',
  }: { extraClass?: string; label?: string } = $props();
</script>

<Button aria-haspopup="dialog" onclick={openParkingDrawer} class="btn-arch-secondary {extraClass}">
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="square"
    stroke-linejoin="miter"
    class="shrink-0"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4" />
    <path d="M12 8h.01" />
  </svg>
  <span class="truncate">{label}</span>
</Button>
