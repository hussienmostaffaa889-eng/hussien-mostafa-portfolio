// lib/db.js: the one place that talks to Postgres.
// The connection string comes from the project's environment variables
// (Vercel adds it when the database is created from the Storage tab).
const { Pool } = require('pg');

const CONNECTION_STRING =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  '';

// The schema is small enough to be created on first use, so a fresh database
// needs no manual setup. Every statement is idempotent.
const SCHEMA = `
CREATE SEQUENCE IF NOT EXISTS malla_order_seq;

CREATE TABLE IF NOT EXISTS orders (
  id            bigserial PRIMARY KEY,
  order_number  text UNIQUE,
  created_at    timestamptz NOT NULL DEFAULT now(),
  customer_name text NOT NULL,
  phone         text NOT NULL,
  address       text NOT NULL,
  notes         text,
  subtotal      integer NOT NULL CHECK (subtotal >= 0),
  items         jsonb NOT NULL,
  status        text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'delivered')),
  access_token  text NOT NULL
);

CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status, id DESC);
`;

let pool = null;
let injected = null; // the local test harness plugs a real Postgres-in-WASM in here
let schemaReady = null;

function getPool() {
  if (!CONNECTION_STRING) {
    throw new Error('No database configured: set DATABASE_URL in the project environment.');
  }
  if (!pool) {
    const local = /localhost|127\.0\.0\.1/.test(CONNECTION_STRING);
    const ssl = local || /sslmode=/.test(CONNECTION_STRING) ? undefined : { rejectUnauthorized: false };
    pool = new Pool({ connectionString: CONNECTION_STRING, max: 3, ssl });
  }
  return pool;
}

async function raw(text, params) {
  if (injected) return injected(text, params);
  return getPool().query(text, params);
}

async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = raw(SCHEMA, []).catch((err) => {
      schemaReady = null; // try again on the next request
      throw err;
    });
  }
  return schemaReady;
}

async function query(text, params = []) {
  await ensureSchema();
  return raw(text, params);
}

module.exports = {
  query,
  ensureSchema,
  hasDatabase: () => Boolean(CONNECTION_STRING || injected),
  // Test seam only: swap in another Postgres driver (used by test/local-server.js).
  useQuery(fn) {
    injected = fn;
    schemaReady = null;
  },
};
