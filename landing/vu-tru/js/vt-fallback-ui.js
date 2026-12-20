// Giao diện tạm khi UI chính (vt-ui.js) chưa nạp: nút ←, tên cảnh, "Đặt chân". UI chính đặt window.__vtUi = true để tắt phần này.
export function mountFallbackUi(api) {
  const root = document.createElement('div'); root.id = 'vt-fb'; root.style.cssText = 'position:fixed;inset:0;pointer-events:none';
  const mk = (cls, txt, fn) => { const b = document.createElement('button'); b.className = 'vt-btn ' + cls; b.type = 'button'; b.textContent = txt; b.style.pointerEvents = 'auto'; b.onclick = fn; return b; };
  const back = mk('vt-back', '←', api.back); back.setAttribute('aria-label', 'Quay lại'); const bar = document.createElement('div'); bar.className = 'vt-bar';
  const land = mk('vt-primary', 'Đặt chân', api.land); bar.appendChild(land); const title = document.createElement('div'); title.className = 'vt-title'; root.append(back, title, bar); document.body.appendChild(root);
  const sync = () => { if (window.__vtUi) { root.remove(); return; } const s = api.get(); back.hidden = s.state === 'system'; bar.hidden = !(s.state === 'body' && s.b && s.b.land);
    title.textContent = s.state === 'system' ? 'Hệ Mặt Trời' : s.b ? s.b.name : ''; };
  addEventListener('vt:scene', sync); sync();
}
