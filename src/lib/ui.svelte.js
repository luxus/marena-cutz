// Shared Svelte 5 runes state across client islands.
export const userTheme = $state({
  theme: 'studio',
  mode: 'dark',
});

/** @type {{ open: boolean; barberSlug: string | null; serviceId: string | null; serviceName: string | null; date: string | null }} */
export const bookingDrawer = $state({
  open: false,
  barberSlug: null,
  serviceId: null,
  serviceName: null,
  date: null,
});

/** @param {{ barberSlug?: string | null; serviceId?: string | null; serviceName?: string | null; date?: string | null }} [opts] */
export function openBookingDrawer(opts = {}) {
  parkingDrawer.open = false;
  galleryDrawer.open = false;
  bookingDrawer.barberSlug = opts.barberSlug ?? null;
  bookingDrawer.serviceId = opts.serviceId ?? null;
  bookingDrawer.serviceName = opts.serviceName ?? null;
  bookingDrawer.date = opts.date ?? null;
  bookingDrawer.open = true;
}

export const parkingDrawer = $state({ open: false });

export function openParkingDrawer() {
  bookingDrawer.open = false;
  galleryDrawer.open = false;
  parkingDrawer.open = true;
}

/** @type {{ open: boolean; barberSlug: string | null; initialIndex: number }} */
export const galleryDrawer = $state({
  open: false,
  barberSlug: null,
  initialIndex: 0,
});

/**
 * @param {string} barberSlug
 * @param {number} [initialIndex]
 */
export function openGalleryDrawer(barberSlug, initialIndex = 0) {
  bookingDrawer.open = false;
  parkingDrawer.open = false;
  galleryDrawer.barberSlug = barberSlug;
  galleryDrawer.initialIndex = Math.max(0, initialIndex);
  galleryDrawer.open = true;
}
