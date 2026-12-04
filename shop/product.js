// product.js: fills the product page. The address says which coffee: product.html?id=filter
const params = new URLSearchParams(location.search);
const product = findProduct(params.get('id')) || PRODUCTS[0];
let grind = GRINDS[0];
let qty = 1;

document.title = product.name + ' | MALLA';
$('#product').innerHTML = `
  <div class="pouchbox big"><span class="tape"></span>${bagImg(product, true)}<span class="stk">${product.tag}</span></div>
  <div class="info">
    <p class="mono sub">Coffee / ${product.name}</p>
    <h1>${product.name}</h1>
    <p class="ar big-ar" lang="ar" dir="rtl">${product.ar}</p>
    <p class="desc">${product.desc}</p>
    <dl class="facts mono">
      <div><dt>Origin</dt><dd>${product.origin} · ${product.region}</dd></div>
      <div><dt>Roast</dt><dd>${product.roast}</dd></div>
      <div><dt>Form</dt><dd>Whole bean</dd></div>
      <div><dt>Weight</dt><dd>${product.weight}</dd></div>
    </dl>
    <p class="mono sub">Grind</p>
    <div class="opts mono" id="grinds">
      ${GRINDS.map((g, i) => `<button class="opt${i === 0 ? ' on' : ''}" data-grind="${g}">${g}</button>`).join('')}
    </div>
    <div class="row">
      <div class="qty mono">
        <button id="q-minus" aria-label="One less">-</button><span id="q-num">1</span><button id="q-plus" aria-label="One more">+</button>
      </div>
      <span class="price big-price">${money(product.price)}</span>
    </div>
    <button class="btn mono wide" id="add-to-cart">Add to cart</button>
  </div>`;

$('#grinds').addEventListener('click', (e) => {
  const b = e.target.closest('[data-grind]');
  if (!b) return;
  grind = b.dataset.grind;
  document.querySelectorAll('.opt').forEach((o) => o.classList.toggle('on', o === b));
});
$('#q-minus').addEventListener('click', () => {
  qty = Math.max(1, qty - 1);
  $('#q-num').textContent = qty;
});
$('#q-plus').addEventListener('click', () => {
  qty += 1;
  $('#q-num').textContent = qty;
});
$('#add-to-cart').addEventListener('click', () => addToCart(product.id, grind, qty));
