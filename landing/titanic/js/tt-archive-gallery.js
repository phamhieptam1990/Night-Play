// Thư viện "Ảnh tư liệu 1912": xem toàn màn hình, vuốt/chạm trượt ngang (scroll-snap), có chú thích, ngày, nơi chốn và nguồn từng ảnh. Cũng xuất nhóm công tắc cho Cài đặt.
import { h } from './tt-dom.js';
import { S, setSetting } from './tt-state.js';
import { cells, group, switchRow } from './tt-cells.js';
import { rerenderSheet, closeSheet } from './tt-sheet.js';
import { at, al } from './tt-archive-i18n.js';
import { archiveData, photoUrl, credit } from './tt-archive.js';

const IC = { x: '<path d="M6 6l12 12M18 6 6 18"/>', prev: '<path d="m15 5.500-7 6.500 7 6.500"/>', next: '<path d="m9 5.500 7 6.500-7 6.500"/>',
  photo: '<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><circle cx="9" cy="10.500" r="1.800"/><path d="m4 17 5-4.500 3.500 3 3-2.500L20 16"/>' };
export const icon = (n) => { const s = h('span', { class: 'tt-ic', 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`; return s; };
const commonsUrl = (p) => 'https://commons.wikimedia.org/wiki/File:' + p.commons;

export function createGallery(root) {
  let el = null, prevFocus = null, photos = [], track = null, count = null, idx = 0;
  const go = (i, smooth = true) => { idx = Math.max(0, Math.min(photos.length - 1, i)); track.scrollTo({ left: idx * track.clientWidth, behavior: smooth ? 'smooth' : 'instant' }); mark(); };
  const mark = () => { count.textContent = `${idx + 1} ${at('of')} ${photos.length}`; el.querySelector('.tt-ar-prev').disabled = idx === 0;
    el.querySelector('.tt-ar-next').disabled = idx === photos.length - 1; };
  const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'ArrowRight') go(idx + 1); else if (e.key === 'ArrowLeft') go(idx - 1); };
  function slide(p) {
    const im = h('img', { src: photoUrl(p), alt: al(p.title), loading: 'lazy', decoding: 'async', draggable: 'false', width: p.w, height: p.h });
    return h('figure', { class: 'tt-ar-slide' }, h('div', { class: 'tt-ar-imgw' }, im, h('i', { class: 'tt-ar-g' })),
      h('figcaption', { class: 'tt-ar-fc' }, h('h2', null, al(p.title)), h('p', { class: 'tt-ar-meta' }, `${S.lang === 'en' ? p.dateEn : p.date} · ${p.place}`), h('p',
        { class: 'tt-ar-cap' }, al(p.cap)),
        h('p', { class: 'tt-ar-src' }, credit(p) + '. ', h('a', { href: commonsUrl(p), target: '_blank', rel: 'noopener' }, at('src') + ': Wikimedia Commons'))));
  }
  async function open(id) {
    if (el) return; const d = await archiveData(); photos = d.photos; if (!photos.length) return;
    prevFocus = document.activeElement; closeSheet();
    const x = h('button', { class: 'tt-ar-x tt-glass', type: 'button', 'aria-label': at('close'), onclick: close }, icon('x'));
    count = h('span', { class: 'tt-ar-count' });
    const pv = h('button', { class: 'tt-ar-b tt-ar-prev tt-glass', type: 'button', 'aria-label': at('prev'), onclick: () => go(idx - 1) }, icon('prev'));
    const nx = h('button', { class: 'tt-ar-b tt-ar-next tt-glass', type: 'button', 'aria-label': at('next'), onclick: () => go(idx + 1) }, icon('next'));
    track = h('div', { class: 'tt-ar-track', tabindex: '0' }, photos.map(slide));
    el = h('div', { class: 'tt-ar-gal', role: 'dialog', 'aria-modal': 'true', 'aria-label': at('title') }, track,
      h('div', { class: 'tt-ar-top' }, h('b', null, at('title')), count, x), h('div', { class: 'tt-ar-nav' }, pv, nx));
    root.append(el); root.classList.add('tt-ar-open'); document.addEventListener('keydown', key, true);
    let t = 0; track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { idx = Math.round(track.scrollLeft / track.clientWidth); mark(); }, 90); }, { passive: true });
    const start = Math.max(0, photos.findIndex((p) => p.id === id)); go(start, false); x.focus();
  }
  function close() {
    if (!el) return; document.removeEventListener('keydown', key, true); el.remove(); el = null; root.classList.remove('tt-ar-open'); prevFocus && prevFocus.focus && prevFocus.focus();
  }
  return { open, close, isOpen: () => !!el };
}
let shared = null; export const setGallery = (g) => { shared = g; };
export const archiveGroup = () => group(at('title'), cells(
  switchRow(at('vin'), S.vintage === true, () => { setSetting({ vintage: !S.vintage }); rerenderSheet(); }, at('vinNote')),
  h('button', { class: 'tt-cell', type: 'button', onclick: () => shared && shared.open() }, h('span', { class: 'tt-cell-l' }, at('open')))), at('galNote'));
