// order.js: the confirmation page. The address carries the order number and its
// private token (?no=ML-0001&t=...), and the API returns that one order.
const params = new URLSearchParams(location.search);
const number = params.get('no');
const token = params.get('t');
const $ = (selector) => document.querySelector(selector);
const money = (n) => 'EGP ' + n;

const STATES = {
  new: 'We have your order. We will confirm it with you shortly.',
  confirmed: 'Confirmed. We are roasting it.',
  delivered: 'Delivered. Enjoy.',
};

function showError(message) {
  $('#order-state').textContent = message;
  $('#order-state').classList.add('bad');
}

function render(order) {
  $('#order-number').textContent = order.order_number;
  $('#order-state').textContent = STATES[order.status] || STATES.new;

  $('#order-lines').innerHTML = order.items
    .map(
      (line) => `<li class="order-line">
        <span>${line.qty} x ${line.name} <span class="sub">(${line.grind})</span></span>
        <span class="price">${money(line.line_total)}</span>
      </li>`
    )
    .join('');

  $('#order-total').textContent = money(order.subtotal);

  const when = new Date(order.created_at).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  $('#order-meta').textContent = `${order.customer_name} · placed ${when}`;

  const text = `Hi MALLA, about order ${order.order_number}`;
  $('#order-whatsapp').href = 'https://wa.me/201003629275?text=' + encodeURIComponent(text);
  document.title = order.order_number + ' | MALLA';
}

async function load() {
  if (!number || !token) return showError('This link is missing its order number.');
  try {
    const response = await fetch(
      '/api/order?no=' + encodeURIComponent(number) + '&t=' + encodeURIComponent(token)
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return showError(data.error || 'We could not find that order.');
    render(data.order);
  } catch (err) {
    showError('We could not reach the shop. Check your connection and try again.');
  }
}

load();
