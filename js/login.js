// ...existing code...
(function(){
    function $ (id){ return document.getElementById(id); }
    function showToast(text){
        const t = document.createElement('div');
        t.textContent = text;
        t.style.position = 'fixed';
        t.style.right = '2rem';
        t.style.bottom = '2rem';
        t.style.background = 'rgba(0,0,0,0.8)';
        t.style.color = '#fff';
        t.style.padding = '1rem 1.2rem';
        t.style.borderRadius = '6px';
        t.style.zIndex = 9999;
        document.body.appendChild(t);
        setTimeout(()=>{ t.style.transition='opacity .4s'; t.style.opacity='0'; setTimeout(()=>t.remove(),400); }, 1400);
    }

    document.addEventListener('DOMContentLoaded', function(){
        const form = $('login-form'); if(!form) return;
        form.addEventListener('submit', async function(ev){
            ev.preventDefault();
            $('err-email').textContent = '';
            $('err-password').textContent = '';
            const email = $('email').value.trim().toLowerCase();
            const password = $('password').value || '';
            if(!email){ $('err-email').textContent='Vui lòng nhập email'; return; }
            if(!password){ $('err-password').textContent='Vui lòng nhập mật khẩu'; return; }

            try {
                const resp = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await resp.json();
                if(!resp.ok){ 
                    if(data && data.message) $('err-password').textContent = data.message;
                    else $('err-password').textContent = 'Đăng nhập thất bại';
                    return;
                }
                // success: you may want to store session (cookie/JWT). For demo, redirect.
                showToast('Đăng nhập thành công!');
                setTimeout(()=>{ window.location.href = 'index.html'; }, 700);
            } catch (err) {
                console.error(err);
                showToast('Lỗi kết nối tới server');
            }
        });
    });
})();