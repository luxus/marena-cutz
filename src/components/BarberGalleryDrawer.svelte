<script lang="ts">
  import type { BarberGalleryItem } from '../lib/cms';
  import { DEFAULT_LOCALE, getUiStrings, type SiteLocale } from '../lib/i18n';
  import { galleryDrawer, openBookingDrawer } from '../lib/ui.svelte.js';
  import Drawer from './Drawer.svelte';

  export interface BarberGalleryEntry {
    slug: string;
    name: string;
    position: string;
    chairAccent: 'orange' | 'tangerine' | 'teal' | 'pink';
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

  function chairSquareClass(accent: 'orange' | 'tangerine' | 'teal' | 'pink'): string {
    if (accent === 'teal') return 'bg-chair-teal';
    if (accent === 'pink') return 'bg-chair-pink';
    return 'bg-chair-orange';
  }

  function chairBorderClass(accent: 'orange' | 'tangerine' | 'teal' | 'pink'): string {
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
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepPhoto(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepPhoto(1);
    }
  }

  function bookActiveBarber() {
    const slug = activeBarber?.slug ?? null;
    galleryDrawer.open = false;
    openBookingDrawer({ barberSlug: slug });
  }
</script>

<svelte:window onkeydown={onWindowKeydown} />

<Drawer
  bind:open={galleryDrawer.open}
  title={activeBarber ? ui.barbers.galleryDrawerTitle(activeBarber.name) : ui.barbers.galleryLabel}
  closeAria={closeAria ?? ui.barbers.galleryCloseAria}
  maxWidthClass="max-w-2xl"
>
  {#if activeBarber && currentPhoto}
    <div class="space-y-4" data-testid="barber-gallery-drawer">
      {#if nonEmptyBarbers.length > 1}
        <div class="grid grid-cols-2 gap-2">
          {#each nonEmptyBarbers as barber (barber.slug)}
            {@const isCurrent = activeBarber.slug === barber.slug}
            <button
              type="button"
              onclick={() => switchBarber(barber.slug)}
              aria-pressed={isCurrent}
              data-testid={`gallery-tab-${barber.slug}`}
              class="flex items-center gap-2.5 rounded-none border px-3.5 py-2.5 text-left transition-colors cursor-pointer {isCurrent
                ? 'border-on-surface bg-surface-subtle text-on-surface'
                : 'border-outline-variant bg-surface text-on-surface-variant hover:border-on-surface hover:text-on-surface'}"
            >
              <span class="h-2.5 w-2.5 shrink-0 {chairSquareClass(barber.chairAccent)}"></span>
              <span class="truncate font-display text-sm font-bold uppercase tracking-tight">
                {barber.name}
              </span>
            </button>
          {/each}
        </div>
      {/if}

      <!-- Main photo stage -->
      <div class="relative border border-outline-variant bg-surface-ink overflow-hidden">
        <div class="mx-auto aspect-[4/5] max-h-[52dvh] w-full flex items-center justify-center">
          <img
            src={currentPhoto.src}
            alt={currentPhoto.alt}
            class="h-full w-full object-contain"
            data-testid="gallery-active-photo"
          />
        </div>

        {#if photos.length > 1}
          <button
            type="button"
            onclick={() => stepPhoto(-1)}
            aria-label={ui.barbers.galleryPrev}
            data-testid="gallery-prev-btn"
            class="absolute left-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center border border-outline-variant bg-surface/90 font-mono-num text-sm text-on-surface backdrop-blur-sm transition-colors hover:border-on-surface hover:bg-surface cursor-pointer"
          >
            ←
          </button>
          <button
            type="button"
            onclick={() => stepPhoto(1)}
            aria-label={ui.barbers.galleryNext}
            data-testid="gallery-next-btn"
            class="absolute right-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center border border-outline-variant bg-surface/90 font-mono-num text-sm text-on-surface backdrop-blur-sm transition-colors hover:border-on-surface hover:bg-surface cursor-pointer"
          >
            →
          </button>
        {/if}

        <div
          class="flex items-center justify-between gap-3 border-t border-outline-variant bg-surface px-4 py-2.5"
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
        <div class="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
          {#each photos as photo, i (`${activeBarber.slug}-${i}-${photo.src}`)}
            {@const isSelected = i === safeIndex}
            <button
              type="button"
              onclick={() => (activeIndex = i)}
              aria-label={photo.caption || photo.alt}
              aria-current={isSelected ? 'true' : undefined}
              class="aspect-[3/4] overflow-hidden border bg-surface-subtle transition-opacity cursor-pointer {isSelected
                ? `${chairBorderClass(activeBarber.chairAccent)} border-2 opacity-100`
                : 'border-outline-variant opacity-65 hover:opacity-100'}"
            >
              <img src={photo.src} alt={photo.alt} class="h-full w-full object-cover object-top" />
            </button>
          {/each}
        </div>
      {/if}

      <button
        type="button"
        onclick={bookActiveBarber}
        class="btn-arch-primary w-full justify-between"
      >
        <span>{ui.barbers.bookWith(activeBarber.name)}</span>
        <span aria-hidden="true">↗</span>
      </button>
    </div>
  {/if}
</Drawer>
