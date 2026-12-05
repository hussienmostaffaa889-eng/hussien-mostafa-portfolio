// admin.js: the orders screen. Sign in once, then read orders and move their status.
const $ = (selector) => document.querySelector(selector);
const money = (n) => 'EGP ' + n;

let orders = [];
let filter = 'all';

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    showLogin();
    throw new Error(data.error || 'Sign in first.');
  }
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

function showLogin() {
  $('#login-card').hidden = false;
  $('#orders-panel').hidden = true;
  $('#password').focus();
}

function showPanel() {
  $('#login-card').hidden = true;
  $('#orders-panel').hidden = false;
}

const when = (value) =>
  new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

function card(order) {
  const items = order.items
    .map(
      (line) => `<li><span>${line.qty} x ${line.name} <span class="sub">(${line.grind})</span></span>
        <span>${money(line.line_total)}</span></li>`
    )
    .join('');

  const buttons = ['new', 'confirmed', 'delivered']
    .map(
      (status) =>
        `<button class="status-btn" data-id="${order.id}" data-status="${status}"${
          order.status === status ? ' disabled' : ''
        }>${status}</button>`
    )
    .join('');

  const notes = order.notes ? `<p class="order-notes">${escapeHtml(order.notes)}</p>` : '';

  return `<li class="order-card">
    <div class="order-card-head">
      <span class="no">${order.order_number}</span>
      <span class="badge ${order.status}">${order.status}</span>
      <span class="when">${when(order.created_at)}</span>
    </div>
    <p class="order-who">
      <b>${escapeHtml(order.customer_name)}</b><br>
      <a href="https://wa.me/${order.phone.replace(/\D/g, '')}" target="_blank" rel="noopener">${escapeHtml(order.phone)}</a><br>
      ${escapeHtml(order.address)}
    </p>
    ${notes}
    <ul class="order-items">${items}</ul>
    <div class="order-card-foot">
      <span class="total">${money(order.subtotal)}</span>
      ${buttons}
    </div>
  </li>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function render() {
  const shown = filter === 'all' ? orders : orders.filter((o) => o.status === filter);
  $('#order-list').innerHTML = shown.length
    ? shown.map(card).join('')
    : `<li class="empty-orders">No ${filter === 'all' ? '' : filter + ' '}orders yet.</li>`;
}

function summary(counts) {
  const parts = ['new', 'confirmed', 'delivered'].map((s) => `${counts[s] || 0} ${s}`);
  $('#admin-summary').textContent = `${orders.length} order${orders.length === 1 ? '' : 's'} · ${parts.join(' · ')}`;
}

async function loadOrders() {
  try {
    const data = await api('/api/orders');
    orders = data.orders;
    summary(data.counts);
    showPanel();
    render();
  } catch (err) {
    if (err.message !== 'Sign in first.') $('#admin-summary').textContent = err.message;
  }
}

async function setStatus(id, status, button) {
  button.disabled = true;
  const label = button.textContent;
  button.textContent = '...';
  try {
    const data = await api('/api/orders/' + id, { method: 'PATCH', body: JSON.stringify({ status }) });
    orders = orders.map((o) => (o.id === data.order.id ? data.order : o));
    render();
    summary(orders.reduce((acc, o) => ({ ...acc, [o.status]: (acc[o.status] || 0) + 1 }), {}));
  } catch (err) {
    button.disabled = false;
    button.textContent = label;
    alert(err.message);
  }
}

$('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const errorBox = $('#login-error');
  errorBox.hidden = true;
  try {
    await api('/api/admin/session', {
      method: 'POST',
      body: JSON.stringify({ password: $('#password').value }),
    });
    $('#password').value = '';
    await loadOrders();
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.hidden = false;
  }
});

$('#signout').addEventListener('click', async () => {
  await fetch('/api/admin/session', { method: 'DELETE' });
  showLogin();
});

$('#refresh').addEventListener('click', loadOrders);

$('#tabs').addEventListener('click', (event) => {
  const tab = event.target.closest('[data-filter]');
  if (!tab) return;
  filter = tab.dataset.filter;
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t === tab));
  render();
});

$('#order-list').addEventListener('click', (event) => {
  const button = event.target.closest('.status-btn');
  if (button) setStatus(Number(button.dataset.id), button.dataset.status, button);
});

// Check the session on load, and look again every minute while the tab is open.
(async function start() {
  try {
    const { signedIn } = await api('/api/admin/session');
    if (signedIn) await loadOrders();
    else showLogin();
  } catch (err) {
    showLogin();
  }
  setInterval(() => {
    if (!$('#orders-panel').hidden) loadOrders();
  }, 60000);
})();
