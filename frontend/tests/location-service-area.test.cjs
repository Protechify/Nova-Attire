const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const babel = require('@babel/core');

function load(file, mocks = {}) {
  const code = babel.transformSync(fs.readFileSync(file, 'utf8'), { configFile: false, babelrc: false, plugins: ['@babel/plugin-transform-modules-commonjs', ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }]] }).code;
  const mod = { exports: {} };
  vm.runInNewContext(code, { module: mod, exports: mod.exports, require: (id) => Object.hasOwn(mocks, id) ? mocks[id] : require(id), console, AbortController, setTimeout, clearTimeout });
  return mod.exports;
}
const area = load('services/locationValidation.js');
const north = (km) => ({ latitude: area.SERVICE_CENTER.latitude + km / 6371 * 180 / Math.PI, longitude: area.SERVICE_CENTER.longitude });

test('service area uses Patteswaram and includes 20 km but excludes points just beyond it', () => {
  assert.equal(area.SERVICE_CENTER_NAME, 'Patteswaram');
  assert.equal(area.SERVICE_CENTER.latitude, 10.92503);
  assert.equal(area.SERVICE_CENTER.longitude, 79.34468);
  assert.equal(area.validateServiceArea(area.SERVICE_CENTER).distanceKm, 0);
  assert.equal(area.validateServiceArea(north(19.99)).isValid, true);
  assert.equal(area.validateServiceArea(north(20)).isValid, true);
  const outside = area.validateServiceArea(north(20.001));
  assert.equal(outside.distanceKm, 20); // Display rounding must never expand coverage.
  assert.equal(outside.isValid, false);
  assert.equal(area.validateServiceArea(north(25)).isValid, false);
});

test('address keywords and invalid coordinates cannot bypass the radius check', () => {
  for (const value of [{ address: 'Patteswaram' }, { address: 'Kumbakonam' }, { latitude: Infinity, longitude: 79 }, { latitude: NaN, longitude: 79 }, { latitude: 91, longitude: 79 }, { latitude: 10, longitude: 181 }, { latitude: '10.92503', longitude: '79.34468' }, {}]) {
    const result = area.validateServiceArea(value);
    assert.equal(result.isValid, false);
    assert.equal(result.distanceKm, null);
  }
});

test('Tamil and English location copy have matching keys and use the updated service area', () => {
  const dict = load('constants/i18n/location.js').default;
  assert.deepEqual(Object.keys(dict.en).sort(), Object.keys(dict.ta).sort());
  assert.ok(dict.en['location.serviceArea'].includes('Patteswaram'));
  assert.ok(dict.ta['location.serviceArea'].includes('பட்டீஸ்வரம்'));
});

function picker({ permission = 'denied', coordinates = area.SERVICE_CENTER, stored = null } = {}) {
  let cursor = 0; const state = []; const routes = []; const alerts = []; const auth = { locationConfirmed: false, confirmLocation: () => { auth.locationConfirmed = true; } };
  const location = { location: stored, setLocation: (value) => { location.location = value; } };
  const mocks = {
    react: { useState: (initial) => { const i = cursor++; if (!(i in state)) state[i] = typeof initial === 'function' ? initial() : initial; return [state[i], (next) => { state[i] = typeof next === 'function' ? next(state[i]) : next; }]; }, useEffect() {} },
    'expo-router': { useRouter: () => ({ replace: (route) => routes.push(route), canGoBack: () => false, back() {} }) },
    'expo-location': { requestForegroundPermissionsAsync: async () => ({ status: permission }), getCurrentPositionAsync: async () => ({ coords: coordinates }), Accuracy: { Balanced: 3 } },
    '@expo/vector-icons': { Ionicons: 'Icon' }, 'react-native': { Alert: { alert: (...args) => alerts.push(args) }, View: 'View', TextInput: 'TextInput', Pressable: 'Pressable', ScrollView: 'ScrollView', KeyboardAvoidingView: 'KeyboardAvoidingView', Platform: { OS: 'android' }, StyleSheet: { create: (s) => s } },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' }, '../ui/AppText': { __esModule: true, default: 'Text' }, '../ui/ThreadRule': { __esModule: true, default: 'Rule' },
    './LeafletMapPicker': { __esModule: true, default: 'Map' }, '../../constants/colors': { colors: {} }, '../../constants/typography': { fonts: {} }, '../../constants/i18n': { useT: () => (key) => key },
    '../../services/addressSearch': { searchAddresses: async () => [] }, '../../services/locationValidation': area,
    '../../store/authStore': { useAuthStore: (selector) => selector(auth) }, '../../store/customerStore': { useCustomerStore: (selector) => selector({ profile: null }) }, '../../store/locationStore': { useLocationStore: (selector) => selector(location) },
  };
  const Component = load('components/location/LocationPickerScreen.js', mocks).default;
  const render = () => { cursor = 0; const nodes = []; const walk = (node) => { if (Array.isArray(node)) return node.forEach(walk); if (!node || typeof node !== 'object') return; nodes.push(node); walk(node.props?.children); }; walk(Component()); return nodes; };
  return { auth, location, routes, alerts, render, find: (label) => render().find((node) => node.props?.accessibilityLabel === label), map: () => render().find((node) => node.type === 'Map') };
}

test('map default is not a customer selection; chosen pin and address are both required', () => {
  const ui = picker();
  assert.equal(ui.map().props.selectedLocation.latitude, area.SERVICE_CENTER.latitude);
  assert.equal(ui.find('location.confirmSelected').props.disabled, true);
  ui.find('location.addressLabel').props.onChangeText('12 Main Street, Patteswaram');
  assert.equal(ui.find('location.confirmSelected').props.disabled, true);
  ui.map().props.onLocationChange(north(21));
  assert.equal(ui.find('location.confirmSelected').props.disabled, true);
  ui.find('location.confirmSelected').props.onPress();
  assert.equal(ui.auth.locationConfirmed, false);
  ui.map().props.onLocationChange(area.SERVICE_CENTER);
  assert.equal(ui.find('location.confirmSelected').props.disabled, false);
  ui.find('location.confirmSelected').props.onPress();
  assert.equal(ui.auth.locationConfirmed, true);
  assert.equal(ui.location.location.address, '12 Main Street, Patteswaram');
  assert.equal(ui.location.location.distanceKm, 0);
  assert.equal(ui.routes[0], '/'); // Stable entry route opens Home after guard commits.
});

test('denied GPS permission still permits manual selection; out-of-range GPS cannot confirm', async () => {
  const denied = picker();
  await denied.find('location.useCurrent').props.onPress();
  assert.equal(denied.alerts[0][1], 'location.alertPermissionBody');
  denied.map().props.onLocationChange(area.SERVICE_CENTER);
  denied.find('location.addressLabel').props.onChangeText('Manual address');
  assert.equal(denied.find('location.confirmSelected').props.disabled, false);
  const outside = picker({ permission: 'granted', coordinates: north(25) });
  outside.find('location.addressLabel').props.onChangeText('Address outside service area');
  await outside.find('location.useCurrent').props.onPress();
  assert.equal(outside.find('location.confirmSelected').props.disabled, true);
  assert.equal(outside.auth.locationConfirmed, false);
});

test('Leaflet circle stays centred on Patteswaram and only user interaction selects a pin', () => {
  const { createMapHtml } = load('components/location/LeafletMapPicker.js', {
    react: {}, 'react-native': { StyleSheet: { create: (s) => s } }, 'react-native-webview': {},
    '../../assets/leaflet/leafletCode': { LEAFLET_CSS: '', LEAFLET_JS: '' }, '../../services/locationValidation': area,
  });
  const html = createMapHtml(north(8).latitude, north(8).longitude);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const handlers = {}; const messages = []; let circle; let current;
  const map = { setView: (point) => { current = { lat: point[0], lng: point[1] }; handlers.moveend?.(); return map; }, on: (name, fn) => { handlers[name] = fn; }, getCenter: () => current, getZoom: () => 12 };
  const marker = { addTo: () => marker, bindTooltip: () => marker };
  const window = { ReactNativeWebView: { postMessage: (value) => messages.push(JSON.parse(value)) }, addEventListener: (name, fn) => { window[name] = fn; } };
  vm.runInNewContext(scripts.at(-1)[1], { window, document: { addEventListener() {} }, L: { map: () => map, tileLayer: () => marker, circle: (point, options) => { circle = { point, options }; return marker; }, circleMarker: () => marker } });
  assert.equal(circle.point[0], area.SERVICE_CENTER.latitude);
  assert.equal(circle.point[1], area.SERVICE_CENTER.longitude);
  assert.equal(circle.options.radius, 20000);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].type, 'mapReady');
  window.message({ data: JSON.stringify({ type: 'setLocation', ...north(4) }) });
  assert.equal(messages.length, 1); // Programmatic updates must not confirm the default pin.
  handlers.click({ latlng: { lat: area.SERVICE_CENTER.latitude, lng: area.SERVICE_CENTER.longitude } });
  assert.equal(messages.at(-1).type, 'locationSelected');
  handlers.dragstart(); map.setView([north(5).latitude, north(5).longitude]);
  assert.equal(messages.at(-1).latitude, north(5).latitude);
});
