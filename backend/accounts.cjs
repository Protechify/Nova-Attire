const http = require('node:http');
const { DatabaseSync } = require('node:sqlite');
const { randomBytes, randomInt, createHash, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { mkdirSync } = require('node:fs');
const { dirname, join } = require('node:path');

const derive = promisify(scrypt);
const digest = (value) => createHash('sha256').update(value).digest('hex');
const passwordKey = (password, salt) => derive(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const fail = (status, code) => { throw Object.assign(new Error(code), { status, code }); };
const validPassword = (value) => typeof value === 'string' && value.length >= 10 && value.length <= 128;

function profileFrom(input) {
  const fields = ['name', 'phone', 'email', 'address', 'area', 'city', 'pincode', 'landmark'];
  const profile = Object.fromEntries(fields.map((field) => [field, typeof input?.[field] === 'string' ? input[field].trim() : '']));
  profile.email = profile.email.toLowerCase();
  const digits = profile.phone.replace(/\D/g, '');
  if (!profile.name || !profile.address || !profile.area || !profile.city || !/^\d{6}$/.test(profile.pincode) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email) || !/^[+\d ()-]+$/.test(profile.phone) || digits.length < 10 || digits.length > 15 || fields.some((field) => profile[field].length > 500)) fail(400, 'INVALID_DETAILS');
  return profile;
}

async function deliverReset({ email, customerId, code }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESET_EMAIL_FROM;
  if (!key || !from) fail(503, 'RECOVERY_UNAVAILABLE');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST', signal: AbortSignal.timeout(15000),
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [email], subject: 'Nova Attire password reset', text: `Your Nova Attire customer ID is ${customerId}.\nYour password reset code is ${code}. It expires in 10 minutes.\nIf you did not request this, ignore this email.` }),
  });
  if (!response.ok) fail(503, 'RECOVERY_UNAVAILABLE');
}

function createAccountServer({ database = ':memory:', databaseAdapter, sendReset = deliverReset, recoveryEnabled = Boolean(process.env.RESEND_API_KEY && process.env.RESET_EMAIL_FROM), now = Date.now } = {}) {
  const db = databaseAdapter || new DatabaseSync(database);
  if (!databaseAdapter) {
  db.exec(`PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS customers (id TEXT PRIMARY KEY, email TEXT UNIQUE COLLATE NOCASE NOT NULL, profile TEXT NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES customers(id), expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS resets (customer_id TEXT PRIMARY KEY REFERENCES customers(id), code_hash TEXT NOT NULL, expires INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0);`);
  if (!db.prepare('PRAGMA table_info(customers)').all().some((column) => column.name === 'role')) db.exec("ALTER TABLE customers ADD COLUMN role TEXT NOT NULL DEFAULT 'customer'");
  if (!db.prepare('PRAGMA table_info(customers)').all().some((column) => column.name === 'must_change_password')) db.exec('ALTER TABLE customers ADD COLUMN must_change_password INTEGER NOT NULL DEFAULT 0');
  }
  const limits = new Map();
  const limit = (key, maximum, duration) => {
    const time = now();
    if (limits.size > 2000) for (const [id, value] of limits) if (value.expires <= time) limits.delete(id);
    const value = limits.get(key);
    if (!value || value.expires <= time) { limits.set(key, { count: 1, expires: time + duration }); return; }
    if (++value.count > maximum) fail(429, 'TOO_MANY_ATTEMPTS');
  };
  const customerFor = (identifier) => db.prepare('SELECT * FROM customers WHERE id = ? OR email = ? COLLATE NOCASE').get(identifier.toUpperCase(), identifier.toLowerCase());
  const authenticate = async (req, allowPasswordChange = false) => {
    const token = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if (!token) fail(401, 'UNAUTHORIZED');
    const session = await db.prepare('SELECT customer_id FROM sessions WHERE token_hash = ? AND expires > ?').get(digest(token), now());
    if (!session) fail(401, 'UNAUTHORIZED');
    const customer = await db.prepare('SELECT must_change_password FROM customers WHERE id = ?').get(session.customer_id);
    if (Number(customer.must_change_password) === 1 && !allowPasswordChange) fail(403, 'PASSWORD_CHANGE_REQUIRED');
    return session.customer_id;
  };
  const handler = async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const reply = (status, result) => { res.writeHead(status); res.end(JSON.stringify(result)); };
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (req.method === 'GET' && path === '/health') { await db.prepare('SELECT 1 AS ok').get(); return reply(200, { ok: true, database: db.kind || 'sqlite', recoveryEnabled }); }
      limit(`ip:${req.socket.remoteAddress}`, 80, 60000);
      let body = {};
      if (['POST', 'PUT'].includes(req.method)) {
        if (!req.headers['content-type']?.startsWith('application/json')) fail(415, 'INVALID_REQUEST');
        let content = ''; let bytes = 0;
        for await (const chunk of req) { bytes += chunk.length; if (bytes > 16000) fail(413, 'INVALID_REQUEST'); content += chunk; }
        try { body = JSON.parse(content); } catch { fail(400, 'INVALID_REQUEST'); }
        if (!body || typeof body !== 'object' || Array.isArray(body)) fail(400, 'INVALID_REQUEST');
      }
      if (req.method === 'POST' && path === '/auth/register') {
        limit(`register:${req.socket.remoteAddress}`, 10, 15 * 60000);
        const profile = profileFrom(body.profile);
        if (!validPassword(body.password)) fail(400, 'WEAK_PASSWORD');
        if (await customerFor(profile.email)) fail(409, 'ACCOUNT_EXISTS');
        const salt = randomBytes(16).toString('hex');
        const hash = (await passwordKey(body.password, salt)).toString('hex');
        const id = `NA-${randomBytes(5).toString('hex').toUpperCase()}`;
        try { await db.prepare('INSERT INTO customers (id, email, profile, salt, password_hash) VALUES (?, ?, ?, ?, ?)').run(id, profile.email, JSON.stringify(profile), salt, hash); }
        catch (error) { if (String(error.message).includes('UNIQUE') || error.code === '23505') fail(409, 'ACCOUNT_EXISTS'); throw error; }
        return reply(201, { customerId: id });
      }
      if (req.method === 'POST' && path === '/auth/login') {
        const email = String(body.email || '').trim().toLowerCase().slice(0, 254);
        limit(`login:${req.socket.remoteAddress}:${email}`, 10, 15 * 60000);
        if (typeof body.password !== 'string' || body.password.length > 128) fail(401, 'INVALID_CREDENTIALS');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(401, 'INVALID_CREDENTIALS');
        const customer = await db.prepare('SELECT * FROM customers WHERE email = ? COLLATE NOCASE').get(email);
        const key = await passwordKey(body.password, customer?.salt || 'nova-attire-dummy-salt');
        const expected = customer ? Buffer.from(customer.password_hash, 'hex') : Buffer.alloc(64);
        if (!timingSafeEqual(key, expected) || !customer) fail(401, 'INVALID_CREDENTIALS');
        const token = randomBytes(32).toString('hex');
        await db.prepare('DELETE FROM sessions WHERE expires <= ?').run(now());
        await db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(digest(token), customer.id, now() + 12 * 60 * 60000);
        return reply(200, { token, customerId: customer.id, profile: JSON.parse(customer.profile), role: customer.role, mustChangePassword: Number(customer.must_change_password) === 1 });
      }
      if (req.method === 'POST' && path === '/auth/forgot-password') {
        if (!recoveryEnabled) fail(503, 'RECOVERY_UNAVAILABLE');
        const identifier = String(body.identifier || '').trim().slice(0, 254);
        limit(`reset-ip:${req.socket.remoteAddress}`, 5, 15 * 60000);
        limit(`reset-user:${identifier.toLowerCase()}`, 3, 15 * 60000);
        const customer = await customerFor(identifier);
        if (customer) {
          const code = String(randomInt(10000000, 100000000));
          await db.prepare('INSERT OR REPLACE INTO resets VALUES (?, ?, ?, 0)').run(customer.id, digest(`${customer.id}:${code}`), now() + 10 * 60000);
          try { await sendReset({ email: customer.email, customerId: customer.id, code }); }
          catch { await db.prepare('DELETE FROM resets WHERE customer_id = ?').run(customer.id); fail(503, 'RECOVERY_UNAVAILABLE'); }
        }
        return reply(200, { ok: true });
      }
      if (req.method === 'POST' && path === '/auth/reset-password') {
        if (!validPassword(body.password)) fail(400, 'WEAK_PASSWORD');
        const customer = await customerFor(String(body.identifier || '').trim().slice(0, 254));
        const reset = customer && await db.prepare('SELECT * FROM resets WHERE customer_id = ?').get(customer.id);
        if (!reset || reset.expires <= now() || reset.attempts >= 5) fail(400, 'INVALID_RESET_CODE');
        await db.prepare('UPDATE resets SET attempts = attempts + 1 WHERE customer_id = ?').run(customer.id);
        if (!timingSafeEqual(Buffer.from(reset.code_hash, 'hex'), Buffer.from(digest(`${customer.id}:${String(body.code)}`), 'hex'))) fail(400, 'INVALID_RESET_CODE');
        const salt = randomBytes(16).toString('hex');
        const hash = (await passwordKey(body.password, salt)).toString('hex');
        // The awaited hash must not allow a code to be reused by parallel requests.
        const consumeReset = async (transaction) => {
          const consumed = await transaction.prepare('DELETE FROM resets WHERE customer_id = ? AND code_hash = ? AND expires > ?').run(customer.id, reset.code_hash, now());
          if (!consumed.changes) fail(400, 'INVALID_RESET_CODE');
          await transaction.prepare('UPDATE customers SET salt = ?, password_hash = ?, must_change_password = 0 WHERE id = ?').run(salt, hash, customer.id);
          await transaction.prepare('DELETE FROM sessions WHERE customer_id = ?').run(customer.id);
        };
        if (db.withTransaction) await db.withTransaction(consumeReset);
        else {
          db.exec('BEGIN IMMEDIATE');
          try { await consumeReset(db); db.exec('COMMIT'); }
          catch (error) { db.exec('ROLLBACK'); throw error; }
        }
        return reply(200, { ok: true });
      }
      if (req.method === 'POST' && path === '/auth/change-password') {
        const id = await authenticate(req, true);
        if (!validPassword(body.password)) fail(400, 'WEAK_PASSWORD');
        if (typeof body.currentPassword !== 'string' || body.currentPassword.length > 128) fail(401, 'INVALID_CREDENTIALS');
        if (body.password === body.currentPassword) fail(400, 'PASSWORD_UNCHANGED');
        const customer = await db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
        const oldKey = await passwordKey(body.currentPassword, customer.salt);
        if (!timingSafeEqual(oldKey, Buffer.from(customer.password_hash, 'hex'))) fail(401, 'INVALID_CREDENTIALS');
        const salt = randomBytes(16).toString('hex');
        const hash = (await passwordKey(body.password, salt)).toString('hex');
        const change = async (transaction) => {
          const changed = await transaction.prepare('UPDATE customers SET salt = ?, password_hash = ?, must_change_password = 0 WHERE id = ? AND password_hash = ?').run(salt, hash, id, customer.password_hash);
          if (!changed.changes) fail(401, 'INVALID_CREDENTIALS');
          await transaction.prepare('DELETE FROM sessions WHERE customer_id = ?').run(id);
          await transaction.prepare('DELETE FROM resets WHERE customer_id = ?').run(id);
        };
        if (db.withTransaction) await db.withTransaction(change);
        else {
          db.exec('BEGIN IMMEDIATE');
          try { await change(db); db.exec('COMMIT'); }
          catch (error) { db.exec('ROLLBACK'); throw error; }
        }
        return reply(200, { ok: true });
      }
      if (path === '/me' && ['GET', 'PUT'].includes(req.method)) {
        const id = await authenticate(req);
        if (req.method === 'PUT') {
          const profile = profileFrom(body.profile);
          const existing = await db.prepare('SELECT email FROM customers WHERE id = ?').get(id);
          if (profile.email !== existing.email) fail(400, 'EMAIL_CHANGE_UNAVAILABLE');
          await db.prepare('UPDATE customers SET profile = ? WHERE id = ?').run(JSON.stringify(profile), id);
        }
        const customer = await db.prepare('SELECT profile, role FROM customers WHERE id = ?').get(id);
        return reply(200, { customerId: id, profile: JSON.parse(customer.profile), role: customer.role });
      }
      if (req.method === 'GET' && path === '/admin/me') {
        const id = await authenticate(req);
        const customer = await db.prepare('SELECT profile, role FROM customers WHERE id = ?').get(id);
        if (customer.role !== 'admin') fail(403, 'FORBIDDEN');
        return reply(200, { customerId: id, role: customer.role, profile: JSON.parse(customer.profile) });
      }
      if (req.method === 'POST' && path === '/auth/logout') {
        await authenticate(req, true);
        await db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(digest(req.headers.authorization.slice(7)));
        return reply(200, { ok: true });
      }
      fail(404, 'NOT_FOUND');
    } catch (error) { reply(error.status || 500, { error: error.code || 'SERVER_ERROR' }); }
  };
  const server = http.createServer(handler);
  server.requestTimeout = 20000;
  return { server, db };
}

if (require.main === module) {
  (async () => {
    let instance;
    if (process.env.DATABASE_URL) {
      const { createPostgresDatabase } = require('./postgres.cjs');
      instance = createAccountServer({ databaseAdapter: await createPostgresDatabase() });
    } else {
      if (process.env.NODE_ENV === 'production') throw new Error('DATABASE_URL must be configured in production');
      const database = process.env.ACCOUNTS_DATABASE || join(__dirname, 'database', 'data', 'accounts.sqlite');
      mkdirSync(dirname(database), { recursive: true });
      instance = createAccountServer({ database });
    }
    const port = Number(process.env.PORT || 3001);
    instance.server.listen(port, process.env.API_HOST || '127.0.0.1', () => console.log(`NOVA attire account API running on port ${port} (${instance.db.kind || 'sqlite'})`));
    process.on('SIGTERM', () => instance.server.close(async () => { await instance.db.close(); process.exit(0); }));
  })().catch(() => { console.error('Account API failed to start. Check database configuration and connectivity.'); process.exitCode = 1; });
}
module.exports = { createAccountServer, passwordKey, validPassword };
