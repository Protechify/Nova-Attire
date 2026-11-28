import { create } from 'zustand';

// Never persisted or accepted as an API token. Production builds cannot activate it.
export const usePreviewStore = create((set) => ({
  active: false,
  setActive: (active) => set({ active: Boolean(__DEV__ && active) }),
}));
