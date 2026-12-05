// GET /api/order?no=ML-0001&t=<token>  one order, for its own confirmation page.
// The token is random and travels only in that order's link, so order numbers
// cannot be walked by hand.
const store = require('../lib/store');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  const number = String(req.query.no || '').trim();
  const token = String(req.query.t || '').trim();
  if (!number || !token) return res.status(400).json({ error: 'That order link is incomplete.' });

  try {
    const order = await store.findForCustomer(number, token);
    if (!order) return res.status(404).json({ error: 'We could not find that order.' });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ order });
  } catch (err) {
    console.error('order api:', err);
    return res.status(500).json({ error: 'Could not read the order right now.' });
  }
};
