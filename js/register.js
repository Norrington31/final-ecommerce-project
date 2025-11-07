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
        setTimeout(()=>{ t.style.transition='opacity .4s'; t.style.opacity='0'; setTimeout(()=>t.remove(),400); }, 1600);
    }

    function validateEmail(email){
        return /\S+@\S+\.\S+/.test(email);
    }

    document.addEventListener('DOMContentLoaded', function(){
        const form = $('register-form');
        if(!form) return;

        form.addEventListener('submit', async function(ev){
            ev.preventDefault();
            ['err-name','err-email','err-password','err-confirm'].forEach(id=>{ const e=$(id); if(e) e.textContent=''; });

            const name = $('name').value.trim();
            const email = $('email').value.trim().toLowerCase();
            const password = $('password').value;
            const confirm = $('confirm').value;

            let ok = true;
            if(name.length < 2){ $('err-name').textContent = 'Vui lòng nhập họ tên hợp lệ'; ok=false; }
            if(!validateEmail(email)){ $('err-email').textContent = 'Email không hợp lệ'; ok=false; }
            if(password.length < 6){ $('err-password').textContent = 'Mật khẩu cần ít nhất 6 ký tự'; ok=false; }
            if(password !== confirm){ $('err-confirm').textContent = 'Mật khẩu không khớp'; ok=false; }
            if(!ok) return;

            try {
                const resp = await fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password })
                });
                const data = await resp.json();
                // if(!resp.ok){
                //     if(data && data.message){
                //         if(resp.status === 409) $('err-email').textContent = data.message;
                //         else showToast(data.message || 'Đăng ký thất bại');
                //     } else showToast('Đăng ký thất bại');
                //     return;
                // }
                if(!resp.ok){
    if(data && data.message){
        if(resp.status === 409) $('err-email').textContent = data.message;
        else showToast(data.message || 'Đăng ký thất bại');
    } else showToast('Đăng ký thất bại');
    return;
}

                showToast('Đăng ký thành công!');
                setTimeout(()=>{ window.location.href = 'login.html'; }, 900);
            } catch (err) {
                console.error(err);
                showToast('Lỗi kết nối tới server');
            }
        });
    });
})();