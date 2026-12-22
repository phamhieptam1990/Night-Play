// Ảnh tư liệu thật 1910-1912 (Wikimedia Commons, phạm vi công cộng; nguồn ở data/archive.json + nguon/) mở đầu từng cảnh phim: Ken Burns chậm, hạt phim, viền cháy sáng,
// rồi hoà tan sang cảnh 3D cùng góc và màu dần từ đen trắng sang màu. Cũng giữ chế độ "Phim tư liệu 1912" (CSS filter + hạt, không đụng hậu kỳ của khung vẽ).
// Giảm chuyển động: không Ken Burns, ảnh chỉ là thẻ nhỏ chạm để xem. Ảnh nạp lười theo cảnh.
import { h } from './tt-dom.js';
import { S, onChange } from './tt-state.js';
import { at, al } from './tt-archive-i18n.js';

const BASE = new URL('../img/archive/', import.meta.url).href, DATA = new URL('../data/archive.json', import.meta.url);
const VIN = 'grayscale(1) sepia(0.38) contrast(1.14) brightness(0.96)', P0 = 5, FADE = 1.5;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let dataP = null;
if (!document.querySelector('link[data-tt-archive]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('../css/tt-archive.css', import.meta.url).href, 'data-tt-archive': '' }));
export const archiveData = () => (dataP ||= fetch(DATA).then((r) => r.json()).catch(() => ({ photos: [], scenes: {} })));
export const photoUrl = (p) => BASE + p.id + '.webp';
export const credit = (p) => `${at('photo')}: ${p.author}, ${S.lang === 'en' ? p.dateEn : p.date}, ${at('pd')}`;

export function createArchive({ root, canvas, openGallery }) {
  const img = h('img', { alt: '', decoding: 'async', draggable: 'false' }), fr = h('div', { class: 'tt-ar-fr' }, img);
  const cred = h('p', { class: 'tt-ar-credit tt-glass' }), burn = h('div', { class: 'tt-ar-burn' }), grain = h('div', { class: 'tt-ar-grain' });
  const layer = h('div', { class: 'tt-ar-ph', hidden: true }, fr, burn, grain, cred), vin = h('div', { class: 'tt-ar-vin', 'aria-hidden': 'true', hidden: true }, h('i'));
  layer.addEventListener('click', () => cur && openGallery && openGallery(cur.id)); root.append(layer, vin);
  let P = P0, cur = null, lastF = '', seq = 0, dir = 1, G = [1, 0, 1];
  const setF = (f) => { if (f !== lastF) { lastF = f; canvas.style.filter = f; } };
  const vintage = () => S.vintage === true;
  const applyVin = () => { vin.hidden = !vintage(); root.classList.toggle('tt-vintage', vintage()); if (!cur) setF(rest()); };
  const rest = () => (vintage() ? VIN : G[0] >= 0.99 && !G[1] && G[2] === 1 ? '' : `saturate(${G[0]}) sepia(${G[1]}) contrast(${G[2]})`);
  const mixF = (k) => { if (vintage()) return VIN; if (k <= 0.01) return rest(); const m = (a, b) => (a + (b - a) * k).toFixed(2);
    return `saturate(${m(G[0], 0)}) sepia(${m(G[1], 0.38)}) contrast(${m(G[2], 1.14)})`; };
  async function begin(id, idx, grade, hold) {
    G = grade || [1, 0, 1]; const my = ++seq, d = await archiveData(), pid = d.scenes[id], p = d.photos.find((x) => x.id === pid);
    if (my !== seq) return;
    if (!p) { cur = null; layer.hidden = true; setF(rest()); return; }
    cur = p; P = hold || P0; dir = idx % 2 ? -1 : 1; img.src = photoUrl(p); img.style.objectPosition = p.pos || '50% 50%'; cred.textContent = credit(p);
    layer.hidden = false; layer.style.opacity = '1'; layer.classList.remove('tt-still'); update(0, false);
  }
  function update(t, reduce) {
    if (!cur) return;
    if (reduce !== layer.classList.contains('tt-still')) layer.classList.toggle('tt-still', reduce);
    if (reduce) { layer.style.opacity = ''; fr.style.transform = ''; setF(rest()); return; }
    const k = Math.min(1, t / (P + 1)), f = ss(P - FADE, P, t);
    fr.style.transform = `translate3d(${(dir * (-3 + k * 6)).toFixed(2)}%, ${(1 - k * 3).toFixed(2)}%, 0) scale(${(1.06 + k * 0.14).toFixed(3)})`;
    burn.style.transform = `translate3d(${(-dir * k * 3).toFixed(2)}%, 0, 0)`; layer.style.opacity = (1 - f).toFixed(3);
    if (t >= P) { layer.hidden = true; setF(mixF(0)); } else { layer.hidden = false; setF(mixF(1 - f)); }
  }
  function end() { seq++; cur = null; layer.hidden = true; layer.classList.remove('tt-still'); G = [1, 0, 1]; setF(rest()); }
  onChange((p) => { if ('vintage' in p) applyVin(); if ('lang' in p && cur) cred.textContent = credit(cur); });
  applyVin(); return { begin, update, end, current: () => cur };
}
