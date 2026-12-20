// Con dấu SVG tự vẽ: thiên thể (vòng tròn đôi + chữ vòng cung), quốc gia (khung theo châu lục + cờ), điểm đến, hiện tượng.
// Mực nhiều màu + độ nghiêng ổn định theo id. stampSvg(o) trả chuỗi <svg> (ink dùng currentColor).
import { PAPER, bodyGlyph, kindGlyph } from './vt-passport-glyphs.js';

const INKS = ['#1d3f8f', '#a3201a', '#17613b', '#5a2f94', '#0c5b6e', '#8a4a0a'];
export const hash = (s) => { let x = 2166136261; for (const ch of String(s)) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
export const inkOf = (kind, id) => INKS[(hash(kind + id) + (kind === 'body' ? 0 : kind === 'country' ? 1 : 2)) % INKS.length];
export const tiltOf = (id) => ((hash('r' + id) % 15) - 7);
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const poly = (n, r, rot = 0, round = 0) => { const p = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + rot; return [60 + Math.cos(a) * r, 60 + Math.sin(a) * r]; }); return p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('') + 'Z' + (round ? '' : ''); };
const scallop = (n, r, b) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? r - b : r; return (i ? 'L' : 'M') + (60 + Math.cos(a) * rr).toFixed(1) + ' ' + (60 + Math.sin(a) * rr).toFixed(1); }).join('') + 'Z';
const FRAME = {
  AS: () => `<path d="${poly(8, 56, Math.PI / 8)}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="${poly(8, 50, Math.PI / 8)}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
  EU: () => `<rect x="5" y="5" width="110" height="110" rx="16" fill="none" stroke="currentColor" stroke-width="3"/><rect x="11" y="11" width="98" height="98" rx="11" fill="none" stroke="currentColor" stroke-width="1.2"/>`,
  AF: () => `<path d="${poly(6, 57, 0)}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="${poly(6, 50, 0)}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`,
  NA: () => `<path d="${scallop(20, 57, 3.5)}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="60" cy="60" r="49" fill="none" stroke="currentColor" stroke-width="1.2"/>`,
  SA: () => `<circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="49" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="1 4.2" stroke-linecap="round"/>`,
  OC: () => `<rect x="14" y="14" width="92" height="92" rx="14" transform="rotate(45 60 60)" fill="none" stroke="currentColor" stroke-width="3"/><rect x="21" y="21" width="78" height="78" rx="10" transform="rotate(45 60 60)" fill="none" stroke="currentColor" stroke-width="1.2"/>`
};
const arcTxt = (uid, text, r, top, size) => {
  const d = top ? `M${60 - r} 60A${r} ${r} 0 0 1 ${60 + r} 60` : `M${60 - r} 60A${r} ${r} 0 0 0 ${60 + r} 60`;
  return `<path id="${uid}" d="${d}" fill="none"/><text font-size="${size}" font-weight="700" letter-spacing=".6" fill="currentColor"><textPath href="#${uid}" startOffset="50%" text-anchor="middle">${esc(text)}</textPath></text>`;
};
const flat = (text, y, max, base = 10.5) => { const s = Math.min(base, (max / Math.max(4, text.length)) / 0.66); return `<text x="60" y="${y}" font-size="${s.toFixed(1)}" font-weight="700" text-anchor="middle" fill="currentColor" letter-spacing=".4">${esc(text)}</text>`; };
let seq = 0;
// o: {kind, id, name, date, cont, flag, iso, faded, glyph, size}
export function stampSvg(o) {
  const uid = 'vtsp' + (++seq), nm = String(o.name || '').toUpperCase(), dt = o.date || '', k = o.kind;
  let inner;
  if (k === 'body') {
    inner = `<circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="60" r="51.5" fill="none" stroke="currentColor" stroke-width="1"/><circle cx="60" cy="60" r="35" fill="none" stroke="currentColor" stroke-width="1.2"/>`
      + arcTxt(uid + 'a', nm, 42, true, nm.length > 13 ? 8.2 : 9.6) + (dt ? arcTxt(uid + 'b', dt, 49.5, false, 8.4) : '') + `<g transform="translate(60 60) scale(.92)">${bodyGlyph(o.id)}</g>`;
  } else if (k === 'country') {
    const em = o.flag ? `<text x="60" y="68" font-size="38" text-anchor="middle" font-family="'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${esc(o.flag)}</text>` : `<text x="60" y="68" font-size="26" font-weight="800" text-anchor="middle" fill="currentColor">${esc(o.id)}</text>`;
    inner = (FRAME[o.cont] || FRAME.AS)() + flat(nm, 33, 60, 9.6) + em + (dt ? flat(dt, 96, 60, 8.4) : '');
  } else {
    const label = k === 'mly' ? nm : nm, shape = k === 'event' ? `<path d="${scallop(14, 57, 5)}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" stroke-width="1.2"/>`
      : `<rect x="4" y="22" width="112" height="76" rx="14" fill="none" stroke="currentColor" stroke-width="3"/><rect x="10" y="28" width="100" height="64" rx="9" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="5 3"/>`;
    inner = shape + `<g transform="translate(60 ${k === 'event' ? 56 : 58}) scale(${k === 'event' ? 1 : .78})">${kindGlyph(o.glyph || (k === 'place' ? o.id : k))}</g>` + flat(label, k === 'event' ? 22 : 40, 84, 9.6) + (dt ? flat(dt, k === 'event' ? 102 : 88, 84, 8.4) : '');
  }
  const tilt = o.faded ? 0 : tiltOf(o.id), ink = o.faded ? 'var(--pp-faint)' : o.ink || inkOf(k, o.id);
  return `<svg class="vt-pp-stamp${o.faded ? ' is-faded' : ''}" viewBox="0 0 120 120" role="img" aria-label="${esc(o.name || '')}" style="color:${ink};--tilt:${tilt}deg"><g class="vt-pp-ink"${o.faded ? ' stroke-dasharray="4 3"' : ''}>${inner}</g></svg>`;
}
export { PAPER };
