import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCustomerStore } from '../store/customerStore';
import { useOrderStore } from '../store/orderStore';
import { useBookingStore } from '../store/bookingStore';
import { useCartStore } from '../store/cartStore';
import { useLocationStore } from '../store/locationStore';

let activeCustomer = null;
function snapshot() {
  const customer = useCustomerStore.getState();
  return { profile: customer.profile, measurements: customer.measurements, measurementPreferences: customer.measurementPreferences, location: useLocationStore.getState().location, orders: useOrderStore.getState().orders, bookings: useBookingStore.getState().bookings };
}
let pendingWrite = Promise.resolve();
function persistCustomer() {
  if (!activeCustomer) return;
  const key = `nova-account-${activeCustomer}`;
  const data = JSON.stringify(snapshot());
  pendingWrite = pendingWrite.catch(() => {}).then(() => AsyncStorage.setItem(key, data));
}
[useCustomerStore, useOrderStore, useBookingStore, useLocationStore].forEach((store) => store.subscribe(persistCustomer));

export async function openCustomer(customerId, profile) {
  await pendingWrite;
  const raw = await AsyncStorage.getItem(`nova-account-${customerId}`);
  let saved = {};
  try { saved = raw ? JSON.parse(raw) : {}; } catch { /* Start with empty records if the local cache is damaged. */ }
  activeCustomer = null;
  useCustomerStore.setState({ profile: profile || saved.profile || null, measurements: saved.measurements || {}, measurementPreferences: saved.measurementPreferences || {} });
  useOrderStore.setState({ orders: saved.orders || [] });
  useBookingStore.setState({ bookings: saved.bookings || [], cancelledSampleIds: [] });
  useCartStore.getState().clearCart();
  useLocationStore.setState({ location: saved.location || null });
  activeCustomer = customerId;
  persistCustomer();
}

export async function closeCustomer() {
  persistCustomer();
  await pendingWrite;
  activeCustomer = null;
  useCustomerStore.setState({ profile: null, measurements: {}, measurementPreferences: {} });
  useOrderStore.setState({ orders: [] });
  useBookingStore.setState({ bookings: [], cancelledSampleIds: [] });
  useCartStore.getState().clearCart();
  useLocationStore.getState().clearLocation();
}
