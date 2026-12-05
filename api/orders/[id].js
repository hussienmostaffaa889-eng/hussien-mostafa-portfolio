// PATCH /api/orders/:id  change an order's status (admin only)
const auth = require('../../lib/auth');
const { STATUSES, OrderError } = require('../../lib/orders');
const store = require('../../lib/store');

module.exports = async function handler(req, res) {
  if (!auth.isAdmin(req)) return res.status(401).json({ error: 'Sign in first.' });

  const id = Number(req.query.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Unknown order.' });
  if (req.method !== 'PATCH') {
    res.setHeader('Allow', 'PATCH');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body || '{}');
    } catch (err) {
      return res.status(400).json({ error: 'Send the change as JSON.' });
    }
  }
  const status = String((body || {}).status || '');
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Status must be new, confirmed or delivered.' });
  }

  try {
    const order = await store.setStatus(id, status);
    if (!order) return res.status(404).json({ error: 'That order is gone.' });
    return res.status(200).json({ order });
  } catch (err) {
    console.error('order status api:', err);
    return res.status(500).json({ error: 'Could not change the order right now.' });
  }
};
