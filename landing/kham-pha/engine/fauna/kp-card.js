// Thẻ loài kiểu iOS (sheet 3 nấc như Apple Maps, dùng kp-detent.js): tên vi/en/khoa học, nhãn IUCN, kích thước, thức ăn, độ sâu, cách di chuyển, bạn có biết, nguồn.
import { h, icon } from '../js/kp-dom.js';
import { S, t, tr } from '../js/kp-state.js';
import { initDetents } from '../js/kp-detent.js';
import { IUCN, iucnCode, depthRange, text, sizeText, sourceLabel, groupLabel } from './kp-species.js';

const fmtM = (n) => (n >= 1000 ? (n / 1000).toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 3 }) + ' km' : Math.round(n) + ' m');
export const depthText = (sp) => { const d = depthRange(sp); return d.max > d.min ? `${fmtM(d.min)} – ${fmtM(d.max)}` : fmtM(d.min); };
export function iucnBadge(sp) {
  const c = iucnCode(sp), [bg, ink] = IUCN[c] || IUCN.NE;
  const b = h('span', { class: 'kp-iucn', title: t('iucn.' + c) }, h('b', null, c), ' ', t('iucn.' + c));
  b.style.background = bg; b.style.color = ink; return b;
}
const tile = (label, val) => h('div', { class: 'kp-tile' }, h('span', { class: 'kp-tl' }, label), h('span', { class: 'kp-tv' }, val));
const rowDl = (label, val) => h('div', { class: 'kp-row' }, h('dt', null, label), h('dd', null, val));

// extras: { afterTiles(sp) → [Node], afterSources(sp) → [Node] } để thế giới thêm phần riêng (so sánh kích thước, tiếng thật, ghi công)
export function initCard(root, { onClose, extras } = {}) {
  const grip = h('button', { class: 'kp-grip', type: 'button', 'aria-label': t('card.more') }, h('span'));
  const nav = h('div', { class: 'kp-card-nav', 'aria-hidden': 'true' });
  const body = h('div', { class: 'kp-card-body' });
  const el = h('section', { class: 'kp-card', role: 'dialog', 'aria-label': t('a11y.card'), hidden: true }, grip, nav, body);
  root.append(el);
  const det = initDetents(el);
  let cur = null;
  body.addEventListener('scroll', () => { el.dataset.scrolled = body.scrollTop > 40 ? '1' : '0'; }, { passive: true });
  grip.addEventListener('click', () => det.cycle());
  function close() {
    if (el.hidden) return;
    el.hidden = true; cur = null; document.documentElement.removeAttribute('data-kp-card'); onClose?.();
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.hidden && !document.querySelector('.kp-scrim')) close(); });
  function build(sp) {
    const alt = S.lang === 'vi' ? sp.name?.en : sp.name?.vi, facts = (sp.facts && (sp.facts[S.lang] || sp.facts.vi)) || [];
    nav.textContent = tr(sp.name);
    const more = h('button', { class: 'kp-b kp-b-tint kp-more-btn', type: 'button', 'aria-expanded': 'false', onclick: () => { det.cycle(); more.setAttribute('aria-expanded',
      det.idx === 2 ? 'true' : 'false'); } }, t('card.more'), icon('chev'));
    const srcs = (sp.sources || []).map(sourceLabel).map((s) => h('li', null, s.url ? h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title) : s.title));
    body.replaceChildren(...[
      h('div', { class: 'kp-sh-head' }, h('h2', { class: 'kp-name' }, tr(sp.name)),
        h('p', { class: 'kp-kind' }, alt ? alt + ' · ' : '', h('i', null, sp.sci || ''))),
      h('div', { class: 'kp-iucn-row' }, iucnBadge(sp), sp.vnRedList ? h('span', { class: 'kp-vn' }, t('card.vn') + ': ' + text(sp.vnRedList, tr)) : null),
      facts[0] ? h('p', { class: 'kp-sum' }, facts[0]) : null,
      h('div', { class: 'kp-tiles' }, tile(t('card.size'), sizeText(sp, tr, S.lang) || '–'), tile(...(typeof sp.depthTile === 'function' ? Object.values(sp.depthTile()) : [t('card.depth'), depthText(sp)])),
        tile(t('card.diet'), text(sp.diet, tr) || '–'), tile(t('card.move'), t('move.' + sp.move))),
      ...(extras?.afterTiles?.(sp) || []),
      h('div', { class: 'kp-card-act' }, more, h('button', { class: 'kp-b kp-b-fill', type: 'button', onclick: close }, t('card.close'))),
      facts.length > 1 ? h('section', { class: 'kp-grp' }, h('h3', { class: 'kp-grp-t' }, t('card.facts')), h('ul', { class: 'kp-facts' }, facts.slice(1).map((f) => h('li', null, f)))) : null,
      h('dl', { class: 'kp-rows' }, rowDl(t('card.sci'), h('i', null, sp.sci || '')), rowDl(t('card.group'), groupLabel(sp.group || '–', t))),
      srcs.length ? h('section', { class: 'kp-grp' }, h('h3', { class: 'kp-grp-t' }, t('card.sources')), h('ul', { class: 'kp-srcs' }, srcs)) : null,
      ...(extras?.afterSources?.(sp) || [])].filter(Boolean));
    body.scrollTop = 0; el.dataset.scrolled = '0';
  }
  return {
    el, get species() { return cur; }, close,
    open(sp) {
      cur = sp; build(sp); el.hidden = false; document.documentElement.dataset.kpCard = '1';
      el.classList.remove('kp-in'); void el.offsetWidth; el.classList.add('kp-in');
      det.set(1, true); requestAnimationFrame(() => det.refresh());
    },
    rebuild() { if (cur) build(cur); }
  };
}
