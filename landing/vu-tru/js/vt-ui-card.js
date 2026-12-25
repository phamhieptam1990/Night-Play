// Sheet thông tin thiên thể (3 nấc kiểu Apple Maps trên điện thoại dọc; cột bên phải khi ngang/máy tính).
import { h, icon } from './vt-ui-dom.js';
import { t, tr, onLang } from './vt-ui-state.js';
import { head, summary, tiles, detail, runCounts } from './vt-ui-card-body.js';
import { stagger } from './vt-ui-fx.js';
import { foldButton, scrolledAt, syncFold } from './vt-ui-fold.js';
import { initDetents } from './vt-ui-detent.js';
import { voiceBtn } from './vt-ui-voice.js';

let el, data, curId = null, dt = null, moreBtn = null;
const go = (scene, id, mode) => window.dispatchEvent(new CustomEvent('vt:go', { detail: { scene, id, mode } }));
const landLabel = (b) => (b.surface ? t('card.land') : b.group === 'star' ? t('card.landSun') : t('card.landGiant'));
function syncMore(i) {
  if (!moreBtn) return;
  const open = i === 2; moreBtn.setAttribute('aria-expanded', String(open)); moreBtn.firstChild.textContent = open ? t('card.less') : t('card.more');
}
function render() {
  const b = data.byId[curId]; if (!b) return;
  moreBtn = h('button', { class: 'vt-b vt-b-tint vt-more-btn', type: 'button', 'aria-controls': 'vt-more', 'aria-expanded': 'false', onclick: () => { dt.set(dt.idx === 2 ? 1 : 2); } },
    h('span', null, t('card.more')), icon('chevron'));
  const isEarth = b.id === 'trai-dat'; // Trái Đất: vào cảnh địa cầu + quốc gia thay vì hạ cánh
  const land = h('button', { class: 'vt-b vt-b-fill vt-land-btn', type: 'button', onclick: () => (isEarth ? go('earth') : go('pano', b.id, b.surface ? 'land' : b.group === 'star' ? 'hold' : 'float')) }, isEarth ? t('ctry.explore') : landLabel(b));
  const act = h('div', { class: 'vt-card-act' }, land, moreBtn, voiceBtn('b-' + b.id)); stagger([act], 2);
  const body = h('div', { class: 'vt-card-body' }, head(b), act, summary(b), tiles(b), detail(b, data.byId, data.meta));
  stagger([body.querySelector('.vt-tiles')], 4);
  const grip = h('button', { class: 'vt-grip', type: 'button', 'aria-label': t('a11y.sheetDrag'), onclick: () => { if (!el._swallow) dt.cycle(); } }, h('span'));
  const nav = h('div', { class: 'vt-card-nav', 'aria-hidden': 'true' }, tr(b.name));
  body.addEventListener('scroll', () => { el.dataset.scrolled = body.scrollTop > scrolledAt() ? '1' : '0'; }, { passive: true });
  el.replaceChildren(grip, nav, foldButton(), body); el.dataset.scrolled = '0';
  el.setAttribute('aria-label', t('a11y.cardOpen', { name: tr(b.name) }));
  syncFold(); syncMore(dt.idx); runCounts(el);
  requestAnimationFrame(() => dt.refresh());
}
export function showCard(id) {
  if (!data.byId[id]) return hideCard();
  const fresh = id !== curId; curId = id;
  el.hidden = false; document.documentElement.dataset.vtCard = '1'; render();
  if (fresh) { el.classList.remove('vt-in'); void el.offsetWidth; if (!el.inert) el.classList.add('vt-in'); dt.set(1, true); }
}
export function setDetent(i, instant) { if (dt) dt.set(i, instant); }
export function hideCard() { curId = null; el.hidden = true; el.classList.remove('vt-in'); delete document.documentElement.dataset.vtCard; syncFold(); }
export function initCard(root, d) {
  data = d; el = h('aside', { class: 'vt-card', id: 'vt-card', 'data-float-panel': true, 'data-detent': '1', hidden: true }); root.append(el);
  dt = initDetents(el, syncMore);
  onLang(() => { if (curId) render(); });
  window.addEventListener('vt:settings', () => requestAnimationFrame(() => { if (curId) dt.refresh(); }));
}
