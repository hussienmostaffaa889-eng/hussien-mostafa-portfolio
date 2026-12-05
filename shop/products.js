// products.js: ONE list holds all the facts about each coffee.
// The shop page, the product page and the cart all read from here.

// ---------------------------------------------------------------------------
// THE HOME PAGE HEADLINE. Change this one line to swap the big words.
// Spelling: standard "Café in" (Hussien asked for standard spelling on 4 Dec).
// If you type Arabic here instead, the page switches to the Arabic display font by itself.
// ---------------------------------------------------------------------------
const STORE = {
  headline: 'Café in',
  headlineLatin: 'Roasted in Cairo, in three ways.'
};

const PRODUCTS = [
  {
    id: 'espresso',
    tag: 'Roast 07',
    img: 'img/espresso.jpg',
    pos: '50% 46%',
    name: 'Espresso',
    ar: 'إسبريسو',
    origin: 'Ethiopia',
    region: 'Yirgacheffe',
    roast: 'Medium-light',
    weight: '250 g',
    price: 280,
    color: '#2B1D17',
    desc: 'A medium-light roast for the espresso machine. Whole bean, 250 g.'
  },
  {
    id: 'filter',
    tag: 'Fresh',
    img: 'img/filter.jpg',
    pos: '50% 45%',
    name: 'Filter',
    ar: 'فلتر',
    origin: 'Brazil',
    region: 'Cerrado',
    roast: 'Medium',
    weight: '250 g',
    price: 260,
    color: '#C4683F',
    desc: 'A medium roast for the pour-over, the moka pot and the batch brewer. Whole bean, 250 g.'
  },
  {
    id: 'arabic',
    tag: 'Our fave',
    img: 'img/arabic.jpg',
    pos: '56% 45%',
    name: 'Arabic',
    ar: 'عربي',
    origin: 'Colombia',
    region: 'Huila',
    roast: 'Medium-dark',
    weight: '250 g',
    price: 270,
    color: '#6E7A52',
    desc: 'A medium-dark roast to brew Arabic style. Whole bean, 250 g.'
  }
];

const GRINDS = ['Whole bean', 'Filter', 'Espresso'];

// Small helpers used on every page
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);
const money = (n) => 'EGP ' + n;

// Returns the photo of a coffee bag. Each product has its own image path and
// focal point (pos) in the list above.
function bagImg(p, eager) {
  return `<img src="${p.img}" alt="${p.name} coffee, 250 g bag" width="900" height="1085" style="object-position:${p.pos || '50% 45%'}"${eager ? '' : ' loading="lazy"'}>`;
}

// The same list is read by the server: the API prices every order from here,
// never from what the browser says. (In the browser `module` does not exist.)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { STORE, PRODUCTS, GRINDS, findProduct, money };
}
