// shop.js: fills the product grid on the shop page from the PRODUCTS list.
$('#product-grid').innerHTML = PRODUCTS.map(
  (p) => `<li class="card">
    <span class="stk">${p.tag}</span>
    <a class="pouchbox" href="product.html?id=${p.id}" aria-label="${p.name}">${bagImg(p)}</a>
    <p class="meta mono">${p.origin} <span>${p.weight}</span></p>
    <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
    <p class="ar" lang="ar" dir="rtl">${p.ar}</p>
    <div class="row">
      <p class="price">${money(p.price)}</p>
      <button class="btn mono" data-add="${p.id}">Add</button>
    </div>
  </li>`
).join('');

// One listener on the grid handles every Add button
$('#product-grid').addEventListener('click', (e) => {
  const button = e.target.closest('[data-add]');
  if (button) addToCart(button.dataset.add);
});
