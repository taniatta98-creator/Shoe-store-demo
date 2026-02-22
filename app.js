const products = [
  {id:1,name:'Aero Sprint Sneakers',category:'Sports',brand:'StepStyle',color:'Black',size:[7,8,9,10],price:79,stock:12,rating:4.7,img:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'},
  {id:2,name:'Urban Flex Casual',category:'Casual',brand:'StepStyle',color:'Brown',size:[6,7,8,9],price:69,stock:8,rating:4.5,img:'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=80'},
  {id:3,name:'Formal Glide Pro',category:'Formal',brand:'EliteWalk',color:'Black',size:[8,9,10,11],price:99,stock:5,rating:4.6,img:'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80'},
  {id:4,name:'Kids Bounce Lite',category:'Kids',brand:'StepStyle',color:'Blue',size:[3,4,5],price:49,stock:20,rating:4.4,img:'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=800&q=80'},
  {id:5,name:'Women Bloom Sandals',category:'Sandals',brand:'AuraFeet',color:'Pink',size:[5,6,7,8],price:59,stock:16,rating:4.8,img:'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=800&q=80'},
  {id:6,name:'Runner Max 3.0',category:'Sneakers',brand:'StrideX',color:'White',size:[7,8,9,10],price:109,stock:9,rating:4.9,img:'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80'}
];

const money = n => `$${n.toFixed(2)}`;
const getCart = () => JSON.parse(localStorage.getItem('ss_cart') || '[]');
const setCart = cart => localStorage.setItem('ss_cart', JSON.stringify(cart));

function addToCart(id) {
  const cart = getCart();
  const item = cart.find(x => x.id === id);
  if (item) item.qty += 1; else cart.push({id, qty:1});
  setCart(cart);
  alert('Added to cart');
}

function productCard(p){
  return `<article class="card"><a href="product.html?id=${p.id}"><img src="${p.img}" alt="${p.name}" loading="lazy"></a><div class="card-body"><p class="meta">${p.category} • ${p.brand}</p><h3>${p.name}</h3><div class="row"><span class="price">${money(p.price)}</span><button class="btn btn-primary" onclick="addToCart(${p.id})">Add</button></div></div></article>`;
}

function initShop(){
  const grid = document.getElementById('shop-grid');
  if(!grid) return;
  const search = document.getElementById('search');
  const category = document.getElementById('category');
  const brand = document.getElementById('brand');
  const color = document.getElementById('color');
  const maxPrice = document.getElementById('maxPrice');
  const sort = document.getElementById('sort');

  function render(){
    let data = [...products].filter(p =>
      p.name.toLowerCase().includes(search.value.toLowerCase()) &&
      (!category.value || p.category === category.value) &&
      (!brand.value || p.brand === brand.value) &&
      (!color.value || p.color === color.value) &&
      p.price <= +maxPrice.value
    );
    if(sort.value==='priceAsc') data.sort((a,b)=>a.price-b.price);
    if(sort.value==='latest') data.sort((a,b)=>b.id-a.id);
    if(sort.value==='popular') data.sort((a,b)=>b.rating-a.rating);
    grid.innerHTML = data.map(productCard).join('');
  }
  [search,category,brand,color,maxPrice,sort].forEach(el=>el.addEventListener('input',render));
  render();
}

function initProduct(){
  const wrap = document.getElementById('product-detail');
  if(!wrap) return;
  const id = +new URLSearchParams(location.search).get('id') || 1;
  const p = products.find(x=>x.id===id) || products[0];
  wrap.innerHTML = `<div class="product-layout"><div class="gallery">${[1,2,3,4].map(()=>`<img src="${p.img}" alt="${p.name}" loading="lazy">`).join('')}</div><div class="panel"><p class="meta">${p.category} • ${p.brand}</p><h1>${p.name}</h1><p class="price">${money(p.price)}</p><p>Premium comfort with breathable materials and durable sole for all-day wear.</p><p><strong>Stock:</strong> ${p.stock>0?'In stock':'Out of stock'}</p><label>Size</label><select class="input">${p.size.map(s=>`<option>${s}</option>`).join('')}</select><label>Color</label><select class="input"><option>${p.color}</option></select><div class="row" style="margin-top:1rem"><button class="btn btn-primary" onclick="addToCart(${p.id})">Add to Cart</button><button class="btn btn-outline">Buy Now</button></div><div class="review"><strong>⭐ ${p.rating}</strong> Loved for comfort and style.</div></div></div>`;
  document.getElementById('related').innerHTML = products.filter(x=>x.id!==p.id).slice(0,4).map(productCard).join('');
}

function initCart(){
  const tableBody = document.getElementById('cart-body');
  if(!tableBody) return;
  const cart = getCart();
  const items = cart.map(ci=>({ ...products.find(p=>p.id===ci.id), qty:ci.qty })).filter(Boolean);
  tableBody.innerHTML = items.map(i=>`<tr><td>${i.name}</td><td><input type="number" min="1" value="${i.qty}" onchange="updateQty(${i.id}, this.value)"></td><td>${money(i.price)}</td><td>${money(i.price*i.qty)}</td><td><button class="btn" onclick="removeItem(${i.id})">Remove</button></td></tr>`).join('');
  const subtotal = items.reduce((s,i)=>s+i.price*i.qty,0);
  const tax = subtotal * .08;
  document.getElementById('subtotal').textContent = money(subtotal);
  document.getElementById('tax').textContent = money(tax);
  document.getElementById('total').textContent = money(subtotal+tax);
}
function updateQty(id, qty){ const cart=getCart(); const i=cart.find(x=>x.id===id); if(i){i.qty=Math.max(1,+qty); setCart(cart); initCart();}}
function removeItem(id){ setCart(getCart().filter(x=>x.id!==id)); initCart(); }

function initCheckout(){
  const form = document.getElementById('checkout-form');
  if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    document.getElementById('checkout-msg').innerHTML = '<div class="notice">Order placed! Confirmation email sent to your inbox.</div>';
    localStorage.removeItem('ss_cart');
  });
}

function initAdmin(){
  const wrap = document.getElementById('admin-products');
  if(!wrap) return;
  wrap.innerHTML = products.map(p=>`<tr><td>${p.id}</td><td>${p.name}</td><td>${p.category}</td><td>${p.stock}</td><td>${money(p.price)}</td><td><button class='btn'>Edit</button> <button class='btn'>Delete</button></td></tr>`).join('');
}

document.addEventListener('DOMContentLoaded', ()=>{initShop();initProduct();initCart();initCheckout();initAdmin();});
