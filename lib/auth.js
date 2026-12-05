// lib/auth.js: the admin sign in. One password from the environment, one signed
// cookie. Nothing is stored about the person, so there is no session table to leak.
const crypto = require('crypto');

const COOKIE = 'malla_admin';
const MAX_AGE_SECONDS = 8 * 60 * 60;

function secret() {
  const value = process.env.ADMIN_SECRET || '';
  if (value.length < 16) throw new Error('ADMIN_SECRET is missing or too short.');
  return value;
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

function issue() {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS;
  const payload = `v1.${expires}`;
  return `${payload}.${sign(payload)}`;
}

function valid(token) {
  if (typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return false;
  const expected = Buffer.from(sign(`${parts[0]}.${parts[1]}`));
  const given = Buffer.from(parts[2]);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return false;
  return Number(parts[1]) > Math.floor(Date.now() / 1000);
}

function passwordMatches(given) {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected) return false;
  const digest = (value) => crypto.createHash('sha256').update(String(value)).digest();
  return crypto.timingSafeEqual(digest(given), digest(expected));
}

function readCookie(req) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === COOKIE) return decodeURIComponent(rest.join('='));
  }
  return '';
}

const cookieHeader = (token) =>
  `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE_SECONDS}`;

const clearCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

const isAdmin = (req) => valid(readCookie(req));

module.exports = { issue, valid, isAdmin, passwordMatches, cookieHeader, clearCookie, COOKIE };
