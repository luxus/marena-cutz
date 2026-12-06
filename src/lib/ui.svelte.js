// Shared Svelte 5 runes state across client islands.
export const userTheme = $state({
  theme: 'studio',
  mode: 'dark',
});

/** @type {{ open: boolean; barberSlug: string | null; date: string | null }} */
export const bookingDrawer = $state({ open: false, barberSlug: null, date: null });

/** @param {{ barberSlug?: string | null; date?: string | null }} [opts] */
export function openBookingDrawer(opts = {}) {
  bookingDrawer.barberSlug = opts.barberSlug ?? null;
  bookingDrawer.date = opts.date ?? null;
  bookingDrawer.open = true;
}

export const parkingDrawer = $state({ open: false });
