// Thẻ loài kiểu iOS (sheet 3 nấc như Apple Maps, dùng kp-detent.js): nút ✕ góc phải, tên, nhãn IUCN, 4 ô số liệu, bạn có biết, hàng "Nguồn" gập.
import { h, icon } from '../js/kp-dom.js';
import { S, t, tr } from '../js/kp-state.js';
import { initDetents, SIDE } from '../js/kp-detent.js';
import { srcText } from './kp-card-srcen.js';
import { IUCN, iucnCode, depthRange, text, sizeText, sourceLabel, groupLabel } from './kp-species.js';

const fmtM = (n) => (n >= 1000 ? (n / 1000).toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 3 }) + ' km' : Math.round(n) + ' m');
export const depthText = (sp) => { const d = depthRange(sp); return d.max > d.min ? `${fmtM(d.min)} – ${fmtM(d.max)}` : fmtM(d.min); };
export function iucnBadge(sp) {
  const c = iucnCode(sp), [bg, ink] = IUCN[c] || IUCN.NE;
  const b = h('span', { class: 'kp-iucn', title: t('iucn.' + c) }, h('b', null, c), ' ', t('iucn.' + c));
  b.style.background = bg; b.style.color = ink; return b;
}
const tile = (label, val) => h('div', { class: 'kp-tile' }, h('span', { class: 'kp-tl' }, label), h('span', { class: 'kp-tv' }, val));

// Tên ngắn của nguồn dữ liệu theo địa chỉ; phần còn lại của tiêu đề thành dòng mờ.
const HOSTS = [[/gbif\.org/, 'GBIF'], [/marinespecies\.org/, 'WoRMS'], [/fishbase\./, 'FishBase'], [/iucnredlist\.org/, 'IUCN Red List'],
  [/iucn\.org/, 'IUCN'], [/fisheries\.noaa\.gov/, 'NOAA Fisheries'], [/wikipedia\.org/, 'Wikipedia']];
function shortSource(title, url) {
  if (!url) return [title, ''];
  const u = new URL(url, location.href), name = HOSTS.find(([re]) => re.test(u.hostname))?.[1];
  if (!name) return [u.hostname.replace(/^www\./, ''), title];
  const rest = title.startsWith(name) ? title.slice(name.length) : title;
  return [name, rest.replace(/^[\s:·–-]+/, '').replace(/^\((.*?)\)\s*:?\s*/, '$1 · ').replace(/ · $/, '')];
}
function srcRow(rawName, rawDetail, url) {
  const name = srcText(rawName, S.lang), detail = srcText(rawDetail, S.lang);
  const main = h('span', { class: 'kp-src-main' }, h('span', { class: 'kp-src-name' }, name), detail ? h('span', { class: 'kp-src-sub' }, detail) : null);
  if (!url) return h('li', null, h('span', { class: 'kp-src-plain' }, main));
  return h('li', null, h('a', { href: url, target: '_blank', rel: 'noopener' }, main, h('span', { class: 'kp-src-out', 'aria-hidden': 'true' }, '↗')));
}
// li do thế giới tạo ("<b>nhãn:</b> “tên” — tác giả, giấy phép. <a>nguồn</a>" hoặc chỉ một liên kết) → một hàng thống nhất
function toRow(li) {
  const a = li.querySelector('a'), b = li.querySelector('b'), all = li.textContent.trim();
  if (!b && (!a || a.textContent.trim() === all)) return srcRow(...shortSource(all, a?.href), a?.href);
  const rest = li.cloneNode(true); rest.querySelectorAll('a, b').forEach((n) => n.remove());
  const label = b ? b.textContent.replace(/:\s*$/, '') : '', detail = rest.textContent.trim();
  return srcRow(label || detail, label ? detail : '', a?.href);
}
const srcGroup = (title, rows) => h('section', { class: 'kp-src-g' }, h('h3', { class: 'kp-grp-t' }, title), h('ul', { class: 'kp-srcl' }, rows));

// extras: { afterTiles(sp) → [Node], afterSources(sp) → [Node] } để thế giới thêm phần riêng (so sánh kích thước, tiếng thật, ghi công)
export function initCard(root, { onClose, extras } = {}) {
  const grip = h('button', { class: 'kp-grip', type: 'button', 'aria-label': t('card.more') }, h('span'));
  const nav = h('div', { class: 'kp-card-nav', 'aria-hidden': 'true' });
  const x = h('button', { class: 'kp-x', type: 'button', 'aria-label': t('card.close') }, icon('close'));
  const body = h('div', { class: 'kp-card-body' });
  const el = h('section', { class: 'kp-card', role: 'dialog', 'aria-label': t('a11y.card'), hidden: true }, grip, nav, x, body);
  root.append(el);
  const det = initDetents(el);
  let cur = null, opener = null, srcOpen = false, swipeY = null;
  body.addEventListener('scroll', () => { el.dataset.scrolled = body.scrollTop > 40 ? '1' : '0'; }, { passive: true });
  grip.addEventListener('click', () => det.cycle());
  function close() {
    if (el.hidden) return;
    const here = el.contains(document.activeElement) || document.activeElement === document.body;
    el.hidden = true; cur = null; document.documentElement.removeAttribute('data-kp-card'); onClose?.();
    if (here && opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  }
  x.addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.hidden && !document.querySelector('.kp-scrim')) close(); });
  // điện thoại: đang ở nấc nhỏ mà vuốt xuống tiếp thì đóng
  el.addEventListener('touchstart', (e) => { swipeY = !matchMedia(SIDE).matches && det.idx === 0 ? e.touches[0].clientY : null; }, { passive: true });
  el.addEventListener('touchend', (e) => { if (swipeY != null && e.changedTouches[0].clientY - swipeY > 60) close(); swipeY = null; });

  // Hàng "Nguồn" gập: nhóm dữ liệu + nhóm ghi công (mô hình, ảnh, âm thanh) do thế giới thêm
  function sources(sp, after, inline) {
    const groups = [], data = (sp.sources || []).map(sourceLabel).map((s) => srcRow(...shortSource(s.title, s.url), s.url));
    if (data.length) groups.push(srcGroup(t('card.data'), data));
    for (const ul of inline) {   // nguồn nằm rải trong phần riêng (kỷ lục, di cư…) cũng gom vào đây
      groups.push(srcGroup(ul.closest('.kp-grp')?.querySelector('.kp-grp-t')?.textContent || t('card.data'), [...ul.children].map(toRow))); ul.remove();
    }
    const media = after.flatMap((n) => [...n.querySelectorAll('li')]).map(toRow);
    if (media.length) groups.push(srcGroup(t('card.media'), media));
    if (!groups.length) return null;
    const count = groups.reduce((n, g) => n + g.querySelectorAll('li').length, 0);
    const panel = h('div', { class: 'kp-src-panel', id: 'kp-src-panel' }, groups);
    panel.hidden = !srcOpen;
    const btn = h('button', { class: 'kp-src-btn', type: 'button', 'aria-expanded': String(srcOpen), 'aria-controls': 'kp-src-panel' },
      h('span', { class: 'kp-src-title' }, t('card.sources')), h('span', { class: 'kp-src-n' }, String(count)), icon('chev'));
    const box = h('div', { class: 'kp-src' }, btn, panel);
    btn.addEventListener('click', () => {
      srcOpen = !srcOpen; panel.hidden = !srcOpen; btn.setAttribute('aria-expanded', String(srcOpen));
      if (!srcOpen) return;
      if (!matchMedia(SIDE).matches && det.idx < 2) det.set(2, true);
      if (box.offsetTop - body.scrollTop > body.clientHeight / 2) body.scrollTo({ top: box.offsetTop - 60, behavior: S.reduceMotion ? 'auto' : 'smooth' });
    });
    return box;
  }
  function build(sp) {
    const alt = S.lang === 'vi' ? sp.name?.en : sp.name?.vi, facts = (sp.facts && (sp.facts[S.lang] || sp.facts.vi)) || [], more = facts.slice(1);
    nav.textContent = tr(sp.name); x.setAttribute('aria-label', t('card.close'));
    const kind = [alt || null, sp.sci ? h('i', null, sp.sci) : null, sp.group ? groupLabel(sp.group, t).replace(/ /g, '\u00a0') : null].filter(Boolean);
    const mine = extras?.afterTiles?.(sp)?.filter(Boolean) || [], after = extras?.afterSources?.(sp)?.filter(Boolean) || [];
    const inline = mine.flatMap((n) => [...n.querySelectorAll('ul.kp-srcs')]);
    body.replaceChildren(...[
      h('div', { class: 'kp-sh-head' }, h('h2', { class: 'kp-name' }, tr(sp.name)), h('p', { class: 'kp-kind' }, kind.flatMap((k, i) => (i ? ['\u00a0· ', k] : [k])))),
      h('div', { class: 'kp-iucn-row' }, iucnBadge(sp), sp.vnRedList ? h('span', { class: 'kp-vn' }, t('card.vn') + ': ' + text(sp.vnRedList, tr)) : null),
      facts[0] ? h('p', { class: 'kp-sum' }, facts[0]) : null,
      h('div', { class: 'kp-tiles' }, tile(t('card.size'), sizeText(sp, tr, S.lang) || '–'),
        tile(...(typeof sp.depthTile === 'function' ? Object.values(sp.depthTile()) : [t('card.depth'), depthText(sp)])),
        tile(t('card.diet'), text(sp.diet, tr) || '–'), tile(t('card.move'), t('move.' + sp.move))),
      ...mine,
      more.length ? h('section', { class: 'kp-grp' }, h('h3', { class: 'kp-grp-t' }, t('card.facts')),
        more.length > 1 ? h('ul', { class: 'kp-facts' }, more.map((f) => h('li', null, f))) : h('p', { class: 'kp-facts' }, more[0])) : null,
      sources(sp, after, inline)].filter(Boolean));
    el.dataset.scrolled = '0';
  }
  return {
    el, get species() { return cur; }, close,
    open(sp) {
      const from = document.activeElement;
      if (!el.contains(from)) opener = from && from !== document.body ? from : null;
      cur = sp; srcOpen = false; build(sp); el.hidden = false; body.scrollTop = 0; document.documentElement.dataset.kpCard = '1';
      el.classList.remove('kp-in'); void el.offsetWidth; el.classList.add('kp-in');
      det.set(1, true); requestAnimationFrame(() => det.refresh());
      if (opener?.matches(':focus-visible')) x.focus({ preventScroll: true });   // mở bằng bàn phím thì đưa focus vào thẻ
    },
    rebuild() { if (cur) { const y = body.scrollTop; build(cur); body.scrollTop = y; } }
  };
}
