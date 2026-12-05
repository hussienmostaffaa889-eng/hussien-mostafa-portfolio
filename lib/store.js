// lib/store.js: the SQL for orders. One row per order, items kept as a snapshot
// so an old order still shows the price it was sold at.
const crypto = require('crypto');
const db = require('./db');

const COLUMNS = 'id, order_number, created_at, customer_name, phone, address, notes, subtotal, items, status';

async function create(order) {
  const token = crypto.randomBytes(16).toString('hex');
  const { rows } = await db.query(
    `INSERT INTO orders (order_number, customer_name, phone, address, notes, subtotal, items, access_token)
     VALUES ('ML-' || lpad(nextval('malla_order_seq')::text, 4, '0'), $1, $2, $3, $4, $5, $6::jsonb, $7)
     RETURNING id, order_number, created_at, subtotal, status, access_token`,
    [order.name, order.phone, order.address, order.notes, order.subtotal, JSON.stringify(order.items), token]
  );
  return rows[0];
}

async function list(limit = 200) {
  const { rows } = await db.query(`SELECT ${COLUMNS} FROM orders ORDER BY id DESC LIMIT ${Number(limit)}`);
  return rows;
}

// The confirmation page can only read an order with its own random token,
// so the numbers cannot be walked by hand.
async function findForCustomer(number, token) {
  const { rows } = await db.query(
    `SELECT order_number, created_at, customer_name, subtotal, items, status
       FROM orders
      WHERE order_number = $1 AND access_token = $2`,
    [number, token]
  );
  return rows[0] || null;
}

async function setStatus(id, status) {
  const { rows } = await db.query(
    `UPDATE orders SET status = $2 WHERE id = $1 RETURNING ${COLUMNS}`,
    [id, status]
  );
  return rows[0] || null;
}

module.exports = { create, list, findForCustomer, setStatus, COLUMNS };
