<script lang="ts">
  import { Button } from '@ui-sdk/svelte/button';
  import {
    SegmentedControl,
    SegmentedControlIndicator,
    SegmentedControlItem,
  } from '@ui-sdk/svelte/segmented-control';
  import type { BarberGalleryItem, ChairAccent } from '../lib/cms';
  import { DEFAULT_LOCALE, getUiStrings, type SiteLocale } from '../lib/i18n';
  import { galleryDrawer } from '../lib/ui.svelte.js';
  import Drawer from './Drawer.svelte';

  export interface BarberGalleryEntry {
    slug: string;
    name: string;
    position: string;
    chairAccent: ChairAccent;
    gallery: BarberGalleryItem[];
  }

  let {
    barbers = [],
    locale = DEFAULT_LOCALE,
    closeAria = undefined,
  }: {
    barbers: BarberGalleryEntry[];
    locale?: SiteLocale;
    closeAria?: string;
  } = $props();

  const ui = $derived(getUiStrings(locale));

  let activeSlug = $state<string>('');
  let activeIndex = $state(0);
  let wasOpen = false;

  const nonEmptyBarbers = $derived(barbers.filter((b) => b.gallery.length > 0));

  const activeBarber = $derived(
    nonEmptyBarbers.find((b) => b.slug === activeSlug) ?? nonEmptyBarbers[0] ?? barbers[0] ?? null
  );

  const photos = $derived(activeBarber?.gallery ?? []);
  const safeIndex = $derived(photos.length > 0 ? activeIndex % photos.length : 0);
  const currentPhoto = $derived(photos[safeIndex] ?? null);

  function chairSquareClass(accent: ChairAccent): string {
    if (accent === 'teal') return 'bg-chair-teal';
    if (accent === 'pink') return 'bg-chair-pink';
    return 'bg-chair-orange';
  }

  function chairBorderClass(accent: ChairAccent): string {
    if (accent === 'teal') return 'border-chair-teal';
    if (accent === 'pink') return 'border-chair-pink';
    return 'border-chair-orange';
  }

  $effect(() => {
    if (!galleryDrawer.open) {
      wasOpen = false;
      return;
    }

    if (!wasOpen) {
      wasOpen = true;
      const requested = galleryDrawer.barberSlug;
      const matched =
        (requested ? nonEmptyBarbers.find((b) => b.slug === requested) : undefined) ??
        nonEmptyBarbers[0];
      activeSlug = matched?.slug ?? '';
      const maxIdx = Math.max(0, (matched?.gallery.length ?? 1) - 1);
      activeIndex = Math.min(Math.max(0, galleryDrawer.initialIndex), maxIdx);
    }
  });

  function switchBarber(slug: string) {
    if (slug === activeSlug) return;
    activeSlug = slug;
    activeIndex = 0;
  }

  function stepPhoto(delta: number) {
    if (photos.length <= 1) return;
    activeIndex = (safeIndex + delta + photos.length) % photos.length;
  }

  function onWindowKeydown(e: KeyboardEvent) {
    if (!galleryDrawer.open) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepPhoto(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepPhoto(1);
    }
  }
</script>

<svelte:window onkeydown={onWindowKeydown} />

<Drawer
  bind:open={galleryDrawer.open}
  title={ui.barbers.galleryLabel}
  closeAria={closeAria ?? ui.barbers.galleryCloseAria}
  maxWidthClass="max-w-2xl"
  fullScreenMobile={true}
>
  {#if activeBarber && currentPhoto}
    <div class="flex flex-1 min-h-0 flex-col gap-3" data-testid="barber-gallery-drawer">
      {#if nonEmptyBarbers.length > 1}
        <SegmentedControl
          aria-label={ui.barbers.galleryLabel}
          value={activeBarber.slug}
          onValueChange={(next) => next && switchBarber(next)}
          class="shrink-0 grid w-full grid-cols-2 gap-2"
        >
          <SegmentedControlIndicator class="border border-on-surface bg-surface-subtle" />
          {#each nonEmptyBarbers as barber (barber.slug)}
            <SegmentedControlItem
              value={barber.slug}
              data-testid={`gallery-tab-${barber.slug}`}
              class="relative z-10 flex items-center gap-2.5 rounded-none border border-outline-variant bg-surface/60 px-3 py-2 text-left text-on-surface-variant transition-colors cursor-pointer data-[checked]:border-transparent data-[checked]:bg-transparent data-[checked]:text-on-surface hover:text-on-surface"
            >
              <span
                class="h-2.5 w-2.5 shrink-0 {chairSquareClass(barber.chairAccent)}"
                aria-hidden="true"
              ></span>
              <span class="truncate font-display text-sm font-bold uppercase tracking-tight">
                {barber.name}
              </span>
            </SegmentedControlItem>
          {/each}
        </SegmentedControl>
      {/if}

      <!-- Main photo stage -->
      <div
        class="relative flex flex-1 min-h-0 flex-col border border-outline-variant bg-surface-ink overflow-hidden"
      >
        <div
          class="relative flex flex-1 min-h-[240px] sm:min-h-[340px] sm:max-h-[58dvh] w-full items-center justify-center overflow-hidden"
        >
          <img
            src={currentPhoto.src}
            alt={currentPhoto.alt}
            class="h-full w-full object-contain"
            data-testid="gallery-active-photo"
          />

          {#if photos.length > 1}
            <Button
              onclick={() => stepPhoto(-1)}
              aria-label={ui.barbers.galleryPrev}
              data-testid="gallery-prev-btn"
              class="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center border border-outline-variant bg-surface/90 font-mono-num text-sm text-on-surface backdrop-blur-sm transition-colors hover:border-on-surface hover:bg-surface cursor-pointer"
            >
              ←
            </Button>
            <Button
              onclick={() => stepPhoto(1)}
              aria-label={ui.barbers.galleryNext}
              data-testid="gallery-next-btn"
              class="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center border border-outline-variant bg-surface/90 font-mono-num text-sm text-on-surface backdrop-blur-sm transition-colors hover:border-on-surface hover:bg-surface cursor-pointer"
            >
              →
            </Button>
          {/if}
        </div>

        <div
          class="shrink-0 flex items-center justify-between gap-3 border-t border-outline-variant bg-surface px-3.5 py-2 sm:px-4 sm:py-2.5"
        >
          <p class="truncate text-xs text-on-surface-variant" data-testid="gallery-photo-caption">
            {currentPhoto.caption ?? currentPhoto.alt}
          </p>
          <span
            class="shrink-0 font-mono-num text-[11px] uppercase tracking-[0.1em] text-on-surface"
            data-testid="gallery-photo-counter"
          >
            {safeIndex + 1} / {photos.length}
          </span>
        </div>
      </div>

      <!-- Thumbnail strip -->
      {#if photos.length > 1}
        <div class="shrink-0 flex items-center justify-center gap-1.5 overflow-x-auto py-0.5">
          {#each photos as photo, i (`${activeBarber.slug}-${i}-${photo.src}`)}
            {@const isSelected = i === safeIndex}
            <Button
              onclick={() => (activeIndex = i)}
              aria-label={photo.caption || photo.alt}
              aria-current={isSelected ? 'true' : undefined}
              class="h-12 w-10 sm:h-14 sm:w-12 shrink-0 overflow-hidden border bg-surface-subtle transition-all cursor-pointer {isSelected
                ? `${chairBorderClass(activeBarber.chairAccent)} border-2 opacity-100`
                : 'border-outline-variant opacity-55 hover:opacity-100'}"
            >
              <img src={photo.src} alt={photo.alt} class="h-full w-full object-cover object-top" />
            </Button>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</Drawer>
