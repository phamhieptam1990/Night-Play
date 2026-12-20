// Màn xem trước ảnh kiểu iOS: ảnh có khung, đổi kiểu khung, Chia sẻ (Web Share kèm tệp; không hỗ trợ thì Tải về), Tải về, Chụp lại.
import { h } from './vt-ui-dom.js';
import { S, onLang } from './vt-ui-state.js';
import { st } from './vt-share-text.js';
import { compose, toBlob } from './vt-share-frame.js';

const KINDS = [['film', 'film'], ['square', 'square'], ['story', 'story']];
const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function openPreview({ raw, pl, kind, onAgain, onKind }) {
  let url = null, blob = null, k = kind;
  const img = h('img', { class: 'vt-pv-img', alt: st('preview') }), seg = h('div', { class: 'vt-seg vt-pv-seg', role: 'group', 'aria-label': st('frameLbl') });
  const file = () => new File([blob], 'khampha-vutru-' + slug(pl.name.en || pl.name.vi) + '.jpg', { type: 'image/jpeg' });
  const canShare = () => { try { return !!(blob && navigator.canShare && navigator.canShare({ files: [file()] })); } catch (e) { return false; } };
  const download = () => { const a = h('a', { href: url, download: file().name }); document.body.append(a); a.click(); a.remove(); };
  const share = async () => { try { await navigator.share({ files: [file()], title: st('shareTitle'), text: pl.name[S.lang] + ' · ' + st('url') }); } catch (e) { if (!e || e.name !== 'AbortError') download(); } };
  const primary = h('button', { class: 'vt-b vt-b-fill vt-pv-main', type: 'button', onclick: () => (canShare() ? share() : download()) });
  const again = h('button', { class: 'vt-b vt-b-tint', type: 'button', onclick: () => { close(); onAgain(); } });
  const save = h('button', { class: 'vt-b vt-b-tint', type: 'button', onclick: download });
  const closeB = h('button', { class: 'vt-hbtn vt-pv-done', type: 'button', onclick: () => { close(); onAgain(true); } });
  const ov = h('div', { class: 'vt-shot-pv', role: 'dialog', 'aria-modal': 'true', tabindex: '-1', 'aria-label': st('previewT') }, h('div', { class: 'vt-pv-top' }, h('h2', { class: 'vt-pv-t' }), closeB), h('div', { class: 'vt-pv-stage' }, img), seg,
    h('div', { class: 'vt-pv-acts' }, primary, h('div', { class: 'vt-pv-row' }, again, save)));
  const labels = () => { ov.querySelector('.vt-pv-t').textContent = st('previewT'); closeB.textContent = st('close'); again.textContent = st('again'); save.textContent = st('save'); primary.textContent = canShare() ? st('share') : st('save');
    seg.replaceChildren(...KINDS.map(([v, key]) => h('button', { class: 'vt-segb', type: 'button', 'aria-pressed': String(k === v), onclick: () => { k = v; onKind && onKind(v); draw(); } }, st(key)))); };
  async function draw() { blob = await toBlob(compose(raw, k, pl)); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); img.src = url; labels(); }
  const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); onAgain(true); } };
  function close() { document.removeEventListener('keydown', key, true); ov.remove(); if (url) URL.revokeObjectURL(url); }
  document.addEventListener('keydown', key, true); document.body.append(ov); draw(); ov.focus({ preventScroll: true });
  onLang(() => { if (ov.isConnected) labels(); });
}
