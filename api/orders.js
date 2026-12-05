// POST /api/orders  place an order (the shop calls this at checkout)
// GET  /api/orders  list orders for the admin page (needs the admin cookie)
const auth = require('../lib/auth');
const { build, OrderError } = require('../lib/orders');
const store = require('../lib/store');

// A light guard against a loop of accidental submits. Serverless instances come
// and go, so this is best effort, not a security boundary.
const recent = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;

function throttled(ip) {
  const now = Date.now();
  const hits = (recent.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 500) recent.clear();
  return hits.length > MAX_PER_WINDOW;
}

function fail(res, err) {
  if (err instanceof OrderError) return res.status(400).json({ error: err.message, field: err.field });
  console.error('orders api:', err);
  return res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
}

function bodyOf(req) {
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body || '{}');
    } catch (err) {
      throw new OrderError('Send the order as JSON.');
    }
  }
  return req.body || {};
}

async function create(req, res) {
  const body = bodyOf(req);
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (throttled(ip)) {
    return res.status(429).json({ error: 'Too many orders in a row. Wait a few minutes and try again.' });
  }
  const order = build(body);
  const saved = await store.create(order);
  return res.status(201).json({
    order_number: saved.order_number,
    token: saved.access_token,
    subtotal: saved.subtotal,
    status: saved.status,
    created_at: saved.created_at,
  });
}

async function list(req, res) {
  if (!auth.isAdmin(req)) return res.status(401).json({ error: 'Sign in first.' });
  const orders = await store.list();
  const counts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ orders, counts, total: orders.length });
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === 'POST') return await create(req, res);
    if (req.method === 'GET') return await list(req, res);
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    return fail(res, err);
  }
};
