// Dựng HTML mega-menu từ nav-data.json: nút trên thanh, panel kính (desktop) và nội dung sheet (mobile). Không có dữ liệu cứng ở đây.
import { NAV, tx, pick } from './np-nav-i18n.js';
import { icon, iconOrGlyph } from './np-nav-icons.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const isOn = (m, active) => (m.match || []).includes(active);

export function triggerLi(m, lang, active) {
  return '<li class="np-grp"><button type="button" class="np-it np-gb" data-m="' + m.id + '" aria-haspopup="true" aria-expanded="false" aria-controls="np-mega"' + (isOn(m, active) ? ' aria-current="true"' : '') + '>'
    + '<span class="np-ic">' + icon(m.icon) + '</span><span class="np-lb"><span class="np-lf">' + esc(pick(m.label, lang)) + '</span><span class="np-ls">' + esc(pick(m.short, lang)) + '</span></span>'
    + '<span class="np-chev">' + icon('chev') + '</span></button></li>';
}
let seq = 0; // thứ tự mục để các mục trượt vào so le (--i)
const item = (i, lang) => '<li><a class="np-mi" data-i="' + esc(i.id || '') + '" style="--i:' + (seq++) + '" href="' + esc(pick(i.href, lang)) + '"><span class="np-mic">' + iconOrGlyph(i.ic || 'go') + '</span><span class="np-mt"><span class="np-mh"><b>' + esc(pick(i.label, lang)) + '</b>'
  + (i.badge ? '<i class="np-bd' + (/^(Mới|New)$/.test(pick(i.badge, lang)) ? ' np-bn' : '') + '">' + esc(pick(i.badge, lang)) + '</i>' : '') + '</span>' + (i.desc ? '<small>' + esc(pick(i.desc, lang)) + '</small>' : '') + '</span></a></li>';
export const featHtml = (f, lang) => '<a class="np-feat" style="--i:5" href="' + esc(pick(f.href, lang)) + '"><img src="' + esc(f.img) + '" alt="" width="640" height="480" loading="lazy" decoding="async">'
  + '<span class="np-fe">' + esc(pick(f.eyebrow, lang)) + '</span><b>' + esc(pick(f.title, lang)) + '</b><small>' + esc(pick(f.sub, lang)) + '</small></a>';
export const stripHtml = (s, lang) => s.hidden ? '' : '<div class="np-strip"><span>' + esc(pick(s.text, lang)) + '</span><a class="np-sa" href="' + esc(pick(s.href, lang)) + '">' + esc(pick(s.cta, lang)) + '</a></div>';
// các cột (cột rỗng bị ẩn, ví dụ "SẮP CÓ" khi chưa có mục)
const vis = (c) => c.items.filter((i) => !i.hidden && i.menu !== false); // menu:false = chỉ ẩn ở mega/sheet (vẫn có ở Tìm kiếm + chân trang)
export const colsHtml = (m, lang) => (seq = 0, m).columns.filter((c) => vis(c).length).map((c) => '<div class="np-col"><h3 class="np-ct">' + esc(pick(c.title, lang)) + '</h3><ul>' + vis(c).map((i) => item(i, lang)).join('') + '</ul></div>').join('');

// layout "tiles": mỗi thế giới một ô (ảnh img hoặc icon ic + tên short), gộp mọi cột, không tiêu đề nhóm (np-nav-worlds.css)
const here = (href) => typeof location !== 'undefined' && location.pathname.startsWith(href.split(/[?#]/)[0]);
const tile = (i, lang, k) => {
  const href = pick(i.href, lang);
  return '<li><a class="np-mi np-tile" data-i="' + esc(i.id || '') + '" style="--i:' + k + '" href="' + esc(href) + '"' + (here(href) ? ' aria-current="page"' : '') + '>'
  + (i.img ? '<img class="np-tim" src="' + esc(i.img) + '" alt="" width="256" height="256" decoding="async">' : '<span class="np-tim np-mic">' + iconOrGlyph(i.ic || 'go') + '</span>')
  + '<b>' + esc(pick(i.short || i.label, lang)) + '</b></a></li>'; };
export const tilesHtml = (m, lang) => {
  const L = m.columns.flatMap(vis);
  return '<ul class="np-tiles" style="--n:' + Math.min(4, L.length) + '">' + L.map((i, k) => tile(i, lang, k)).join('') + '</ul>';
};
const panel = (m, lang) => m.layout === 'tiles' ? tilesHtml(m, lang)
  : '<div class="np-mp-in"><div class="np-cols" data-n="' + m.columns.filter((c) => vis(c).length).length + '">' + colsHtml(m, lang) + '</div>' + (m.feature ? featHtml(m.feature, lang) : '') + '</div>'
    + (m.strip && !m.strip.hidden ? stripHtml(m.strip, lang) : '');

export function megaHtml(lang) {
  const menus = NAV.filter((m) => m.type === 'menu');
  return '<div class="np-mscrim" data-x="1"></div><div class="np-mwrap">' + menus.map((m) => '<section class="np-mp' + (m.layout === 'tiles' ? ' np-mp-tiles' : '') + '" hidden data-m="' + m.id + '" aria-label="' + esc(pick(m.label, lang)) + '">'
    + panel(m, lang) + '</section>').join('') + '</div>';
}
export const sheetBody = (m, lang) => m.layout === 'tiles' ? tilesHtml(m, lang) : (m.feature ? featHtml(m.feature, lang) : '') + '<div class="np-cols">' + colsHtml(m, lang) + '</div>' + (m.strip && !m.strip.hidden ? stripHtml(m.strip, lang) : '');
export { NAV, tx };
