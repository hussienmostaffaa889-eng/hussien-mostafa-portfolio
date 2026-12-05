// cart.js: the cart. Loaded on every page.
// The cart is an array of lines: [{ id: 'filter', grind: 'Whole bean', qty: 2 }, ...]

const STORAGE_KEY = 'malla-cart';
const $ = (selector) => document.querySelector(selector);

// 1. Load the saved cart (drop any line whose product no longer exists)
let cart = [];
try {
  cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]').filter((l) => findProduct(l.id));
} catch (e) {
  cart = [];
}

// 2. Save, then redraw everything
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  renderCart();
}

// 3. The three things you can do to the cart
function addToCart(id, grind = 'Whole bean', qty = 1) {
  const line = cart.find((l) => l.id === id && l.grind === grind);
  if (line) line.qty += qty;
  else cart.push({ id, grind, qty });
  save();
  openCart();
}

function changeQty(index, change) {
  cart[index].qty += change;
  if (cart[index].qty <= 0) cart.splice(index, 1); // minus at 1 removes the line
  save();
}

function cartTotal() {
  return cart.reduce((sum, l) => sum + findProduct(l.id).price * l.qty, 0);
}

// 4. Draw the drawer from the cart array
function renderCart() {
  const count = cart.reduce((sum, l) => sum + l.qty, 0);
  $('#cart-count').textContent = count;
  $('#cart-subtotal').textContent = money(cartTotal());
  $('#checkout').disabled = cart.length === 0;

  if (cart.length === 0) {
    $('#cart-items').innerHTML = '<li class="empty mono">Your cart is empty.</li>';
    return;
  }
  $('#cart-items').innerHTML = cart
    .map((l, i) => {
      const p = findProduct(l.id);
      return `<li class="line">
        <div class="pouchbox">${bagImg(p)}</div>
        <div>
          <b>${p.name}</b>
          <p class="mono sub">${p.weight} · ${l.grind}</p>
          <div class="qty mono">
            <button data-change="-1" data-index="${i}" aria-label="One less">-</button>
            <span>${l.qty}</span>
            <button data-change="1" data-index="${i}" aria-label="One more">+</button>
          </div>
        </div>
        <p class="price">${money(p.price * l.qty)}</p>
      </li>`;
    })
    .join('');
}

// 5. Open and close the drawer: add or remove the class "open"
function openCart() {
  showView('cart');
  $('#cart').classList.add('open');
  $('#overlay').classList.add('open');
}
function closeCart() {
  $('#cart').classList.remove('open');
  $('#overlay').classList.remove('open');
}

// 6. The drawer has two views: the cart, and the order summary after Checkout
function showView(name) {
  $('#cart-view').hidden = name !== 'cart';
  $('#summary-view').hidden = name !== 'summary';
}

function showSummary() {
  $('#summary-items').innerHTML = cart
    .map((l) => {
      const p = findProduct(l.id);
      return `<li class="row"><span>${l.qty} x ${p.name} <span class="sub">(${l.grind})</span></span><span class="price">${money(p.price * l.qty)}</span></li>`;
    })
    .join('');
  $('#summary-total').textContent = money(cartTotal());
  showView('summary');
}

// 7. Place the order. The server prices the cart from its own copy of the list,
// saves the order, and sends back the order number plus a private token.
async function placeOrder() {
  const button = $('#place-order');
  const errorBox = $('#order-error');
  errorBox.hidden = true;

  if (!$('#order-form').reportValidity()) return;

  button.disabled = true;
  button.textContent = 'Placing order...';
  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart.map((line) => ({ id: line.id, grind: line.grind, qty: line.qty })),
        name: $('#order-name').value,
        phone: $('#order-phone').value,
        address: $('#order-address').value,
        notes: $('#order-notes').value
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'We could not place the order. Please try again.');

    cart = [];
    save();
    location.href = 'order.html?no=' + encodeURIComponent(data.order_number) + '&t=' + encodeURIComponent(data.token);
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.hidden = false;
    button.disabled = false;
    button.textContent = 'Place order';
  }
}

// 8. Listen for clicks
document.addEventListener('click', (e) => {
  const change = e.target.closest('[data-change]');
  if (change) return changeQty(Number(change.dataset.index), Number(change.dataset.change));
  if (e.target.closest('#cart-open')) return openCart();
  if (e.target.closest('#cart-close') || e.target.id === 'overlay') return closeCart();
  if (e.target.closest('#checkout')) return showSummary();
  if (e.target.closest('#summary-back')) return showView('cart');
  if (e.target.closest('#place-order')) return placeOrder();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCart();
});

renderCart();
