const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const babel = require('@babel/core');

function load(file, mocks = {}) {
  const code = babel.transformSync(fs.readFileSync(file, 'utf8'), { configFile: false, babelrc: false, plugins: ['@babel/plugin-transform-modules-commonjs', ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }]] }).code;
  const mod = { exports: {} };
  vm.runInNewContext(code, { module: mod, exports: mod.exports, require: (id) => Object.hasOwn(mocks, id) ? mocks[id] : require(id), console, setTimeout });
  return mod.exports;
}
const { readCustomDesign } = load('services/customDesign.js');

function screen({ cameraDenied = false, pickerError = false } = {}) {
  const state = []; let cursor = 0;
  const routes = []; const alerts = [];
  let assets = [];
  const picker = async () => { if (pickerError) throw new Error('picker unavailable'); return { canceled: false, assets: assets.map((uri) => ({ uri })) }; };
  const mocks = {
    react: { useState: (initial) => { const i = cursor++; if (!(i in state)) state[i] = initial; return [state[i], (next) => { state[i] = typeof next === 'function' ? next(state[i]) : next; }]; } },
    'expo-router': { useLocalSearchParams: () => ({ category: 'Blouse' }), useRouter: () => ({ push: (route) => routes.push(route), canGoBack: () => false, replace() {} }) },
    'expo-image-picker': { requestCameraPermissionsAsync: async () => ({ granted: !cameraDenied }), launchCameraAsync: picker, launchImageLibraryAsync: picker },
    '@expo/vector-icons': { Ionicons: 'Icon' },
    'react-native': { Alert: { alert: (...args) => alerts.push(args) }, Image: 'Image', Pressable: 'Pressable', ScrollView: 'ScrollView', StyleSheet: { create: (s) => s }, TextInput: 'TextInput', View: 'View' },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
    '../../constants/colors': { colors: {} }, '../../constants/typography': { fonts: {}, typeScale: {} },
    '../../constants/i18n': { useT: () => (key) => key },
    '../../services/customDesign': { MAX_DESIGN_PHOTOS: 5 },
    '../ui/AppText': { __esModule: true, default: 'Text' }, '../ui/AppButton': { __esModule: true, default: 'AppButton' }, '../ui/ThreadRule': { __esModule: true, default: 'Rule' },
  };
  const Component = load('components/services/CustomDesignScreen.js', mocks).default;
  const render = () => {
    cursor = 0; const nodes = [];
    const walk = (node) => { if (Array.isArray(node)) return node.forEach(walk); if (!node || typeof node !== 'object') return; nodes.push(node); walk(node.props?.children); };
    walk(Component()); return nodes;
  };
  const find = (label) => render().find((node) => node.props?.label === label || node.props?.accessibilityLabel === label);
  return { render, find, routes, alerts, setAssets: (next) => { assets = next; } };
}

test('requires a photo or description; text-only request carries quantity and fabric choice', () => {
  const s = screen();
  s.find('custom.photoNext').props.onPress();
  assert.equal(s.alerts[0][1], 'custom.requireReference');
  s.find('custom.description').props.onChangeText('  Neck from my sketch, longer sleeves  ');
  s.find('custom.increase').props.onPress();
  s.find('custom.photoNext').props.onPress();
  s.find('custom.clothNext').props.onPress();
  assert.equal(s.routes.length, 0);
  s.find('custom.haveCloth').props.onPress();
  s.find('custom.clothNext').props.onPress();
  const design = readCustomDesign(s.routes[0].params);
  assert.equal(s.routes[0].params.mode, 'existing');
  assert.equal(design.customDescription, 'Neck from my sketch, longer sleeves');
  assert.equal(design.customQuantity, 2);
  assert.equal(design.pricingStatus, 'pending-quote');
});

test('gallery caps references at five, allows removal and preserves remaining photos in booking', async () => {
  const s = screen();
  s.setAssets(['file:a', 'file:b', 'file:c', 'file:d', 'file:e', 'file:f']);
  await s.find('custom.gallery').props.onPress();
  assert.equal(s.render().filter((node) => node.type === 'Image').length, 5);
  s.find('custom.remove 2').props.onPress();
  assert.equal(s.render().filter((node) => node.type === 'Image').length, 4);
  s.find('custom.photoNext').props.onPress();
  s.find('custom.needCloth').props.onPress();
  s.find('custom.clothNext').props.onPress();
  const design = readCustomDesign(s.routes[0].params);
  assert.equal(s.routes[0].params.mode, 'catalog');
  assert.equal(design.customPhotos.join(','), 'file:a,file:c,file:d,file:e');
});

test('denied camera and picker failures remain on design form', async () => {
  for (const options of [{ cameraDenied: true }, { pickerError: true }]) {
    const s = screen(options);
    await s.find('custom.camera').props.onPress();
    assert.equal(s.alerts.length, 1);
    assert.ok(s.find('custom.description'));
    assert.equal(s.routes.length, 0);
  }
});

test('legacy and malformed route parameters are safe and quantities are bounded', () => {
  const old = readCustomDesign({ customPhotos: '{broken', customPhoto: ['file:old'], customQuantity: 'NaN' });
  assert.equal(old.customPhotos.join(','), 'file:old');
  assert.equal(old.customQuantity, 1);
  assert.equal(readCustomDesign({ customQuantity: '-10' }).customQuantity, 1);
  assert.equal(readCustomDesign({ customQuantity: '1000' }).customQuantity, 99);
  assert.equal(readCustomDesign({}).customDesign, false);
});

test('photo references, description and quantity survive booking persistence', async () => {
  const data = new Map();
  const storage = { getItem: async (key) => data.get(key) || null, setItem: async (key, value) => data.set(key, value), removeItem: async (key) => data.delete(key) };
  const mocks = { '@react-native-async-storage/async-storage': { __esModule: true, default: storage } };
  const store = load('store/bookingStore.js', mocks).useBookingStore;
  await store.persist.rehydrate();
  store.getState().addBooking({ id: 'custom-1', ...readCustomDesign({ customPhotos: '["file:a","file:b"]', customDescription: 'Sleeves from photo 2', customQuantity: '3' }) });
  await new Promise((resolve) => setTimeout(resolve, 0));
  const restored = load('store/bookingStore.js', mocks).useBookingStore;
  await restored.persist.rehydrate();
  const booking = restored.getState().bookings[0];
  assert.equal(booking.customPhotos.join(','), 'file:a,file:b');
  assert.equal(booking.customDescription, 'Sleeves from photo 2');
  assert.equal(booking.customQuantity, 3);
});

test('new Tamil and English custom design translations match', () => {
  const dict = load('constants/i18n/custom.js').default;
  assert.deepEqual(Object.keys(dict.en).sort(), Object.keys(dict.ta).sort());
});
