-- Private application schema. Access through the Node API, not Supabase's public Data API.
CREATE SCHEMA IF NOT EXISTS nova_attire;
REVOKE ALL ON SCHEMA nova_attire FROM PUBLIC;

CREATE TABLE IF NOT EXISTS nova_attire.customers (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  profile TEXT NOT NULL,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin'))
);
CREATE UNIQUE INDEX IF NOT EXISTS customers_email_lower ON nova_attire.customers (lower(email));
ALTER TABLE nova_attire.customers ADD COLUMN IF NOT EXISTS must_change_password INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS nova_attire.sessions (
  token_hash TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES nova_attire.customers(id) ON DELETE CASCADE,
  expires BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_customer ON nova_attire.sessions(customer_id);
CREATE INDEX IF NOT EXISTS sessions_expiry ON nova_attire.sessions(expires);

CREATE TABLE IF NOT EXISTS nova_attire.resets (
  customer_id TEXT PRIMARY KEY REFERENCES nova_attire.customers(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  expires BIGINT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0
);
