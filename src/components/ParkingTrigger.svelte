<script lang="ts">
  import { parkingDrawer } from '../lib/ui.svelte.js';

  let { extraClass = '', label = 'Anfahrt & Parken' }: { extraClass?: string; label?: string } =
    $props();
</script>

<button
  type="button"
  aria-haspopup="dialog"
  onclick={() => (parkingDrawer.open = true)}
  class="btn-arch-secondary {extraClass}"
>
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="square"
    stroke-linejoin="miter"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" />
    <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
  </svg>
  <span>{label}</span>
</button>
