const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const babel = require('@babel/core');

// Exercise the screen's actual field callbacks and submit handlers without a native runtime.
function screen(mode, { loginError, loginResult, uiReview = false, development = true } = {}) {
  const state = []; let cursor = 0; const calls = []; const routes = [];
  const previewCalls = [];
  const useState = (initial) => { const i = cursor++; if (!(i in state)) state[i] = initial; return [state[i], (next) => { state[i] = typeof next === 'function' ? next(state[i]) : next; }]; };
  const mocks = {
    react: { useState, useRef: (initial) => { const i = cursor++; return state[i] ||= { current: initial }; } },
    'expo-router': { useLocalSearchParams: () => ({}), useRouter: () => ({ replace: (route) => routes.push(route), push: (route) => routes.push(route) }) },
    '@expo/vector-icons': { Ionicons: 'Icon' },
    'react-native': { Image: 'Image', KeyboardAvoidingView: 'KeyboardAvoidingView', Platform: { OS: 'android' }, Pressable: 'Pressable', ScrollView: 'ScrollView', View: 'View', StyleSheet: { create: (value) => value } },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
    '../../constants/colors': { colors: {} }, '../../constants/i18n': { useT: () => (key) => key },
    '../../services/accountApi': { accountRequest: async (path, options) => { calls.push({ path, ...options }); return { customerId: 'NA-1234567890' }; } },
    '../../services/uiPreview': { startUiPreview: async () => { previewCalls.push(true); } },
    '../../store/authStore': { useAuthStore: (selector) => selector({ login: async (email, password) => { calls.push({ email, password }); if (loginError) throw { code: 'INVALID_CREDENTIALS' }; return loginResult; } }) },
    '../ui/AppButton': { __esModule: true, default: 'AppButton' },
    '../preview/PreviewEntry': { __esModule: true, default: 'PreviewEntry' },
    '../workflow/WorkflowUI': { Copy: 'Copy', Field: 'Field', ui: { card: {} } },
    '../../assets/images/nova-attire-monogram.png': 1,
  };
  const result = babel.transformSync(fs.readFileSync('components/auth/AccountScreen.js', 'utf8'), { configFile: false, babelrc: false, plugins: ['@babel/plugin-transform-modules-commonjs', ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }]] }).code;
  const mod = { exports: {} };
  vm.runInNewContext(result, { module: mod, exports: mod.exports, require: (id) => Object.hasOwn(mocks, id) ? mocks[id] : require(id), console, __DEV__: development, process: { env: uiReview === null ? {} : { EXPO_PUBLIC_UI_REVIEW: String(uiReview) } } });
  const render = () => { cursor = 0; const tree = mod.exports.default({ mode }); const nodes = [];
    const walk = (value) => { if (Array.isArray(value)) return value.forEach(walk); if (!value || typeof value !== 'object') return; nodes.push(value); walk(value.props?.children); }; walk(tree); return nodes; };
  const field = (label) => render().find((node) => node.props?.label === label && node.type !== 'AppButton');
  const submit = () => render().find((node) => node.type === 'AppButton' && node.props.label === `account.${mode === 'register' ? 'register' : 'login'}`).props.onPress();
  return { render, field, submit, calls, routes, previewCalls };
}

test('real login validates credentials and leaves navigation to the session entry', async () => {
  const ui = screen('login');
  assert.ok(ui.field('profile.email *')); assert.ok(ui.field('account.password *'));
  assert.ok(!ui.render().some((node) => node.type === 'Pressable' && node.props.accessibilityLabel === 'common.back'));
  await ui.submit(); assert.equal(ui.calls.length, 0);
  ui.field('profile.email *').props.onChangeText('Customer@Example.test');
  ui.field('account.password *').props.onChangeText('Customer-pass-123');
  await ui.submit();
  assert.equal(ui.calls[0].email, 'customer@example.test'); assert.equal(ui.calls[0].password, 'Customer-pass-123');
  assert.equal(ui.routes.length, 0); // Entry route handles the committed session.
});

test('incorrect password stays on login', async () => {
  const ui = screen('login', { loginError: true });
  ui.field('profile.email *').props.onChangeText('customer@example.test');
  ui.field('account.password *').props.onChangeText('wrong-password'); await ui.submit();
  assert.equal(ui.routes.length, 0);
  assert.ok(ui.render().some((node) => node.props?.accessibilityRole === 'alert'));
});

test('local UI review opens Home from Login with empty or invalid credentials', async () => {
  for (const filled of [false, true]) {
    const ui = screen('login', { uiReview: true });
    if (filled) { ui.field('profile.email').props.onChangeText('not-an-email'); ui.field('account.password').props.onChangeText('123'); }
    await ui.submit();
    assert.equal(ui.routes.length, 0); // No navigation into unmounted tabs from Login.
    assert.equal(ui.previewCalls.length, 1);
    assert.equal(ui.calls.length, 0);
  }
});

test('direct Expo start without an environment file permits blank Login and shows no required markers', async () => {
  const ui = screen('login', { uiReview: null });
  assert.ok(ui.field('profile.email'));
  assert.ok(ui.field('account.password'));
  assert.equal(ui.field('profile.email *'), undefined);
  await ui.submit();
  assert.equal(ui.routes.length, 0); // No navigation into unmounted tabs from Login.
  assert.equal(ui.previewCalls.length, 1);
  assert.equal(ui.calls.length, 0);
  assert.equal(ui.render().some((node) => node.props?.accessibilityRole === 'alert'), false);
});

test('production ignores the UI-review flag and still requires login credentials', async () => {
  const ui = screen('login', { uiReview: true, development: false });
  await ui.submit();
  assert.equal(ui.routes.length, 0);
  assert.equal(ui.previewCalls.length, 0);
  ui.field('profile.email *').props.onChangeText('customer@example.test');
  ui.field('account.password *').props.onChangeText('Customer-pass-123');
  await ui.submit();
  assert.equal(ui.calls.length, 1);
  assert.equal(ui.routes.length, 0); // Entry route handles the committed session.
});

test('temporary admin login leaves routing to the committed session entry', async () => {
  const ui = screen('login', { loginResult: { mustChangePassword: true } });
  ui.field('profile.email *').props.onChangeText('owner@example.test');
  ui.field('account.password *').props.onChangeText('Temporary-password-123');
  await ui.submit();
  assert.equal(ui.routes.length, 0); // Entry route selects the password-change gate.
});

test('registration immediately shows every customer field and both password fields', async () => {
  const ui = screen('register');
  const values = { 'profile.fullName *': 'Test Customer', 'profile.contact *': '9876543210', 'profile.email *': 'customer@example.test', 'flow.address *': '12 Main Street', 'account.area *': 'Town centre', 'account.city *': 'Kumbakonam', 'flow.pincode *': '612001', 'flow.landmark': '' };
  for (const label of Object.keys(values)) assert.ok(ui.field(label), label);
  assert.ok(ui.field('account.password *')); assert.ok(ui.field('account.confirmPassword *'));
  await ui.submit(); assert.equal(ui.calls.length, 0);
  for (const [label, value] of Object.entries(values)) ui.field(label).props.onChangeText(value);
  ui.field('account.password *').props.onChangeText('Customer-pass-123');
  ui.field('account.confirmPassword *').props.onChangeText('Customer-pass-123');
  await ui.submit(); assert.equal(ui.calls[0].path, '/auth/register'); assert.equal(ui.calls[0].body.profile.city, 'Kumbakonam');
  const login = ui.render().find((node) => node.type === 'AppButton' && node.props.label === 'account.login');
  login.props.onPress(); assert.equal(ui.routes[0].params.email, 'customer@example.test');
});

test('email login leaves the location gate closed until pickup location is confirmed', async () => {
  const requests = [];
  const mocks = {
    '../services/accountApi': { accountRequest: async (path, options) => { requests.push({ path, ...options }); return { token: 'test-session', customerId: 'NA-1234567890', profile: { email: 'customer@example.test' } }; } },
    '../services/customerSession': { openCustomer: async () => {}, closeCustomer: async () => {} },
    './previewStore': { usePreviewStore: { getState: () => ({ setActive() {} }) } },
  };
  const code = babel.transformSync(fs.readFileSync('store/authStore.js', 'utf8'), { configFile: false, babelrc: false, plugins: ['@babel/plugin-transform-modules-commonjs'] }).code;
  const mod = { exports: {} };
  vm.runInNewContext(code, { module: mod, exports: mod.exports, require: (id) => Object.hasOwn(mocks, id) ? mocks[id] : require(id) });
  const auth = mod.exports.useAuthStore;
  await auth.getState().login('customer@example.test', 'Customer-pass-123');
  assert.equal(requests[0].body.email, 'customer@example.test');
  assert.equal(auth.getState().locationConfirmed, false);
  auth.getState().confirmLocation(); assert.equal(auth.getState().locationConfirmed, true);
  await auth.getState().logout(); assert.equal(auth.getState().token, null); assert.equal(auth.getState().locationConfirmed, false);
});
