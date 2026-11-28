const { Pool } = require('pg');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// The account handler uses parameterized statements on either local SQLite or Postgres.
function postgresStatement(sql) {
  let query = sql.replace(/email = \? COLLATE NOCASE/g, 'lower(email) = lower(?)');
  if (query.startsWith('INSERT OR REPLACE INTO resets')) {
    query = query.replace('INSERT OR REPLACE', 'INSERT') + ' ON CONFLICT (customer_id) DO UPDATE SET code_hash = EXCLUDED.code_hash, expires = EXCLUDED.expires, attempts = 0';
  }
  query = query.replace(/\b(customers|sessions|resets)\b/g, 'nova_attire.$1');
  let index = 0;
  return query.replace(/\?/g, () => `$${++index}`);
}

function adapter(executor) {
  return {
    prepare(sql) {
      const query = postgresStatement(sql);
      return {
        get: async (...values) => (await executor.query(query, values)).rows[0],
        run: async (...values) => ({ changes: (await executor.query(query, values)).rowCount }),
      };
    },
    exec: (sql) => executor.query(sql),
  };
}

async function createPostgresDatabase({ connectionString = process.env.DATABASE_URL, pool: injectedPool } = {}) {
  if (!connectionString && !injectedPool) throw new Error('DATABASE_URL is required for PostgreSQL');
  let pool = injectedPool;
  if (!pool) {
    const url = new URL(connectionString);
    // Enforce certificate verification explicitly; never ship rejectUnauthorized:false.
    for (const key of ['sslmode', 'sslrootcert', 'sslcert', 'sslkey']) url.searchParams.delete(key);
    const local = ['localhost', '127.0.0.1', '::1', '[::1]'].includes(url.hostname);
    const ssl = process.env.DATABASE_SSL === 'disable' && local ? false : {
      rejectUnauthorized: true,
      ...(process.env.DATABASE_CA_CERT ? { ca: process.env.DATABASE_CA_CERT.replace(/\\n/g, '\n') } : {}),
    };
    pool = new Pool({ connectionString: url.toString(), ssl, max: 5, connectionTimeoutMillis: 10000, idleTimeoutMillis: 30000 });
    pool.on('error', () => console.error('PostgreSQL connection lost; subsequent requests will reconnect.'));
  }
  const db = adapter(pool);
  db.kind = 'postgres';
  db.close = () => pool.end();
  db.withTransaction = async (callback) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(adapter(client));
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally { client.release(); }
  };
  try {
    await pool.query(readFileSync(join(__dirname, 'database', 'schema.sql'), 'utf8'));
    return db;
  } catch (error) { await pool.end(); throw error; }
}
module.exports = { createPostgresDatabase, postgresStatement };
