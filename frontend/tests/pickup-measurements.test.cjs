const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const babel = require('@babel/core');

function load(file, mocks = {}) {
  const code = babel.transformSync(fs.readFileSync(file, 'utf8'), { configFile: false, babelrc: false, plugins: ['@babel/plugin-transform-modules-commonjs', ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }]] }).code;
  const mod = { exports: {} };
  vm.runInNewContext(code, { module: mod, exports: mod.exports, require: (id) => Object.hasOwn(mocks, id) ? mocks[id] : require(id), Date });
  return mod.exports;
}
const fields = load('data/measurementFields.js');
const plans = load('services/measurementPlan.js', { '../data/measurementFields': fields });
const savedShirt = { unit: 'in', values: { chest: '40', shoulder: '17', sleeve: '24', length: '28' } };

function screen(file, { saved = {}, pickup = false } = {}) {
  const state = []; let cursor = 0; const alerts = []; const booked = [];
  const customer = { profile: null, measurements: saved, measurementPreferences: pickup ? { shirt: 'pickup' } : {},
    saveMeasurement: (garment, value) => { customer.measurements[garment] = value; customer.measurementPreferences[garment] = 'manual'; },
    setMeasurementPreference: (garment, mode) => { customer.measurementPreferences[garment] = mode; },
  };
  const t = (key, params) => params?.name ? `${key}:${params.name}` : key;
  const mocks = {
    react: { useState: (initial) => { const i = cursor++; if (!(i in state)) state[i] = initial; return [state[i], (next) => { state[i] = typeof next === 'function' ? next(state[i]) : next; }]; }, useEffect() {}, useMemo: (fn) => fn() },
    'react-native': { Alert: { alert: (...args) => alerts.push(args) }, View: 'View', Image: 'Image', KeyboardAvoidingView: 'KeyboardAvoidingView', ScrollView: 'ScrollView', TextInput: 'TextInput', Pressable: 'Pressable', Platform: { OS: 'android' }, StyleSheet: { create: (s) => s } },
    '@expo/vector-icons': { Ionicons: 'Icon' },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
    'expo-router': { useRouter: () => ({ push() {}, replace() {}, canGoBack: () => false }), useLocalSearchParams: () => ({ service: 'Shirt', garment: 'shirt' }) },
    '../../constants/i18n': { useT: () => t }, '../../constants/colors': { colors: {} }, '../../constants/typography': { fonts: {} },
    '../../store/customerStore': { useCustomerStore: (select) => select(customer) }, '../../data/measurementFields': fields,
    '../../store/locationStore': { useLocationStore: (select) => select({ location: null, clearLocation() {} }) },
    '../../store/bookingStore': { useBookingStore: (select) => select({ addBooking: (booking) => booked.push(booking) }) },
    '../../services/locationValidation': { validateServiceArea: () => ({ isValid: true, distanceKm: 0 }) },
    '../../services/measurementPlan': plans,
    '../../services/customDesign': { readCustomDesign: () => ({}) },
    '../ui/AppText': { __esModule: true, default: 'Text' }, '../ui/AppButton': { __esModule: true, default: 'AppButton' }, '../ui/ThreadRule': { __esModule: true, default: 'Rule' }, '../ui/DesignReferenceSummary': { __esModule: true, default: 'DesignSummary' },
    '../booking/PickupMeasurementChoice': { __esModule: true, default: 'PickupMeasurementChoice' }, './PickupMeasurementChoice': { __esModule: true, default: 'PickupMeasurementChoice' },
    './WorkflowUI': { Page: 'Page', Field: 'Field', Choice: 'Choice', Copy: 'Copy', ui: {} }, '../workflow/WorkflowUI': { Copy: 'Copy', Choice: 'Choice', ui: {} },
  };
  const Component = load(file, mocks).default;
  const render = () => { cursor = 0; const nodes = []; const walk = (node) => { if (Array.isArray(node)) return node.forEach(walk); if (!node || typeof node !== 'object') return; nodes.push(node); walk(node.props?.children); }; walk(Component()); return nodes; };
  const find = (label) => render().find((node) => node.props?.label === label || node.props?.accessibilityLabel === label);
  return { render, find, customer, booked, alerts, checkbox: () => render().find((node) => node.type === 'PickupMeasurementChoice') };
}

test('pickup plan omits measurements and places measurement recording before tailoring', () => {
  const plan = plans.measurementPlan('shirt', true, savedShirt);
  assert.equal(plan.measurements, null);
  assert.equal(plan.measurementStatus, 'pending');
  assert.equal(plan.measurementVisit, 'pickup');
  for (const catalogVisit of [true, false]) {
    const statuses = plans.tailoringStatuses(catalogVisit, true);
    assert.ok(statuses.indexOf('Measurements Taken') < statuses.indexOf('Tailoring in Progress'));
  }
  assert.equal(plans.tailoringStatuses(false, false).includes('Measurements Taken'), false);
});

test('manual choice requires valid saved dimensions and takes an immutable snapshot', () => {
  assert.throws(() => plans.measurementPlan('shirt', false, null), { code: 'MEASUREMENTS_REQUIRED' });
  assert.throws(() => plans.measurementPlan('shirt', false, { ...savedShirt, values: { chest: '-1' } }), { code: 'MEASUREMENTS_REQUIRED' });
  const plan = plans.measurementPlan('shirt', false, savedShirt);
  assert.equal(plan.measurementAssistance, false);
  assert.notEqual(plan.measurements.values, savedShirt.values);
  assert.equal(plan.measurements.values.chest, '40');
});

test('My Measurements checkbox hides fields, skips validation and preserves saved dimensions', () => {
  const ui = screen('components/workflow/MeasurementsScreen.js', { saved: { shirt: savedShirt } });
  assert.equal(ui.render().filter((node) => node.type === 'Field').length, 4);
  ui.checkbox().props.onChange(true);
  assert.equal(ui.render().filter((node) => node.type === 'Field').length, 0);
  ui.find('common.save').props.onPress();
  assert.equal(ui.customer.measurementPreferences.shirt, 'pickup');
  assert.equal(ui.customer.measurements.shirt.values.chest, '40');
  ui.checkbox().props.onChange(false);
  assert.equal(ui.render().find((node) => node.type === 'Field').props.value, '40');
});

test('booking requires a pickup slot even when manual measurements are skipped', () => {
  const ui = screen('components/booking/PickupBookingScreen.js');
  ui.checkbox().props.onChange(true);
  ui.find('pickup.name').props.onChangeText('Customer');
  ui.find('pickup.phone').props.onChangeText('9876543210');
  ui.find('pickup.address').props.onChangeText('12 Main Street, Kumbakonam');
  ui.find('pickup.confirmA11y').props.onPress();
  assert.equal(ui.booked.length, 0);
  ui.find('pickup.selectOption:pickup.tomorrow').props.onPress();
  ui.find('pickup.selectOption:11:00 AM').props.onPress();
  ui.find('pickup.confirmA11y').props.onPress();
  assert.equal(ui.booked.length, 1);
  const booking = ui.booked[0];
  assert.equal(booking.measurements, null);
  assert.equal(booking.measurementStatus, 'pending');
  assert.ok(booking.scheduledDate);
  assert.equal(booking.statuses.length, booking.timestamps.length);
  assert.ok(booking.statuses.indexOf('Measurements Taken') < booking.statuses.indexOf('Tailoring in Progress'));
});
