const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const babel = require('@babel/core');

function load(file, mocks = {}, globals = {}) {
  const code = babel.transformSync(fs.readFileSync(file, 'utf8'), { configFile: false, babelrc: false, plugins: ['@babel/plugin-transform-modules-commonjs'] }).code;
  const mod = { exports: {} };
  vm.runInNewContext(code, { module: mod, exports: mod.exports, require: (id) => Object.hasOwn(mocks, id) ? mocks[id] : require(id), console, Date, setTimeout, clearTimeout, __DEV__: true, ...globals });
  return mod.exports;
}

test('local Login starts empty, retains user-entered records and leaves real customer records intact', async () => {
  const data = new Map();
  const storage = { getItem: async (key) => data.get(key) || null, setItem: async (key, value) => data.set(key, value), removeItem: async (key) => data.delete(key) };
  const storageMock = { '@react-native-async-storage/async-storage': { __esModule: true, default: storage } };
  const customer = load('store/customerStore.js', storageMock).useCustomerStore;
  const orders = load('store/orderStore.js', storageMock).useOrderStore;
  const bookings = load('store/bookingStore.js', storageMock).useBookingStore;
  const cart = load('store/cartStore.js').useCartStore;
  const location = load('store/locationStore.js').useLocationStore;
  const preview = load('store/previewStore.js').usePreviewStore;
  await Promise.all([customer, orders, bookings].map((store) => store.persist.rehydrate()));
  const stores = { '../store/customerStore': { useCustomerStore: customer }, '../store/orderStore': { useOrderStore: orders }, '../store/bookingStore': { useBookingStore: bookings }, '../store/cartStore': { useCartStore: cart }, '../store/locationStore': { useLocationStore: location } };
  const session = load('services/customerSession.js', { ...storageMock, ...stores });
  const realProfile = { name: 'Real Customer' };
  await session.openCustomer('REAL-CUSTOMER', realProfile);
  customer.getState().saveMeasurement('shirt', { unit: 'in', values: { chest: '42' } });
  orders.getState().addOrder({ id: 'real-order' });
  await session.closeCustomer();
  const before = data.get('nova-account-REAL-CUSTOMER');
  let networkCalls = 0;
  const auth = load('store/authStore.js', {
    '../services/accountApi': { accountRequest: async () => { networkCalls++; throw new Error('No backend in preview'); } },
    '../services/customerSession': session, './previewStore': { usePreviewStore: preview },
  }).useAuthStore;
  const { startUiPreview } = load('services/uiPreview.js', {
    ...stores, '../store/authStore': { useAuthStore: auth }, '../store/previewStore': { usePreviewStore: preview },
    './customerSession': session, './locationValidation': { SERVICE_CENTER: { latitude: 10.9602, longitude: 79.3845 } },
    '../data/shopData': { shopProducts: [{ id: 'sample-shirt', name: 'Shirt', price: 'Rs. 899' }] },
  });
  await startUiPreview();
  assert.equal(preview.getState().active, true);
  assert.equal(auth.getState().token, null);
  assert.equal(auth.getState().locationConfirmed, false);
  assert.equal(orders.getState().orders.length, 0);
  assert.equal(bookings.getState().bookings.length, 0);
  assert.equal(cart.getState().items.length, 0);
  assert.equal(location.getState().location, null);
  assert.equal(customer.getState().profile, null);
  assert.equal(Object.keys(customer.getState().measurements).length, 0);
  customer.getState().saveProfile({ name: 'Entered by user' });
  customer.getState().setMeasurementPreference('shirt', 'pickup');
  location.getState().setLocation({ latitude: 10.92503, longitude: 79.34468, address: 'User-entered address, Patteswaram', distanceKm: 0, source: 'map' });
  orders.getState().addOrder({ id: 'user-created-order' });
  await auth.getState().logout();
  assert.equal(preview.getState().active, false);
  assert.equal(networkCalls, 0);
  assert.equal(data.get('nova-account-REAL-CUSTOMER'), before);
  await startUiPreview();
  assert.equal(customer.getState().profile.name, 'Entered by user');
  assert.equal(customer.getState().measurementPreferences.shirt, 'pickup');
  assert.equal(location.getState().location.address, 'User-entered address, Patteswaram');
  assert.equal(auth.getState().locationConfirmed, false);
  assert.equal(orders.getState().orders[0].id, 'user-created-order');
  await auth.getState().logout();
  await session.openCustomer('REAL-CUSTOMER', realProfile);
  assert.equal(orders.getState().orders[0].id, 'real-order');
  assert.equal(customer.getState().measurements.shirt.values.chest, '42');
});

test('preview profile edits are local and unsupported account actions never reach the backend', async () => {
  let profile = { name: 'Sample' }; let calls = 0;
  const api = load('services/accountApi.js', {
    'expo-constants': { __esModule: true, default: {} }, 'react-native': { Platform: { OS: 'android' } },
    '../store/previewStore': { usePreviewStore: { getState: () => ({ active: true }) } },
    '../store/customerStore': { useCustomerStore: { getState: () => ({ profile, saveProfile: (value) => { profile = value; } }) } },
  }, { fetch: async () => { calls++; }, process: { env: {} } });
  const response = await api.accountRequest('/me', { method: 'PUT', body: { profile: { name: 'Edited sample' } } });
  assert.equal(response.profile.name, 'Edited sample');
  await assert.rejects(api.accountRequest('/auth/register', { body: {} }), { code: 'PREVIEW_ONLY' });
  assert.equal(calls, 0);
});

test('production cannot activate preview or bypass the real account API', async () => {
  const preview = load('store/previewStore.js', {}, { __DEV__: false }).usePreviewStore;
  preview.getState().setActive(true);
  assert.equal(preview.getState().active, false);
  let calls = 0;
  const api = load('services/accountApi.js', {
    'expo-constants': { __esModule: true, default: {} }, 'react-native': { Platform: { OS: 'android' } },
    '../store/previewStore': { usePreviewStore: { getState: () => ({ active: true }) } },
    '../store/customerStore': { useCustomerStore: { getState: () => ({ profile: { name: 'Sample' } }) } },
  }, { __DEV__: false, process: { env: { EXPO_PUBLIC_API_URL: 'https://api.example.test' } }, AbortController,
    fetch: async () => { calls++; return { ok: false, json: async () => ({ error: 'UNAUTHORIZED' }) }; } });
  await assert.rejects(api.accountRequest('/me', { method: 'GET' }), { code: 'UNAUTHORIZED' });
  assert.equal(calls, 1);
});
