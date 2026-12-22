/* Kiểu băng công thức (V9): màu nền, màu chữ, in đậm, cỡ chữ, kiểu nước hiện tại, số dòng; 3 mẫu nhanh iOS / TikTok vàng / Tối giản.
 * Áp bằng biến CSS --tp-* + thuộc tính data-tp-cur / data-tp-lines trên #rb-band (và khung xem trước trong Cài đặt: attach(el)); CSS ở css/rb-tape-theme.css.
 * Tương phản: chữ tự chọn mà so với nền < 4.5 thì tự đổi sang đen/trắng rõ nhất và resolved().fixed = true để Cài đặt cảnh báo.
 * API: RB.tapeStyle = { get() -> {preset,bg,fg,bold,size,cur,lines}, set(patch), preset(id), resolved(), attach(el) -> detach, PRESETS, SWATCHES, ratio(a,b), SIZES, CURS } */
import { get, set as save } from './rb-set.js';

export const SWATCHES = ['#ffd60a', '#ffffff', '#1c1c1e', '#ff9f0a', '#0a84ff', '#30d158', '#ff6482', '#bf5af2'];
export const SIZES = ['s', 'm', 'l', 'xl'], CURS = ['tint', 'invert', 'underline'], FACTOR = { s: .9, m: 1, l: 1.25, xl: 1.5 };
export const PRESETS = {
  ios: { bg: null, fg: 'auto', bold: false, size: 'm', cur: 'tint', lines: 1 },
  tiktok: { bg: '#ffd60a', fg: 'auto', bold: true, size: 'l', cur: 'invert', lines: 2 },
  min: { bg: 'none', fg: 'auto', bold: false, size: 'm', cur: 'underline', lines: 1 }
};
const hex = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const toHex = (a) => '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const lum = (a) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(a[0]) + .7152 * f(a[1]) + .0722 * f(a[2]); };
export function ratio(c1, c2) { const x = lum(hex(c1)), y = lum(hex(c2)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
const mix = (f, b, t) => toHex(hex(f).map((v, i) => v * t + hex(b)[i] * (1 - t)));
const autoInk = (bg) => (ratio('#000000', bg) >= ratio('#ffffff', bg) ? '#000000' : '#ffffff');

const read = () => {
  const o = get('tape', null) || {}, p = PRESETS[o.preset] || PRESETS.ios, d = Object.assign({}, p, o);
  d.preset = PRESETS[o.preset] ? o.preset : (o.preset === 'custom' ? 'custom' : 'ios');
  if (SIZES.indexOf(d.size) < 0) d.size = 'm'; if (CURS.indexOf(d.cur) < 0) d.cur = 'tint'; d.lines = d.lines === 2 ? 2 : 1; d.bold = !!d.bold;
  if (d.bg && d.bg !== 'none' && !hex(d.bg)) d.bg = null; if (d.fg !== 'auto' && !hex(d.fg)) d.fg = 'auto';
  return d;
};
function resolve() {   // -> { vars, fixed } ; vars rỗng = dùng token mặc định (iOS)
  const s = read(), v = {}; let fixed = false;
  v['--tp-w'] = s.bold ? 800 : 600; v['--tp-fs'] = FACTOR[s.size];
  const solid = s.bg && s.bg !== 'none' ? s.bg : null;
  if (solid) {
    let fg = s.fg === 'auto' ? autoInk(solid) : s.fg;
    if (ratio(fg, solid) < 4.5) { fg = autoInk(solid); fixed = s.fg !== 'auto'; }
    v['--tp-bg'] = solid; v['--tp-fg'] = fg; v['--tp-fg2'] = mix(fg, solid, .78);
    if (ratio(v['--tp-fg2'], solid) < 4.5) v['--tp-fg2'] = fg;
    if (s.cur === 'invert') { v['--tp-cur-bg'] = fg; v['--tp-cur-fg'] = solid; } else { v['--tp-cur-bg'] = mix(fg, solid, .16); v['--tp-cur-fg'] = fg; }
    v['--tp-ring'] = fg;
  } else if (s.fg !== 'auto') { v['--tp-fg'] = s.fg; v['--tp-fg2'] = s.fg; v['--tp-ring'] = s.fg; }
  return { s, vars: v, fixed, solid };
}
const hosts = new Set();
function paint(el, r) {
  el.dataset.tp = r.s.preset; el.dataset.tpCur = r.s.cur; el.dataset.tpLines = String(r.s.lines); el.dataset.tpBg = r.s.bg === 'none' ? 'none' : r.solid ? 'solid' : 'token';
  ['--tp-w', '--tp-fs', '--tp-bg', '--tp-fg', '--tp-fg2', '--tp-cur-bg', '--tp-cur-fg', '--tp-ring'].forEach((k) => {
    if (r.vars[k] === undefined) el.style.removeProperty(k); else el.style.setProperty(k, r.vars[k]);
  });
}
function paintAll() {
  const r = resolve(), band = document.getElementById('rb-band');
  if (band) paint(band, r); hosts.forEach((e) => paint(e, r)); document.documentElement.dataset.tpLines = String(r.s.lines);
  const sc = window.RB.tape; if (sc && sc.count && sc.current) sc.setCurrent(sc.current(), true);
}
export function createTapeStyle() {
  const api = {
    PRESETS, SWATCHES, SIZES, CURS, ratio, get: read, resolved: () => { const r = resolve(); return { fixed: r.fixed, vars: r.vars, solid: r.solid }; },
    set(patch) { const cur = read(); save('tape', Object.assign({}, cur, patch, { preset: patch.preset || 'custom' })); paintAll(); },
    preset(id) { if (PRESETS[id]) { save('tape', Object.assign({ preset: id }, PRESETS[id])); paintAll(); } },
    attach(el) { hosts.add(el); paint(el, resolve()); return () => hosts.delete(el); }
  };
  window.RB.tapeStyle = api; addEventListener('rb:set', (e) => { if (e.detail && e.detail.key === 'tape') paintAll(); });
  paintAll(); return api;
}
