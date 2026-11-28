const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const babel = require('@babel/core');

function load(file, mocks = {}) {
  const code = babel.transformSync(fs.readFileSync(file, 'utf8'), { configFile: false, babelrc: false, plugins: ['@babel/plugin-transform-modules-commonjs', ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }]] }).code;
  const mod = { exports: {} };
  vm.runInNewContext(code, { module: mod, exports: mod.exports, require: (id) => Object.hasOwn(mocks, id) ? mocks[id] : /\.(jpg|png)$/.test(id) ? 1 : require(id), __DEV__: true });
  return mod.exports;
}
function render(file, extra = {}) {
  const routes = [];
  const mocks = {
    'expo-router': { useRouter: () => ({ push: (route) => routes.push(route), replace: (route) => routes.push(route), canGoBack: () => false }) },
    '@expo/vector-icons': { Ionicons: 'Icon' },
    'react-native': { View: 'View', ScrollView: 'ScrollView', Pressable: 'Pressable', StyleSheet: { create: (s) => s } },
    'react-native-safe-area-context': { SafeAreaView: 'SafeAreaView' },
    '../../constants/colors': { colors: {} }, '../../constants/typography': { fonts: {}, typeScale: {} },
    '../../constants/i18n': { useT: () => (key) => key },
    '../ui/AppText': { __esModule: true, default: 'Text' }, '../ui/SwatchCard': { __esModule: true, default: 'SwatchCard' },
    '../ui/SectionTitle': { __esModule: true, default: 'SectionTitle' }, '../ui/ThreadRule': { __esModule: true, default: 'Rule' },
    './WorkflowUI': { Page: 'Page', ui: {} }, ...extra,
  };
  const tree = load(file, mocks).default(); const nodes = [];
  const walk = (node) => { if (Array.isArray(node)) return node.forEach(walk); if (!node || typeof node !== 'object') return; nodes.push(node); walk(node.props?.children); };
  walk(tree);
  return { routes, cards: nodes.filter((node) => node.type === 'SwatchCard') };
}

test('New Order opens Shop for Men and Shop for Women', () => {
  const ui = render('components/workflow/NewOrderScreen.js');
  assert.equal(ui.cards[0].props.title, 'flow.shopMen');
  assert.equal(ui.cards[1].props.title, 'flow.shopWomen');
  ui.cards[0].props.onPress(); ui.cards[1].props.onPress();
  assert.deepEqual(ui.routes, ['/services/men', '/services/women']);
});

test('men shirts and pants open products; tailoring opens pickup', () => {
  const ui = render('components/services/MenServicesScreen.js');
  ui.cards.forEach((card) => card.props.onPress());
  assert.equal(ui.routes[0].pathname, '/shop');
  assert.equal(ui.routes[0].params.audience, 'Men');
  assert.equal(ui.routes[0].params.filter, 'Shirts');
  assert.equal(ui.routes[1].params.filter, 'Pants');
  assert.equal(ui.routes[2].pathname, '/services/pickup-booking');
});

test('women choose Ready-made or Tailoring', () => {
  const ui = render('components/services/WomenServicesScreen.js');
  ui.cards.forEach((card) => card.props.onPress());
  assert.equal(ui.routes[0].pathname, '/shop');
  assert.equal(ui.routes[0].params.audience, 'Women');
  assert.equal(ui.routes[1], '/services/women-tailoring');
});

test('existing men products are available; owner-managed collections remain empty', () => {
  const shopData = load('data/shopData.js');
  const catalogue = load('data/catalogue.js', { './shopData': shopData });
  const men = catalogue.getCatalogueProducts('Men');
  assert.ok(men.some((product) => product.group === 'Shirts'));
  assert.ok(men.some((product) => product.group === 'Pants'));
  assert.equal(catalogue.getCatalogueProducts('Women').length, 0);
  for (const category of ['blouse', 'chudidhar', 'kurti', 'salwar', 'shirt-for-girls', 'pant-for-girls']) assert.equal(catalogue.getCatalogueDesigns(category).length, 0);
});
