// Khung chung của lớp "Máy móc · Thí nghiệm · Sổ": lớp phủ toàn màn hình (tiêu đề + Quay lại/Xong), trang con nạp lười, thẻ "Điều thật sự xảy ra" có nguồn, tải data/act.json.
import { h } from './tt-dom.js';
import { S } from './tt-state.js';
import { ta, bi } from './tt-act-i18n.js';
import { bindWide } from './tt-act-wide.js';

const PAGES = {
  hub: () => import('./tt-act-hub.js'), tel: () => import('./tt-act-telegraph.js'), mor: () => import('./tt-act-morse.js'), nest: () => import('./tt-act-nest.js'),
  boil: () => import('./tt-act-boiler.js'), door: () => import('./tt-act-doors.js'), lab: () => import('./tt-lab-ui.js'), tl: () => import('./tt-wreck-timeline.js'),
  log: () => import('./tt-log-book.js'), quiz: () => import('./tt-log-quiz.js'), mem: () => import('./tt-log-memorial.js')
};
let ov = null, stack = [], cache = {}, unwide = null;
const jget = (u) => (cache[u] ||= fetch(u).then((r) => r.json()).catch(() => null));
export const loadAct = () => jget('data/act.json');
export const loadSources = () => jget('data/sources.json').then((d) => Object.fromEntries((d?.sources || []).map((s) => [s.code, s])));
export const jsonOf = jget;
export const ensureCss = () => (ensureCss.p ||= new Promise((ok) => { const l = h('link', { rel: 'stylesheet', href: 'css/tt-act.css' }); l.onload = l.onerror = () => ok(); document.head.append(l); }));

/** Thẻ sự thật: tiêu đề, nội dung, mức chắc chắn, nguồn (tên đầy đủ + mã). */
export function factCard(c, extra) {
  const box = h('div', { class: 'ta-card' }, h('b', null, bi(c.title)), h('p', null, bi(c.body)), extra || null);
  const meta = h('div', { class: 'ta-meta' }, h('span', { class: 'ta-badge', 'data-c': c.certainty }, ta('cert.' + c.certainty)));
  const srcs = h('span', null, ta('src') + ': ' + (c.sources || []).join(', ')); meta.append(srcs); box.append(meta);
  loadSources().then((m) => { srcs.textContent = ta('src') + ': ' + (c.sources || []).map((k) => (m[k] ? bi(m[k].name) + ' (' + k + ')' : k)).join('; '); });
  return box;
}
/** Nút "Điều thật sự xảy ra" + ngăn trượt lên từ đáy (cuộn được); open() tự mở khi tương tác xong. */
export function realPanel(card) {
  const panel = h('div', { class: 'ta-real', hidden: true, role: 'region', 'aria-label': ta('real') }, factCard(card));
  const btn = h('button', { class: 'ta-btn ta-real-b', type: 'button', 'aria-expanded': 'false' }, ta('real'));
  const set = (v) => { panel.hidden = !v; btn.setAttribute('aria-expanded', String(v)); btn.dataset.on = v ? '1' : '0'; if (v) panel.scrollTop = 0; };
  btn.addEventListener('click', () => set(panel.hidden));
  return { btn, panel, open: () => set(true), close: () => set(false) };
}
export const stage = (...k) => h('div', { class: 'ta-stage' }, ...k);
export const svgEl = (html, cls, vb) => { const s = h('span', { class: cls || 'ta-svg' });
  s.innerHTML = '<svg viewBox="' + vb + '" role="img" aria-hidden="true" focusable="false">' + html + '</svg>'; return s; };
export const el = (name, a = {}) => { const e = document.createElementNS('http://www.w3.org/2000/svg', name); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
export const reduced = () => document.documentElement.dataset.ttMotion === 'reduce';
export const tell = (msg) => { const r = ov?.querySelector('.ta-live'); if (r) r.textContent = msg; };

export function isOpen() { return !!ov; }
export function close() {
  if (!ov) return; stack.forEach((p) => p.dispose?.()); stack = []; unwide?.(); unwide = null; ov.remove(); ov = null; document.removeEventListener('keydown', onKey, true); dispatchEvent(new Event('tt-act-closed'));
}
const onKey = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); back(); } };
const top = () => stack[stack.length - 1];
export function back() { if (stack.length <= 1) { close(); return; } stack.pop().dispose?.(); draw(); }
async function draw(cur) {
  const p = cur || top(); ov.querySelector('.ta-hd-t').textContent = p.title(); const body = ov.querySelector('.ta-body'); body.replaceChildren(p.el); body.scrollTop = 0;
  ov.querySelector('.ta-back').hidden = stack.length <= 1; ov.dataset.page = p.name; body.dataset.page = p.name;
}
export async function go(name, arg) {
  if (!ov) await openOverlay();
  const ld = PAGES[name]; if (!ld) return;
  const m = await ld(), ctx = { go, back, close, arg }, page = await m.default(ctx);
  if (!ov) return; page.name = name; page.title ||= () => ta(name); stack.push(page); draw(page);
}
async function openOverlay() {
  await ensureCss();
  const bk = h('button', { class: 'ta-hbtn ta-back', type: 'button', 'aria-label': ta('back'), onclick: () => back() }, '‹');
  const x = h('button', { class: 'ta-hbtn ta-x', type: 'button', onclick: () => close() }, ta('close'));
  ov = h('div', { class: 'ta-ov', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'ta-hd' }, bk, h('h2', { class: 'ta-hd-t' }), x), h('div', { class: 'ta-body' }), h('div', { class: 'ta-live', role: 'status', 'aria-live': 'polite' }));
  document.getElementById('tt-ui').append(ov); unwide = bindWide(ov, document.getElementById('tt-ui')); document.addEventListener('keydown', onKey, true); dispatchEvent(new Event('tt-act-opened'));
}
export const open = (name = 'hub', arg) => { if (ov) return; go(name, arg); };
export const lang = () => S.lang;
