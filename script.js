const PRODUCTS_URL = 'products.json';
let products = [];
let cart = JSON.parse(localStorage.getItem('cart')||'{}');

function fmt(n){return new Intl.NumberFormat('ru-RU').format(n)}

async function loadProducts(){
  try{
    const r = await fetch(PRODUCTS_URL);
    products = await r.json();
    renderProducts();
    renderCart();
  }catch(e){console.error('Ошибка загрузки товаров',e);document.getElementById('products').textContent='Не удалось загрузить товары.'}
}

function renderProducts(){
  const el = document.getElementById('products');
  el.innerHTML = '';
  products.forEach(p=>{
    const card = document.createElement('article');card.className='product';
    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}">
      <h3>${p.name}</h3>
      <div class="price">${fmt(p.price)} ₽</div>
      <button data-id="${p.id}">Добавить в корзину</button>
    `;
    el.appendChild(card);
  });
}

function saveCart(){localStorage.setItem('cart',JSON.stringify(cart));renderCart();}

function addToCart(id){
  const key = String(id);
  cart[key] = (cart[key]||0)+1;
  saveCart();
}

function removeFromCart(id){delete cart[String(id)];saveCart();}

function changeQty(id,delta){
  const key=String(id);cart[key]=(cart[key]||0)+delta; if(cart[key]<=0) delete cart[key]; saveCart();
}

function renderCart(){
  const list = document.getElementById('cart-items');list.innerHTML='';
  let total=0, count=0;
  for(const id in cart){
    const qty = cart[id];
    const p = products.find(x=>String(x.id)===id);
    if(!p) continue;
    const li = document.createElement('li');
    li.innerHTML = `
      <img src="${p.image}" alt="${p.name}">
      <div style="flex:1">
        <div>${p.name}</div>
        <div class="price">${fmt(p.price)} ₽</div>
      </div>
      <div>
        <button class="qty" data-action="dec" data-id="${p.id}">−</button>
        <span style="padding:0 8px">${qty}</span>
        <button class="qty" data-action="inc" data-id="${p.id}">+</button>
        <div><button class="remove" data-id="${p.id}">✕</button></div>
      </div>
    `;
    list.appendChild(li);
    total += p.price*qty; count += qty;
  }
  document.getElementById('cart-total').textContent = fmt(total);
  document.getElementById('cart-count').textContent = count;
}

document.addEventListener('click',e=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  if(btn.matches('.product button')){ addToCart(btn.dataset.id); }
  if(btn.id==='cart-button'){ openCart(); }
  if(btn.id==='close-cart'){ closeCart(); }
  if(btn.id==='checkout'){ if(Object.keys(cart).length===0){alert('Корзина пустая')}else{alert('Спасибо! Заказ оформлен (демо).'); cart={}; saveCart(); closeCart();} }
  if(btn.classList.contains('remove')){ removeFromCart(btn.dataset.id); }
  if(btn.classList.contains('qty')){ changeQty(btn.dataset.id, btn.dataset.action==='inc'?1:-1); }
});

function openCart(){ document.getElementById('cart').classList.remove('hidden'); document.getElementById('cart').setAttribute('aria-hidden','false'); }
function closeCart(){ document.getElementById('cart').classList.add('hidden'); document.getElementById('cart').setAttribute('aria-hidden','true'); }

window.addEventListener('load',()=>{ loadProducts(); document.getElementById('products').addEventListener('click', e=>{ const b=e.target.closest('button'); if(b && b.dataset.id) addToCart(b.dataset.id); }); });
