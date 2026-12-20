// Lớp UI cho cảnh đi bộ (iOS style): cần ảo ngón cái trái, nút nhảy ngón cái phải, nhãn nơi đến + "Mô phỏng", chip số đo, gợi ý điều khiển.
// Nói với 3D CHỈ bằng sự kiện: gửi vt:walk-axis {x,y}, vt:walk-jump; nhận vt:scene, vt:walk-info, vt:walk-stat. Nạp 3D (vt-walk.js) khi __vt sẵn sàng.
import { h, icon } from './vt-ui-dom.js';
import { S, onLang } from './vt-ui-state.js';

const TX = {
  vi: { jump: 'Nhảy', joy: 'Cần đi bộ', sim: 'Mô phỏng', real: 'Dữ liệu độ cao thật', hintT: 'Kéo cần bên trái để đi · vuốt bên phải để nhìn', hintB: 'Kéo cần bên trái để lái · vuốt bên phải để nhìn quanh', hintD: 'WASD để đi · kéo chuột để nhìn · Space để nhảy', hintDB: 'WASD để lái thuyền · kéo chuột để nhìn quanh',
    g: 'g', m: 'm', head: 'Hướng', edge: 'Gần biên vùng đi được', halong: 'Vịnh Hạ Long 3D', halongSub: 'Lái thuyền giữa các đảo đá vôi' },
  en: { jump: 'Jump', joy: 'Walk stick', sim: 'Simulation', real: 'Real elevation data', hintT: 'Drag the left stick to walk · swipe right to look', hintB: 'Drag the left stick to steer · swipe right to look around', hintD: 'WASD to walk · drag to look · Space to jump', hintDB: 'WASD to steer the boat · drag to look around',
    g: 'g', m: 'm', head: 'Heading', edge: 'Near the edge of the walkable area', halong: 'Ha Long Bay 3D', halongSub: 'Sail among the limestone islands' },
};
export const walkText = (k) => (TX[S.lang] || TX.vi)[k];
const send = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));
export function halongEntry(c) { // nút lối vào "Vịnh Hạ Long 3D" trong sheet Việt Nam: điểm đặt chân đầu tiên
  if (!c || c.id !== 'VNM') return null;
  return h('div', { class: 'vt-wk-entry' }, h('button', { class: 'vt-b vt-b-fill vt-wk-go', type: 'button', onclick: () => send('vt:go', { scene: 'walk', id: 'halong', from: 'country' }) },
    h('b', null, walkText('halong')), h('small', null, walkText('halongSub') + ' · ' + walkText('sim').toLowerCase())));
}
const coarse = matchMedia('(pointer: coarse)').matches;

export function initWalkUi(root) {
  const mount = () => (window.__vt ? import('./vt-walk.js').then((m) => m.initWalk(window.__vt)).catch((e) => console.error('vt-walk', e)) : setTimeout(mount, 200)); mount();
  const knob = h('div', { class: 'vt-wk-knob' }), pad = h('div', { class: 'vt-wk-pad', role: 'application', 'aria-label': walkText('joy') }, h('div', { class: 'vt-wk-ring' }, knob));
  const jump = h('button', { class: 'vt-wk-jump vt-circ', type: 'button', 'aria-label': walkText('jump') }, icon('chevron'), h('span', null, walkText('jump')));
  const stat = h('div', { class: 'vt-wk-stat', 'aria-live': 'off' }), lab = h('div', { class: 'vt-wk-lab' }, h('b'), h('span', { class: 'vt-wk-badge' }), stat), hint = h('div', { class: 'vt-wk-hint', role: 'status' }, h('span'));
  const wrap = h('div', { class: 'vt-wk', hidden: true }, pad, jump, lab, hint); root.append(wrap);
  let info = null, kind = 'terrain', hintT = 0, pid = null, R = 1;
  const apply = () => {
    if (!info) return; lab.firstChild.textContent = info.name[S.lang] || info.name.vi; const b = lab.children[1]; b.textContent = info.sim ? walkText('sim') : walkText('real'); b.dataset.k = info.sim ? 'sim' : 'real';
    hint.firstChild.textContent = walkText(coarse ? (kind === 'halong' ? 'hintB' : 'hintT') : (kind === 'halong' ? 'hintDB' : 'hintD'));
    jump.firstChild.nextSibling.textContent = walkText('jump'); jump.setAttribute('aria-label', walkText('jump')); pad.setAttribute('aria-label', walkText('joy'));
  };
  function axis(e) { const r = pad.firstChild.getBoundingClientRect(); R = r.width / 2; let x = (e.clientX - (r.left + R)) / R, y = (e.clientY - (r.top + R)) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    knob.style.transform = `translate(${x * R * 0.62}px, ${y * R * 0.62}px)`; const dz = l < 0.12 ? 0 : 1; send('vt:walk-axis', { x: x * dz, y: -y * dz }); }
  const free = () => { pid = null; knob.style.transform = ''; pad.classList.remove('vt-on'); send('vt:walk-axis', { x: 0, y: 0 }); };
  pad.addEventListener('pointerdown', (e) => { pid = e.pointerId; pad.setPointerCapture(pid); pad.classList.add('vt-on'); axis(e); e.preventDefault(); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === pid) axis(e); }); pad.addEventListener('pointerup', free); pad.addEventListener('pointercancel', free);
  jump.addEventListener('pointerdown', (e) => { e.preventDefault(); send('vt:walk-jump'); });
  window.addEventListener('vt:scene', (e) => { const on = (e.detail || {}).scene === 'walk'; wrap.hidden = !on; if (!on) { free(); info = null; stat.textContent = ''; hint.classList.remove('vt-in'); } });
  window.addEventListener('vt:walk-info', (e) => { info = e.detail; kind = info.kind; wrap.dataset.kind = kind; jump.hidden = kind === 'halong'; apply();
    hint.firstChild.textContent = walkText(coarse ? (kind === 'halong' ? 'hintB' : 'hintT') : (kind === 'halong' ? 'hintDB' : 'hintD')); hint.classList.remove('vt-in'); void hint.offsetWidth; hint.classList.add('vt-in');
    clearTimeout(hintT); hintT = setTimeout(() => hint.classList.remove('vt-in'), 7000); });
  window.addEventListener('vt:walk-stat', (e) => { const d = e.detail || {}; if (!info) return; const fmt = (n) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 2 });
    stat.textContent = d.edge > 0.2 ? walkText('edge') : kind === 'halong' ? `${walkText('head')} ${Math.round(d.heading)}°` : `${walkText('g')} ${fmt(info.g)} m/s² · ${d.dist} ${walkText('m')}`; });
  onLang(apply);
  const T = new URLSearchParams(location.search).get('walkui'); // móc kiểm giao diện không cần WebGL: ?walkui=halong|sao-hoa|mat-trang
  if (T) setTimeout(() => { const hl = T === 'halong', ev = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d })); ev('vt:scene', { scene: 'walk', id: T });
    ev('vt:walk-info', { id: T, name: { vi: hl ? 'Vịnh Hạ Long · cảnh dựng, mô phỏng' : 'Biển Tĩnh Lặng, Mặt Trăng · LROC / NASA', en: hl ? 'Ha Long Bay · artistic simulation' : 'Mare Tranquillitatis, Moon · LROC / NASA' }, sim: hl, kind: hl ? 'halong' : 'terrain', g: 1.62 });
    ev('vt:walk-stat', { dist: 12, heading: 40, edge: 0 }); }, 1200);
}
