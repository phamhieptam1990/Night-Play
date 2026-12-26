// Lớp giao diện chế độ Bay như chim: thanh trên (tên loài, độ cao), nút Thoát lớn, cần lái nổi (kéo ở bất kỳ đâu trên cảnh hoặc ở cần góc trái), nút Tăng tốc/Bổ nhào, bàn phím.
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr } from '../../kham-pha/engine/js/kp-state.js';

const TOUCH = () => matchMedia('(hover: none), (pointer: coarse)').matches;   // cảm ứng: không nhắc bàn phím
export function createFlyUI(canvas, { onExit }) {
  const name = h('b'), alt = h('span'), top = h('div', { class: 'bt-ftop', 'aria-live': 'off' }, name, alt);
  const exit = h('button', { class: 'bt-fexit', type: 'button' }), help = h('p', { class: 'bt-fhelp', role: 'status' });
  const knob = h('span', { class: 'bt-knob' }), stickEl = h('div', { class: 'bt-stick', role: 'application' }, knob), boost = h('button', { class: 'bt-boost', type: 'button',
    'aria-pressed': 'false' });
  const row = h('div', { class: 'bt-frow' }, top, exit), wrap = h('div', { class: 'bt-fwrap' }, row, help);
  const root = h('div', { class: 'bt-fui', hidden: true }, wrap, stickEl, boost); document.body.append(root);
  const st = { x: 0, y: 0, boost: false, keys: {} }; let origin = null, pid = null, sp = null;
  const R = 56;
  const setKnob = (dx, dy) => { knob.style.transform = `translate(${dx}px, ${dy}px)`; };
  const move = (e) => { if (e.pointerId !== pid || !origin) return; let dx = e.clientX - origin.x, dy = e.clientY - origin.y; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; }
    st.x = dx / R; st.y = -dy / R; setKnob(dx, dy); };
  const end = (e) => { if (e.pointerId !== pid) return; pid = null; origin = null; st.x = st.y = 0; setKnob(0, 0); };
  const begin = (e, fromStick) => { if (pid != null) return; pid = e.pointerId; if (fromStick) { const r = stickEl.getBoundingClientRect(); origin = { x: r.left + r.width / 2,
    y: r.top + r.height / 2 }; move(e); }
    else origin = { x: e.clientX, y: e.clientY }; e.target.setPointerCapture?.(e.pointerId); help.classList.add('bt-off'); };
  stickEl.addEventListener('pointerdown', (e) => { begin(e, true); e.preventDefault(); });
  canvas.addEventListener('pointerdown', (e) => { if (root.hidden) return; begin(e, false); });
  for (const el of [stickEl, canvas]) { el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); }
  const setBoost = (b) => { st.boost = b; boost.dataset.on = b ? '1' : '0'; boost.setAttribute('aria-pressed', b ? 'true' : 'false'); };
  boost.addEventListener('pointerdown', (e) => { setBoost(true); boost.setPointerCapture?.(e.pointerId); e.preventDefault(); });
  boost.addEventListener('pointerup', () => setBoost(false)); boost.addEventListener('pointercancel', () => setBoost(false));
  exit.addEventListener('click', () => onExit());
  addEventListener('keydown', (e) => { if (root.hidden) return; if (e.key === 'Escape') { onExit(); return; } st.keys[e.key.toLowerCase()] = true; if (e.key === ' ') { setBoost(true);
    e.preventDefault(); } });
  addEventListener('keyup', (e) => { delete st.keys[e.key.toLowerCase()]; if (e.key === ' ') setBoost(false); });
  const label = () => { exit.textContent = t('fly.exit'); exit.setAttribute('aria-label', t('fly.exitLabel')); stickEl.setAttribute('aria-label', t('fly.stick'));
    boost.textContent = sp?.flight === 'bo-nhao' ? t('fly.dive') : t('fly.boost'); if (sp) { name.textContent = tr(sp.name); help.textContent = t('fly.style' + sp.flight.replace(/^./,
      (c) => c.toUpperCase())) + ' ' + (TOUCH() ? t('fly.keysTouch') : t('fly.keys')); } };
  return {
    st, label,
    show(s) { sp = s; root.hidden = false; document.documentElement.dataset.btFly = '1'; label(); help.classList.remove('bt-off'); setTimeout(() => help.classList.add('bt-off'), 6000); },
    hide() { root.hidden = true; delete document.documentElement.dataset.btFly; pid = null; st.x = st.y = 0; setBoost(false); setKnob(0, 0); },
    // vectơ lái hiện tại gộp kéo + bàn phím
    axis() { const k = st.keys, kx = (k.arrowright || k.d ? 1 : 0) - (k.arrowleft || k.a ? 1 : 0), ky = (k.arrowup || k.w ? 1 : 0) - (k.arrowdown || k.s ? 1 : 0);
      return { x: Math.max(-1, Math.min(1, st.x + kx)), y: Math.max(-1, Math.min(1, st.y + ky)) }; },
    info(a, v) { alt.textContent = `${t('fly.alt')}: ${Math.round(a).toLocaleString('vi-VN')} m · ${Math.round(v)} km/h`; },
    get boost() { return st.boost; }
  };
}
