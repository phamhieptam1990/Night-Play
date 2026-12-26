// Giao diện đi bộ: cần ảo trái (vùng ngón cái), thanh trên (Thoát + tên khu + gợi ý), nút ngữ cảnh (Vào trong / Ra boong / Đi tới …),
// nút Bỏ qua khi dịch chuyển, thông báo "Sắp có", lớp mờ chuyển cảnh. Chỉ hiện khi cần; cần mờ khi không chạm.
import { h } from './tt-dom.js';
import { t } from './tt-i18n.js';
import { TTHud } from './tt-hud.js';
import { speedButton } from './tt-walk-speed.js';

const coarse = matchMedia('(pointer: coarse)').matches;
export function createWalkUi(root, { onAxis, onExit, onCtx, onSkip, analog = false, speed = false }) {
  const knob = h('div', { class: 'tt-wknob' }), ring = h('div', { class: 'tt-wring' }, knob), pad = h('div', { class: 'tt-wpad', hidden: true, role: 'application' }, ring);
  const name = h('b'), exit = h('button', { class: 'tt-wexit tt-glass', type: 'button', onclick: () => onExit() });
  const hint = h('div', { class: 'tt-hud-hint tt-glass', role: 'status', hidden: true }), nameBox = h('div', { class: 'tt-wname tt-glass' }, name);
  exit.innerHTML = '<span class="tt-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5.500-7 6.500 7 6.500"/></svg></span>';
  const top = h('div', { class: 'tt-wtop tt-hs-top', hidden: true }, exit, nameBox);
  const ctx = h('button', { class: 'tt-ctx tt-glass', type: 'button', hidden: true, onclick: () => onCtx() });
  const skip = h('button', { class: 'tt-skip tt-glass', type: 'button', hidden: true, onclick: () => onSkip() });
  const toast = h('div', { class: 'tt-toast tt-glass', role: 'status', hidden: true });
  const fx = h('div', { class: 'tt-fx', 'aria-hidden': 'true' });
  root.append(fx, pad, top, ctx, skip, hint, toast);
  TTHud.slot('TL', exit, 5); TTHud.slot('TC', nameBox, 3); TTHud.slot('BL', pad, 5); TTHud.slot('BR', ctx, 5); TTHud.slot('BR', skip, 6); TTHud.slot('BC', hint, 2);
  const spd = speed ? speedButton(root, (msg) => api.toast(msg, 1600)) : null;
  let pid = null, R = 1, hintT = 0, toastT = 0, lab = { exit: '', ctx: '' };
  const axis = (e) => {
    const r = ring.getBoundingClientRect(); R = r.width / 2; let x = (e.clientX - (r.left + R)) / R, y = (e.clientY - (r.top + R)) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    knob.style.transform = `translate(${(x * R * 0.6).toFixed(1)}px, ${(y * R * 0.6).toFixed(1)}px)`; const d = l < 0.14 ? 0 : analog ? Math.min(1, (l - 0.14) / 0.7) / l : 1; onAxis(x * d, -y * d);   // analog: đẩy nhẹ đi chậm
  };
  const free = () => { pid = null; knob.style.transform = ''; pad.classList.remove('tt-on'); onAxis(0, 0); };
  pad.addEventListener('pointerdown', (e) => { pid = e.pointerId; pad.setPointerCapture(pid); pad.classList.add('tt-on'); axis(e); e.preventDefault(); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === pid) axis(e); });
  pad.addEventListener('pointerup', free); pad.addEventListener('pointercancel', free);
  const texts = () => {
    exit.setAttribute('aria-label', t('wk.exit')); exit.title = t('wk.exit'); skip.textContent = t('wk.skip'); pad.setAttribute('aria-label', t('wk.joy'));
    hint.textContent = t(coarse ? 'wk.hintT' : 'wk.hintD');
  };
  texts();
  const api = {
    texts,
    walking(on, title) {
      pad.hidden = top.hidden = !on; spd?.show(on); root.classList.toggle('tt-walking', on); if (!on) free();
      if (on) { name.textContent = title || ''; TTHud.title(nameBox); texts(); clearTimeout(hintT); hint.hidden = !TTHud.once('walkhint'); if (!hint.hidden) hintT = setTimeout(() => { hint.hidden = true; }, 6000); } else clearTimeout(hintT);
    },
    title(v) { name.textContent = v; TTHud.wake(); },
    ctx(label) { ctx.hidden = !label; if (label && ctx.textContent !== label) ctx.textContent = label; },
    skip(on) { skip.hidden = !on; root.classList.toggle('tt-skipping', !!on); },
    toast(msg, ms = 2600) { toast.textContent = msg; toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toast.hidden = true; }, ms); },
    hideToast() { clearTimeout(toastT); toast.hidden = true; },
    fx(dark, blur) { fx.style.background = `rgba(5,7,15,${dark.toFixed(3)})`; fx.style.backdropFilter = fx.style.webkitBackdropFilter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none'; fx.style.visibility = dark > 0.003 || blur > 0.2 ? 'visible' : 'hidden'; },
    lab, hintEl: hint, toastEl: toast
  };
  return api;
}
