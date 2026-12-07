<script lang="ts">
  import {
    Dialog,
    DialogBackdrop,
    DialogClose,
    DialogContent,
    DialogTitle,
  } from '@ui-sdk/svelte/dialog';
  import type { Snippet } from 'svelte';

  let {
    open = $bindable(false),
    title = '',
    closeAria = 'Schliessen',
    maxWidthClass = 'max-w-lg',
    fullScreenMobile = false,
    children,
  }: {
    open: boolean;
    title: string;
    closeAria?: string;
    maxWidthClass?: string;
    fullScreenMobile?: boolean;
    children?: Snippet;
  } = $props();
</script>

<Dialog bind:open presentation="dialog" modal={true}>
  <DialogBackdrop class="drawer-backdrop fixed inset-0 z-[100] bg-black/55 backdrop-blur-sm" />
  <DialogContent
    class="drawer-sheet fixed z-[101] w-full {maxWidthClass} rounded-none bg-surface text-on-surface shadow-2xl outline-none {fullScreenMobile
      ? 'inset-x-0 top-0 bottom-auto flex flex-col h-[100dvh] max-h-[100dvh] sm:inset-0 sm:m-auto sm:h-auto sm:max-h-[92dvh] sm:w-[calc(100%-2rem)] overflow-hidden border-0 sm:border sm:border-outline-variant'
      : 'inset-x-0 bottom-0 top-auto max-h-[88dvh] overflow-y-auto border border-outline-variant sm:inset-0 sm:m-auto sm:h-fit sm:w-[calc(100%-2rem)]'}"
  >
    <div
      class="flex items-center justify-between gap-4 border-b border-outline-variant {fullScreenMobile
        ? 'shrink-0 px-4 py-3 sm:px-6 sm:py-4'
        : 'px-6 py-4'}"
    >
      <DialogTitle class="font-display text-base font-bold tracking-tight text-on-surface">
        {title}
      </DialogTitle>
      <DialogClose
        aria-label={closeAria}
        class="grid h-8 w-8 shrink-0 place-items-center rounded-none border border-outline-variant bg-surface-subtle text-on-surface-variant hover:border-on-surface hover:text-on-surface transition-colors cursor-pointer"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </DialogClose>
    </div>

    <div
      data-drawer-scroll
      class={fullScreenMobile
        ? 'flex flex-1 min-h-0 flex-col overflow-y-auto px-4 py-3 sm:px-6 sm:py-5'
        : 'px-6 py-6'}
    >
      {@render children?.()}
    </div>
  </DialogContent>
</Dialog>
