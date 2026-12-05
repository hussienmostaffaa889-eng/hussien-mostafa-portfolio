// lib/orders.js: the rules of an order, kept away from HTTP.
// Names and prices always come from shop/products.js on the server.
// Nothing the browser sends about price is believed.
const { PRODUCTS, GRINDS } = require('../shop/products.js');

const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
const STATUSES = ['new', 'confirmed', 'delivered'];
const MAX_LINES = 20;
const MAX_QTY = 99;
const MAX_ORDER = 1000000; // EGP, a sanity ceiling rather than a business rule

class OrderError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'OrderError';
    this.statusCode = 400;
    this.field = field;
  }
}

const clean = (value, max) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';

function phone(value) {
  const raw = clean(value, 24);
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    throw new OrderError('Enter a phone number we can reach you on.', 'phone');
  }
  return (raw.startsWith('+') ? '+' : '') + digits;
}

function customer(body) {
  const name = clean(body.name, 80);
  if (name.length < 2) throw new OrderError('Enter your name.', 'name');
  const address = clean(body.address, 300);
  if (address.length < 5) throw new OrderError('Enter the address to deliver to.', 'address');
  const notes = clean(body.notes, 500);
  return { name, phone: phone(body.phone), address, notes: notes || null };
}

// Takes the cart as the browser sends it: [{ id, grind, qty }].
function lines(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new OrderError('Your cart is empty.', 'items');
  }
  const merged = new Map();
  for (const item of rawItems.slice(0, MAX_LINES * 4)) {
    const product = byId.get(String(item && item.id));
    if (!product) throw new OrderError('That coffee is not in the shop any more.', 'items');
    const grind = GRINDS.includes(item.grind) ? item.grind : GRINDS[0];
    const qty = Math.trunc(Number(item.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > MAX_QTY) {
      throw new OrderError('Choose between 1 and 99 bags of each coffee.', 'items');
    }
    const key = product.id + '|' + grind;
    const line = merged.get(key) || {
      id: product.id,
      name: product.name,
      grind,
      qty: 0,
      unit_price: product.price,
    };
    line.qty += qty;
    if (line.qty > MAX_QTY) throw new OrderError('Choose between 1 and 99 bags of each coffee.', 'items');
    merged.set(key, line);
  }
  const list = [...merged.values()];
  if (list.length > MAX_LINES) throw new OrderError('That is too many different coffees in one order.', 'items');
  return list.map((l) => ({ ...l, line_total: l.unit_price * l.qty }));
}

function build(body = {}) {
  const items = lines(body.items);
  const who = customer(body);
  const subtotal = items.reduce((sum, l) => sum + l.line_total, 0);
  if (subtotal <= 0 || subtotal > MAX_ORDER) throw new OrderError('That order total is not valid.', 'items');
  return { items, ...who, subtotal };
}

module.exports = { build, OrderError, STATUSES, MAX_LINES, MAX_QTY };
