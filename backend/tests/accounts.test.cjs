const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createAccountServer } = require('../accounts.cjs');

const profile = { name: 'Test Customer', phone: '9876543210', email: 'customer@example.test', address: '12 Main Street', area: 'Town centre', city: 'Kumbakonam', pincode: '612001', landmark: '' };
const password = 'Customer-pass-123';
async function api(t, options) {
  let databaseAdapter;
  if (process.env.ACCOUNTS_TEST_DATABASE_URL) {
    const url = new URL(process.env.ACCOUNTS_TEST_DATABASE_URL);
    if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.pathname !== '/nova_attire_test') throw new Error('Postgres tests require an isolated local nova_attire_test database');
    databaseAdapter = await require('../postgres.cjs').createPostgresDatabase({ connectionString: url.toString() });
    await databaseAdapter.exec('TRUNCATE nova_attire.sessions, nova_attire.resets, nova_attire.customers');
  }
  const { server, db } = createAccountServer({ ...options, databaseAdapter });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(async () => { await new Promise((resolve) => server.close(resolve)); await db.close(); });
  return { db, async request(path, body, token) {
    const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    return { status: response.status, body: await response.json() };
  } };
}

test('registration requires complete details; email/password login checks the saved password', async (t) => {
  const { request, db } = await api(t);
  assert.equal((await request('/auth/register', { profile: { email: profile.email }, password })).status, 400);
  assert.equal((await request('/auth/register', { profile, password: '' })).status, 400);
  const registered = await request('/auth/register', { profile, password });
  assert.equal(registered.status, 201); assert.match(registered.body.customerId, /^NA-[A-F0-9]{10}$/);
  const row = await db.prepare('SELECT * FROM customers').get();
  assert.notEqual(row.password_hash, password); assert.equal(JSON.parse(row.profile).city, profile.city);
  assert.equal((await request('/auth/login', { email: profile.email, password: 'wrong-password' })).status, 401);
  assert.equal((await request('/auth/login', { customerId: registered.body.customerId, password })).status, 401);
  assert.equal((await request('/auth/login', { email: '', password })).status, 401);
  const login = await request('/auth/login', { email: ' CUSTOMER@EXAMPLE.TEST ', password });
  assert.equal(login.status, 200); assert.equal(login.body.profile.address, profile.address);
  assert.equal((await request('/me', undefined, login.body.token)).status, 200);
  assert.equal((await request('/me')).status, 401);
  assert.equal((await request('/auth/register', { profile, password })).status, 409);
  await request('/auth/logout', {}, login.body.token);
  assert.equal((await request('/me', undefined, login.body.token)).status, 401);
});

test('password recovery verifies a one-use email code and revokes old sessions', async (t) => {
  let delivered; const { request } = await api(t, { recoveryEnabled: true, sendReset: async (message) => { delivered = message; } });
  await request('/auth/register', { profile, password });
  const oldSession = await request('/auth/login', { email: profile.email, password });
  const sent = await request('/auth/forgot-password', { identifier: profile.email });
  assert.equal(sent.status, 200); assert.deepEqual(sent.body, { ok: true });
  assert.equal(delivered.email, profile.email); assert.match(delivered.code, /^\d{8}$/);
  assert.equal((await request('/auth/reset-password', { identifier: profile.email, code: '00000000', password: 'Another-pass-123' })).status, 400);
  const reset = { identifier: profile.email, code: delivered.code, password: 'Another-pass-123' };
  assert.equal((await request('/auth/reset-password', reset)).status, 200);
  assert.equal((await request('/auth/reset-password', reset)).status, 400);
  assert.equal((await request('/me', undefined, oldSession.body.token)).status, 401);
  assert.equal((await request('/auth/login', { email: profile.email, password })).status, 401);
  assert.equal((await request('/auth/login', { email: profile.email, password: reset.password })).status, 200);
});

test('unconfigured email recovery reports its configuration requirement', async (t) => {
  const { request } = await api(t, { recoveryEnabled: false });
  const response = await request('/auth/forgot-password', { identifier: profile.email });
  assert.equal(response.status, 503); assert.equal(response.body.error, 'RECOVERY_UNAVAILABLE');
});

test('expired codes cannot reset passwords', async (t) => {
  let time = Date.now(); let code;
  const { request } = await api(t, { now: () => time, recoveryEnabled: true, sendReset: async (message) => { code = message.code; } });
  await request('/auth/register', { profile, password });
  await request('/auth/forgot-password', { identifier: profile.email });
  time += 11 * 60000;
  assert.equal((await request('/auth/reset-password', { identifier: profile.email, code, password: 'Another-pass-123' })).status, 400);
});

test('registration cannot grant admin access; owner creation grants only the explicit account', async (t) => {
  const { request, db } = await api(t);
  await request('/auth/register', { profile, password, role: 'admin' });
  const customer = await request('/auth/login', { email: profile.email, password });
  assert.equal(customer.body.role, 'customer');
  assert.equal((await request('/admin/me', undefined, customer.body.token)).status, 403);
  const { createAdmin } = require('../create-admin.cjs');
  const owner = { email: 'owner@example.test', name: 'Test owner', password: 'Owner-password-123' };
  await assert.rejects(createAdmin(db, { ...owner, password: '123' }));
  await createAdmin(db, owner);
  await assert.rejects(createAdmin(db, owner));
  const admin = await request('/auth/login', { email: owner.email, password: owner.password });
  assert.equal(admin.status, 200);
  assert.equal(admin.body.role, 'admin');
  assert.equal(admin.body.mustChangePassword, true);
  assert.equal((await request('/admin/me', undefined, admin.body.token)).body.error, 'PASSWORD_CHANGE_REQUIRED');
  assert.equal((await request('/auth/change-password', { currentPassword: 'wrong-password', password: 'New-owner-pass-123' }, admin.body.token)).status, 401);
  assert.equal((await request('/auth/change-password', { currentPassword: owner.password, password: owner.password }, admin.body.token)).status, 400);
  assert.equal((await request('/auth/change-password', { currentPassword: owner.password, password: 'New-owner-pass-123' }, admin.body.token)).status, 200);
  assert.equal((await request('/admin/me', undefined, admin.body.token)).status, 401);
  const updatedAdmin = await request('/auth/login', { email: owner.email, password: 'New-owner-pass-123' });
  assert.equal(updatedAdmin.body.mustChangePassword, false);
  assert.equal((await request('/admin/me', undefined, updatedAdmin.body.token)).status, 200);
  assert.equal((await request('/admin/me')).status, 401);
});
