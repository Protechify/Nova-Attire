const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const babel = require('@babel/core');

function load(file, mocks = {}, globals = {}) {
  const code = babel.transformSync(fs.readFileSync(file, 'utf8'), { configFile: false, babelrc: false, plugins: ['@babel/plugin-transform-modules-commonjs', ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }]] }).code;
  const mod = { exports: {} };
  vm.runInNewContext(code, { module: mod, exports: mod.exports, require: (id) => Object.hasOwn(mocks, id) ? mocks[id] : require(id), __DEV__: true, process: { env: {} }, ...globals });
  return mod.exports;
}
const { sessionDestination } = load('services/sessionDestination.js');

function root(auth, active, development = true, uiReview) {
  const Stack = () => null; Stack.Screen = 'Route'; Stack.Protected = 'Guard';
  const persisted = { persist: { hasHydrated: () => true } };
  const component = load('app/_layout.js', {
    '@expo-google-fonts/marcellus': { useFonts: () => [true, null] }, '@expo-google-fonts/mukta-malar': {}, '@expo-google-fonts/outfit': {},
    'expo-router': { Stack }, react: { useState: (value) => [typeof value === 'function' ? value() : value, () => {}], useEffect() {} },
    'expo-status-bar': { StatusBar: 'StatusBar' }, 'react-native': { View: 'View' }, 'react-native-safe-area-context': { SafeAreaProvider: 'SafeAreaProvider' },
    '../constants/colors': { colors: {} }, '../store/authStore': { useAuthStore: (selector) => selector(auth) },
    '../store/previewStore': { usePreviewStore: (selector) => selector({ active }) },
    '../store/customerStore': { useCustomerStore: persisted }, '../store/orderStore': { useOrderStore: persisted },
    '../store/bookingStore': { useBookingStore: persisted }, '../store/languageStore': { useLanguageStore: persisted },
  }, { __DEV__: development, process: { env: uiReview === undefined ? {} : { EXPO_PUBLIC_UI_REVIEW: uiReview } } });
  const names = [];
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== 'object') return;
    if (node.type === 'Guard' && !node.props.guard) return;
    if (node.type === 'Route') names.push(node.props.name);
    walk(node.props?.children);
  };
  walk(component.default());
  return { names, settings: component.unstable_settings };
}

function index(auth, active, development = true) {
  return load('app/index.js', {
    'expo-router': { Redirect: 'Redirect' }, '../components/start/SplashScreen': { __esModule: true, default: 'SplashScreen' },
    '../store/authStore': { useAuthStore: (selector) => selector(auth) }, '../store/previewStore': { usePreviewStore: (selector) => selector({ active }) },
    '../services/sessionDestination': { sessionDestination },
  }, { __DEV__: development }).default();
}

test('local Login opens the location gate, then Home only after confirmation', () => {
  const auth = { token: null, locationConfirmed: false, mustChangePassword: false };
  const before = root(auth, false);
  assert.ok(before.names.includes('index'));
  assert.ok(before.names.includes('login'));
  assert.equal(before.names.includes('(main)'), false);
  assert.ok(before.names.includes('location/pick'));
  assert.equal(index(auth, false).type, 'SplashScreen');
  const unconfirmed = root(auth, true);
  assert.equal(unconfirmed.names.includes('(main)'), false);
  assert.equal(index(auth, true).props.href, '/location/pick');
  const after = root({ ...auth, locationConfirmed: true }, true);
  assert.ok(after.names.includes('(main)'));
  assert.equal(after.names.includes('login'), false);
  assert.equal(after.settings.initialRouteName, 'index');
  const redirect = index({ ...auth, locationConfirmed: true }, true);
  assert.equal(redirect.type, 'Redirect');
  assert.equal(redirect.props.href, '/(main)/home');
});

test('production keeps app routes gated and directs authenticated users through their required steps', () => {
  const signedOut = { token: null, locationConfirmed: false, mustChangePassword: false };
  assert.equal(root(signedOut, true, false, 'true').names.includes('(main)'), false);
  assert.equal(index(signedOut, true, false).type, 'SplashScreen');
  const signedIn = { ...signedOut, token: 'real-session' };
  assert.equal(root(signedIn, false, false).names.includes('(main)'), false);
  assert.equal(index(signedIn, false, false).props.href, '/location/pick');
  const confirmed = { ...signedIn, locationConfirmed: true };
  assert.ok(root(confirmed, false, false).names.includes('(main)'));
  assert.equal(index(confirmed, false, false).props.href, '/(main)/home');
  const temporaryPassword = { ...confirmed, mustChangePassword: true };
  assert.equal(root(temporaryPassword, false, false).names.includes('(main)'), false);
  assert.equal(index(temporaryPassword, false, false).props.href, '/change-password');
});

test('Home is the explicit initial tab and the installed TabRouter handles its route-name update', () => {
  const Tabs = () => null; Tabs.Screen = 'Tab';
  const layout = load('app/(main)/_layout.js', {
    'expo-router': { Tabs }, '@expo/vector-icons': { Ionicons: 'Icon' },
    'react-native': { View: 'View', StyleSheet: { create: (s) => s } },
    '../../components/ui/AppText': { __esModule: true, default: 'Text' }, '../../constants/colors': { colors: {} },
    '../../constants/i18n': { useT: () => (key) => key }, '../../constants/typography': { fonts: {} },
  });
  assert.equal(layout.unstable_settings.initialRouteName, 'home');
  const tree = layout.default();
  assert.equal(tree.props.initialRouteName, 'home');
  const routeNames = tree.props.children.map((child) => child.props.name);
  const { TabRouter } = require('expo-router/build/react-navigation/routers/TabRouter.js');
  const router = TabRouter({ initialRouteName: 'home' });
  const initial = { type: 'tab', key: 'mounted-tabs', index: 0, routeNames, routes: [{ name: 'home', key: 'home-route' }], history: [{ type: 'route', key: 'home-route' }], preloadedRouteKeys: [] };
  const result = router.getStateForAction(initial, { type: 'ROUTE_NAMES_CHANGED', payload: { routeNames }, target: initial.key }, { routeNames, routeParamList: {}, routeGetIdList: {} });
  assert.ok(result.state);
  assert.equal(result.state.routes[result.state.index].name, 'home');
});
