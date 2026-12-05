// Shared Svelte 5 runes state across client islands.
export const userTheme = $state({
  theme: 'studio',
  mode: 'light',
});

export const bookingDrawer = $state({ open: false });
export const parkingDrawer = $state({ open: false });
export const activeBarberFilter = $state({ current: 'all' });
