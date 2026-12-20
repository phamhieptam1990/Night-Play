// Vẽ khung đẹp quanh ảnh chụp: cắt theo kiểu khung, viền mảnh, dải mờ dưới với tên nơi (vi/en), ngày, nightplay.vn/vu-tru, ghi công nguồn.
import { cropRect, RATIO } from './vt-share-capture.js';
import { st } from './vt-share-text.js';
import { S } from './vt-ui-state.js';

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif';
function wrap(x, text, maxW, maxLines) { // ngắt dòng theo độ rộng; vượt thì cắt "…"
  const words = String(text).split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
  if (cur) lines.push(cur); if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,2}$/, '…'); } return lines;
}
export function compose(src, kind, pl, lang = S.lang) {
  const r = cropRect(src.width, src.height, RATIO[kind] || 1), sc = Math.min(1, 2800 / Math.max(r.w, r.h)), W = Math.round(r.w * sc), H = Math.round(r.h * sc);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(src, r.x, r.y, r.w, r.h, 0, 0, W, H);
  const u = (kind === 'film' ? Math.min(W, H * 1.9) : Math.min(W, H)) / 100, pad = 4.2 * u, other = lang === 'vi' ? 'en' : 'vi';
  // dải mờ dưới
  const gh = H * (kind === 'film' ? 0.5 : 0.3), g = x.createLinearGradient(0, H - gh, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); x.fillStyle = g; x.fillRect(0, H - gh, W, gh);
  // viền mảnh
  x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = Math.max(1, 0.28 * u); const m = 2 * u; x.strokeRect(m, m, W - 2 * m, H - 2 * m);
  x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 1.2 * u; const maxW = W - 2 * pad; let y = H - pad;
  // ghi công (tối đa 2 dòng)
  x.font = `500 ${2.1 * u}px ${FONT}`; x.fillStyle = 'rgba(255,255,255,.88)'; const cr = wrap(x, pl.credit[lang] || pl.credit.vi, maxW, 2);
  for (let i = cr.length - 1; i >= 0; i--) { x.fillText(cr[i], pad, y); y -= 2.9 * u; }
  // tên phụ + ngày + url
  y -= 0.6 * u; x.font = `600 ${2.7 * u}px ${FONT}`; x.fillStyle = 'rgba(255,255,255,.95)';
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date()), sub = (pl.name[other] && pl.name[other] !== pl.name[lang] ? pl.name[other] + ' · ' : '') + date, url = st('url');
  const uw = x.measureText(url).width, sw = x.measureText(sub).width;
  if (sw + uw + 3 * u <= maxW) { x.fillText(sub, pad, y); x.textAlign = 'right'; x.fillText(url, W - pad, y); x.textAlign = 'left'; } else { x.fillText(url, pad, y); y -= 3.6 * u; x.fillText(sub, pad, y); }
  // tên nơi
  y -= 3.4 * u; let fs = 6.6 * u; x.font = `700 ${fs}px ${FONT}`; while (x.measureText(pl.name[lang]).width > maxW && fs > 3 * u) { fs -= 0.4 * u; x.font = `700 ${fs}px ${FONT}`; }
  x.fillStyle = '#fff'; x.fillText(pl.name[lang], pad, y); x.shadowBlur = 0;
  return c;
}
export const toBlob = (c) => new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.92));
