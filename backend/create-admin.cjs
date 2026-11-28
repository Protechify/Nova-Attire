const { randomBytes } = require('node:crypto');
const { createPostgresDatabase } = require('./postgres.cjs');
const { passwordKey, validPassword } = require('./accounts.cjs');

async function createAdmin(db, { email, name, password }) {
  email = String(email || '').trim().toLowerCase();
  name = String(name || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || !validPassword(password)) {
    throw new Error('Provide ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD (10–128 characters).');
  }
  const existing = await db.prepare('SELECT * FROM customers WHERE email = ? COLLATE NOCASE').get(email);
  // Do not silently promote a customer or overwrite an existing password.
  if (existing) throw new Error('This email already exists. No role or password was changed.');
  const salt = randomBytes(16).toString('hex');
  const hash = (await passwordKey(password, salt)).toString('hex');
  const id = `NA-${randomBytes(5).toString('hex').toUpperCase()}`;
  const profile = { name, email, phone: '', address: '', area: '', city: '', pincode: '', landmark: '' };
  await db.prepare('INSERT INTO customers (id, email, profile, salt, password_hash, role, must_change_password) VALUES (?, ?, ?, ?, ?, ?, ?)').run(id, email, JSON.stringify(profile), salt, hash, 'admin', 1);
  return { customerId: id, email, role: 'admin' };
}

if (require.main === module) {
  (async () => {
    const db = await createPostgresDatabase();
    try {
      const result = await createAdmin(db, { email: process.env.ADMIN_EMAIL, name: process.env.ADMIN_NAME, password: process.env.ADMIN_PASSWORD });
      console.log(`Admin created: ${result.email} (${result.customerId}). Password was not logged.`);
    } finally { await db.close(); }
  })().catch((error) => { console.error(error.code ? 'Admin creation failed. Check database configuration; no credentials were logged.' : error.message); process.exitCode = 1; });
}
module.exports = { createAdmin };
