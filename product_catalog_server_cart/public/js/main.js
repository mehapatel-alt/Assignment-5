const productsGrid = document.getElementById('products-grid');
const categoryFilter = document.getElementById('categoryFilter');
const searchInput = document.getElementById('search');
const wishPanel = document.getElementById('wish-panel');
const cartPanel = document.getElementById('cart-panel');
const wishCountEl = document.getElementById('wish-count');
const cartCountEl = document.getElementById('cart-count');
const cartTotalEl = document.getElementById('cart-total');

async function fetchProducts(){
  const res = await fetch('/api/products');
  return res.json();
}

function renderProducts(products){
  productsGrid.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <img src="${p.imageUrl}" alt="${p.name}">
      <div class="product-body">
        <div class="product-name">${p.name}</div>
        <div class="product-price">₹${p.price}</div>
        <div style="color:var(--muted);font-size:.9rem">${p.category}</div>
        <div class="card-actions">
          <button class="btn primary add-cart">Add to Cart</button>
          <button class="btn ghost add-wish">❤ Wishlist</button>
        </div>
      </div>`;
    card.querySelector('.add-cart').addEventListener('click', () => addToCart(p._id));
    card.querySelector('.add-wish').addEventListener('click', () => addToWish(p._id));
    productsGrid.appendChild(card);
  });
}

function populateCategories(products){
  const set = new Set(products.map(p=>p.category).filter(Boolean));
  categoryFilter.innerHTML = '<option value="">All Categories</option>';
  set.forEach(c => {
    const opt = document.createElement('option'); opt.value=c; opt.textContent=c; categoryFilter.appendChild(opt);
  });
}

async function loadAndRender(){
  const products = await fetchProducts();
  populateCategories(products);
  renderProducts(products);
  await updateUI();
}

// CART / WISHLIST server-side
async function getCart(){ const r = await fetch('/api/cart'); return r.json(); }
async function addToCart(productId, qty=1){
  await fetch('/api/cart', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({productId, qty})});
  await renderCart(); await updateUI();
}
async function updateCartQty(productId, qty){ await fetch('/api/cart', {method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({productId, qty})}); await renderCart(); await updateUI(); }
async function removeFromCart(productId){ await fetch('/api/cart/'+productId, {method:'DELETE'}); await renderCart(); await updateUI(); }
async function clearCart(){ await fetch('/api/cart/clear', {method:'POST'}); await renderCart(); await updateUI(); }

async function getWish(){ const r = await fetch('/api/wishlist'); return r.json(); }
async function addToWish(productId){ await fetch('/api/wishlist', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({productId})}); await renderWish(); await updateUI(); }
async function removeFromWish(productId){ await fetch('/api/wishlist/'+productId, {method:'DELETE'}); await renderWish(); await updateUI(); }

async function updateUI(){
  const cart = await getCart();
  const wish = await getWish();
  cartCountEl.textContent = cart.items.reduce((s,i)=>s+(i.qty||0),0);
  wishCountEl.textContent = wish.items.length;
  const total = cart.items.reduce((s,i)=> s + (i.product.price * i.qty), 0);
  cartTotalEl.textContent = total.toFixed(2);
}

async function renderCart(){ const data = await getCart(); const container = document.getElementById('cart-items'); container.innerHTML=''; data.items.forEach(i=>{ const row=document.createElement('div'); row.className='line'; row.innerHTML = `<img src="${i.product.imageUrl}"><div style="flex:1"><strong>${i.product.name}</strong><div>₹${i.product.price}</div><div>Qty: <input data-id="${i.product._id}" class="qty" type="number" value="${i.qty}" min="1" style="width:60px"/></div></div><div><button class="btn ghost remove" data-id="${i.product._id}">Delete</button></div>`; container.appendChild(row); }); container.querySelectorAll('.remove').forEach(b=> b.addEventListener('click', e=> removeFromCart(e.target.dataset.id))); container.querySelectorAll('.qty').forEach(inp=> inp.addEventListener('change', e=> updateCartQty(e.target.dataset.id, parseInt(e.target.value||1)))); }

async function renderWish(){ const data = await getWish(); const container = document.getElementById('wish-items'); container.innerHTML=''; data.items.forEach(i=>{ const row=document.createElement('div'); row.className='line'; row.innerHTML = `<img src="${i.product.imageUrl}"><div style="flex:1"><strong>${i.product.name}</strong><div>₹${i.product.price}</div></div><div><button class="btn primary add-from-wish" data-id="${i.product._id}">Add to Cart</button><button class="btn ghost remove-wish" data-id="${i.product._id}">Remove</button></div>`; container.appendChild(row); }); container.querySelectorAll('.add-from-wish').forEach(b=> b.addEventListener('click', async e=>{ const id=e.target.dataset.id; await addToCart(id); await removeFromWish(id); })); container.querySelectorAll('.remove-wish').forEach(b=> b.addEventListener('click', e=> removeFromWish(e.target.dataset.id))); }

// handlers
document.getElementById('toggle-cart').addEventListener('click', async ()=>{ cartPanel.classList.toggle('open'); await renderCart(); });
document.getElementById('toggle-wish').addEventListener('click', async ()=>{ wishPanel.classList.toggle('open'); await renderWish(); });
document.getElementById('close-cart').addEventListener('click', ()=> cartPanel.classList.remove('open'));
document.getElementById('close-wish').addEventListener('click', ()=> wishPanel.classList.remove('open'));

searchInput.addEventListener('input', async ()=>{ const q = searchInput.value.trim(); const res = await fetch('/api/products?q='+encodeURIComponent(q)); const prods = await res.json(); renderProducts(prods); });
categoryFilter.addEventListener('change', async ()=>{ const cat = categoryFilter.value; const res = await fetch('/api/products'+(cat?('?category='+encodeURIComponent(cat)):'')); const prods = await res.json(); renderProducts(prods); });

document.getElementById('checkout').addEventListener('click', async ()=>{ alert('Demo checkout — thank you!'); await clearCart(); });

(async ()=>{ await loadAndRender(); })();
