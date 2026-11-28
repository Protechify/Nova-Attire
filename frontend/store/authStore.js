import { create } from 'zustand';
import { accountRequest } from '../services/accountApi';
import { closeCustomer, openCustomer } from '../services/customerSession';
import { usePreviewStore } from './previewStore';

// Keep session tokens in memory. Opening the app again asks the customer to log in.
export const useAuthStore = create((set, get) => ({
  token: null,
  customerId: null,
  role: null,
  mustChangePassword: false,
  locationConfirmed: false,
  login: async (email, password) => {
    const result = await accountRequest('/auth/login', { body: { email, password } });
    await openCustomer(result.customerId, result.profile);
    set({ token: result.token, customerId: result.customerId, role: result.role || 'customer', mustChangePassword: Boolean(result.mustChangePassword), locationConfirmed: false });
    return result;
  },
  confirmLocation: () => set({ locationConfirmed: true }),
  logout: async () => {
    const token = get().token;
    // Remove access immediately even if the network is unavailable.
    set({ token: null, customerId: null, role: null, mustChangePassword: false, locationConfirmed: false });
    usePreviewStore.getState().setActive(false);
    await closeCustomer();
    if (token) await accountRequest('/auth/logout', { token }).catch(() => {});
  },
}));
