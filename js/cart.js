// js/cart.js - cart helpers and cart page renderer
(function(){
    function getCart(){
        try{ return JSON.parse(localStorage.getItem('fs_cart')||'[]'); }catch(e){ return []; }
    }

    function saveCart(cart){ localStorage.setItem('fs_cart', JSON.stringify(cart)); }

    function updateCartBadge(){
        const count = getCart().reduce((s,i)=>s + (i.qty||0), 0);
        const els = document.querySelectorAll('#cart-count');
        els.forEach(e => e.textContent = count);
    }

    function formatPrice(price, currency){
        try{
            if(currency === 'VND') return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
            if(currency === 'USD' || currency === '$') return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
        }catch(e){}
        return (currency||'') + (price||0);
    }

    function renderCartPage(rootId){
        const root = document.getElementById(rootId||'cart-root');
        if(!root) return;
        const products = window.PRODUCTS || [];
        const cart = getCart();
        if(cart.length===0){
            root.innerHTML = '<div style="padding:3rem; text-align:center;"><h2>Giỏ hàng trống</h2><p>Hãy thêm sản phẩm vào giỏ.</p><p><a href="shop.html">Quay về cửa hàng</a></p></div>';
            updateCartBadge();
            return;
        }
        const rows = cart.map(item => {
            const product = products.find(p=>p.id===item.id) || {};
            return `
                <div class="cart-row" data-id="${item.id}" style="display:grid; grid-template-columns: 120px 1fr 120px; gap:1rem; padding:1rem 0; border-bottom:1px solid #eee; align-items:center;">
                    <div><img src="${(product.images && product.images[0])||''}" style="width:100%; height:auto; object-fit:contain;"></div>
                    <div>
                        <h3 style="margin:0 0 .4rem 0;">${item.title||product.title_vi||product.title}</h3>
                        <div style="color:var(--text-color);">Kích cỡ: ${item.size||'-'}</div>
                    </div>
                    <div style="text-align:right;">
                        <div style="margin-bottom:.6rem;">${formatPrice(item.price||product.price, item.currency||product.currency)}</div>
                        <div style="display:flex; gap:.4rem; align-items:center; justify-content:flex-end;">
                            <input class="cart-qty" data-id="${item.id}" type="number" min="1" value="${item.qty||1}" style="width:4.5rem; padding:.4rem;">
                            <button class="remove-item" data-id="${item.id}" style="background:#ff4d4d; color:#fff; border:none; padding:.4rem .6rem; border-radius:4px;">Xóa</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const total = cart.reduce((s,i)=> s + ((i.qty||0) * (i.price||0)), 0);
        root.innerHTML = `
            <div style="padding:2rem; background:var(--white);">
                ${rows}
                <div style="padding-top:1rem; text-align:right; font-weight:700;">Tổng: ${formatPrice(total, (cart[0] && cart[0].currency) || (products[0] && products[0].currency))}</div>
                <div style="margin-top:1rem; display:flex; gap:1rem; justify-content:flex-end;">
                    <button id="clear-cart" class="primary-btn">Xóa tất cả</button>
                    <button id="checkout" class="primary-btn">Thanh toán</button>
                </div>
            </div>
        `;

        // handlers
        root.querySelectorAll('.cart-qty').forEach(inp => {
            inp.addEventListener('change', (e)=>{
                const id = parseInt(inp.getAttribute('data-id'),10);
                const val = Math.max(1, parseInt(inp.value,10) || 1);
                const cart = getCart();
                const found = cart.find(i=>i.id===id);
                if(found){ found.qty = val; saveCart(cart); renderCartPage(rootId); updateCartBadge(); }
            });
        });

        root.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', ()=>{
                const id = parseInt(btn.getAttribute('data-id'),10);
                let cart = getCart();
                cart = cart.filter(i=>i.id!==id);
                saveCart(cart); renderCartPage(rootId); updateCartBadge();
            });
        });

        const clearBtn = document.getElementById('clear-cart');
        clearBtn && clearBtn.addEventListener('click', ()=>{ saveCart([]); renderCartPage(rootId); updateCartBadge(); });

        const checkoutBtn = document.getElementById('checkout');
        checkoutBtn && checkoutBtn.addEventListener('click', ()=>{ alert('Demo: không có thanh toán thực tế. Giỏ sẽ được xóa.'); saveCart([]); renderCartPage(rootId); updateCartBadge(); });

        updateCartBadge();
    }

    // Expose functions
    window.fsCart = {
        getCart: getCart,
        saveCart: saveCart,
        updateCartBadge: updateCartBadge,
        renderCartPage: renderCartPage
    };

    // run badge update on load
    if(document.readyState === 'complete' || document.readyState === 'interactive'){
        setTimeout(updateCartBadge,100);
    } else {
        window.addEventListener('DOMContentLoaded', ()=> setTimeout(updateCartBadge,100));
    }
})();
