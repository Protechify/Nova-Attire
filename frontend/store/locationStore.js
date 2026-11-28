import { create } from 'zustand';

export const useLocationStore = create((set) => ({
  location: null,

  setLocation: (location) =>
    set({
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address || '',
        landmark: location.landmark || '',
        distanceKm:
          typeof location.distanceKm === 'number' ? location.distanceKm : null,
        source: location.source || 'map',
      },
    }),

  clearLocation: () => set({ location: null }),
}));
