// product.js - render product detail based on ?id= in URL

function getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

function formatPrice(price, currency = '$'){
    try{
        if(currency === '$'){
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
        }
        if(currency === 'VND' || currency === '₫' || currency === 'đ'){
            return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
        }
        // fallback: number with 2 decimals and currency symbol
        return currency + price.toFixed(2);
    } catch (e) {
        return currency + price.toFixed(2);
    }
}

function renderProduct(product){
    const root = document.getElementById('product-root');
    if(!root) return;

    // Build gallery markup from product.images
    const images = Array.isArray(product.images) && product.images.length ? product.images : [product.img || ''];
    const thumbs = images.map((src, idx) => `<img class="thumb" data-src="${src}" src="${src}" style="width:60px;height:60px;object-fit:cover;border-radius:6px;cursor:pointer;border:2px solid transparent;" data-index="${idx}" alt="${product.title_vi} - ${idx+1}">`).join('');

    root.innerHTML = `
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 3rem; align-items: start;">
            <div class="product-image" style="background:#fff; padding:2rem;">
                <div style="display:flex; gap:1rem;">
                    <div style="flex:1">
                        <img id="main-product-img" src="${images[0]}" alt="${product.title_vi}" style="width:100%; height:auto; max-height:40rem; object-fit:contain; border-radius:8px; background:#fff; padding:1rem;">
                    </div>
                    <div style="width:80px; display:flex; flex-direction:column; gap:.6rem;">
                        ${thumbs}
                    </div>
                </div>
            </div>
            <div class="product-info" style="background:#fff; padding:2rem;">
                <h2 style="font-size:3rem; margin-bottom:1rem;">${product.title_vi}</h2>
                <div style="margin-bottom:1rem;">
                    <span style="font-size:2.2rem; color:var(--primary-color); font-weight:600;">${formatPrice(product.price, product.currency)}</span>
                    <span style="padding-left:1rem; text-decoration:line-through; color:var(--text-color);">${formatPrice(product.oldPrice, product.currency)}</span>
                </div>
                <p style="margin-bottom:1.2rem; color:var(--text-color);">${product.description_vi}</p>

                <div style="margin-bottom:1.5rem;">
                    <label style="display:block; margin-bottom:.6rem; font-weight:600;">Chọn kích cỡ</label>
                    <div style="display:flex; gap:.8rem;">
                        <button class="size-btn">S</button>
                        <button class="size-btn">M</button>
                        <button class="size-btn">L</button>
                        <button class="size-btn">XL</button>
                    </div>
                </div>

                <div style="display:flex; gap:1rem; align-items:center; margin-top:1rem;">
                    <label style="display:flex; align-items:center; gap:.6rem;">Số lượng
                        <input id="qty-input" type="number" min="1" value="1" style="width:4.5rem; padding:.4rem; margin-left:.4rem;">
                    </label>
                    <button id="add-to-cart-btn" class="primary-btn" style="padding:1rem 2rem;">Thêm vào giỏ</button>
                    <a href="index.html" class="secondary-link" style="color:var(--helping-color);">Quay về</a>
                </div>
            </div>
        </div>
    `;

    // wire up interactions
    const sizeBtns = root.querySelectorAll('.size-btn');
    let selectedSize = null;
    sizeBtns.forEach(b => b.addEventListener('click', () => {
        sizeBtns.forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        selectedSize = b.textContent.trim();
    }));

    const addBtn = document.getElementById('add-to-cart-btn');
    const qtyInput = document.getElementById('qty-input');
    addBtn && addBtn.addEventListener('click', () => {
        const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
        addToCart(product.id, qty, selectedSize);
        // update cart badge if helper available
        if(window.fsCart && typeof window.fsCart.updateCartBadge === 'function'){
            window.fsCart.updateCartBadge();
        }
        showToast(`${product.title_vi} đã được thêm vào giỏ (${qty})`);
    });

    // thumbnail click: swap main image
    const mainImg = root.querySelector('#main-product-img');
    const thumbsEls = root.querySelectorAll('.thumb');
    thumbsEls.forEach(t => t.addEventListener('click', (e) => {
        const src = t.getAttribute('data-src');
        if(src && mainImg) mainImg.src = src;
        thumbsEls.forEach(x => x.style.borderColor = 'transparent');
        t.style.borderColor = 'var(--main-color)';
    }));
}

function getCart(){
    try{
        return JSON.parse(localStorage.getItem('fs_cart')||'[]');
    }catch(e){return []}
}

function saveCart(cart){
    localStorage.setItem('fs_cart', JSON.stringify(cart));
}

function addToCart(id, qty, size){
    const products = window.PRODUCTS || [];
    const product = products.find(p=>p.id===id);
    if(!product) return;
    const cart = getCart();
    const existing = cart.find(i => i.id === id && i.size === size);
    if(existing){ existing.qty += qty; }
    else { cart.push({ id: id, qty: qty, size: size || null, title: product.title_vi, price: product.price, currency: product.currency }); }
    saveCart(cart);
}

function showToast(text){
    const toast = document.createElement('div');
    toast.textContent = text;
    toast.style.position = 'fixed';
    toast.style.right = '2rem';
    toast.style.bottom = '2rem';
    toast.style.background = 'rgba(0,0,0,0.8)';
    toast.style.color = '#fff';
    toast.style.padding = '1rem 1.2rem';
    toast.style.borderRadius = '6px';
    toast.style.zIndex = 9999;
    document.body.appendChild(toast);
    setTimeout(()=>{ toast.style.transition='opacity .4s'; toast.style.opacity='0'; setTimeout(()=>toast.remove(),400); }, 1800);
}

function renderNotFound(){
    const root = document.getElementById('product-root');
    if(!root) return;
    root.innerHTML = `<div style="padding:4rem; text-align:center;"><h2>Sản phẩm không tồn tại</h2><p>Không tìm thấy sản phẩm theo id đã cho.</p><p><a href="index.html">Quay về trang chủ</a></p></div>`;
}

function renderProductsGrid(list){
    const root = document.getElementById('product-root');
    if(!root) return;
    root.innerHTML = '<div class="d-grid grid-4-columns products-grid">' + list.map(p => {
        const thumb = (Array.isArray(p.images) && p.images.length) ? p.images[0] : (p.img||'');
        return `
            <div class="shoes-card product-card">
                <a href="product.html?id=${p.id}" style="color:inherit; text-decoration:none; display:block;">
                    <img src="${thumb}" alt="${p.title_vi}">
                    <h3>${p.title_vi}</h3>
                    <h4 class="product-price">${formatPrice(p.price, p.currency)} <span class="product-old">${formatPrice(p.oldPrice, p.currency)}</span></h4>
                </a>
            </div>
        `;
    }).join('') + '</div>';
}

function renderRelated(product){
    const products = window.PRODUCTS || [];
    const related = products.filter(p => p.id !== product.id && p.gender === product.gender).slice(0,6);
    if(!related.length) return;
    const root = document.getElementById('product-root');
    if(!root) return;
    const container = document.createElement('div');
    container.style.marginTop = '2rem';
    container.innerHTML = `<h3>Sản phẩm liên quan</h3>` + '<div class="d-grid grid-4-columns products-grid">' + related.map(p=>{
        const thumb = (Array.isArray(p.images) && p.images.length) ? p.images[0] : (p.img||'');
        return `
            <div class="shoes-card product-card">
                <a href="product.html?id=${p.id}" style="color:inherit; text-decoration:none; display:block;">
                    <img src="${thumb}" alt="${p.title_vi}">
                    <h3>${p.title_vi}</h3>
                    <h4 class="product-price">${formatPrice(p.price, p.currency)} <span class="product-old">${formatPrice(p.oldPrice, p.currency)}</span></h4>
                </a>
            </div>
        `;
    }).join('') + '</div>';
    root.appendChild(container);
}

// entry - use shared PRODUCTS data defined in products-data.js
const idParam = getQueryParam('id');
const products = window.PRODUCTS || [];
if(idParam){
    const id = parseInt(idParam, 10);
    const product = products.find(p => p.id === id);
    if(product){
        renderProduct(product);
        // show related products below
        renderRelated(product);
    } else {
        renderNotFound();
    }
} else {
    // if no id provided, show full product grid so product.html can act like a product listing as well
    renderProductsGrid(products);
}
