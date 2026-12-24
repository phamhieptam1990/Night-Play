// Ảnh vẽ sẵn bằng canvas (không tải tệp): tán cây, cụm mây (kênh R,G = pháp tuyến, B = độ dày), cỏ/lá/hoa nhoè tiền cảnh.
import { rng, noise } from './util.js';

const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (THREE, c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// một chiếc lá nhỏ hình thoi bầu
function leaf(x, cx, cy, r, a, color) {
  x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = color; x.beginPath(); x.moveTo(-r, 0); x.quadraticCurveTo(0, -r * 0.7, r, 0); x.quadraticCurveTo(0, r * 0.7, -r, 0); x.fill(); x.restore();
}
// 3 kiểu cây trong một ảnh ngang: tán tròn, thông, cây dừa/bụi tre
export function treeAtlas(THREE) {
  const S = 256, c = canvas(S * 3, S), x = c.getContext('2d'), r = rng(7);
  const crown = (ox, cx, cy, rx, ry, n, size) => {
    for (let i = 0; i < n; i++) {
      const a = r(0, 6.283), k = Math.sqrt(r()), px = cx + Math.cos(a) * rx * k, py = cy + Math.sin(a) * ry * k, lit = Math.max(0, Math.min(1,
        0.5 + (px - cx) / rx * 0.3 - (py - cy) / ry * 0.55 + r(-0.2, 0.2)));
      leaf(x, ox + px, py, r(size * 0.6, size), r(0, 6.283), `rgb(${24 + lit * 92 | 0}, ${44 + lit * 104 | 0}, ${24 + lit * 30 | 0})`);
    }
  };
  const trunk = (ox, w, top) => { x.fillStyle = '#3c2c1e'; x.beginPath(); x.moveTo(ox + 128 - w, 256); x.lineTo(ox + 128 - w * 0.4, top); x.lineTo(ox + 128 + w * 0.4, top); x.lineTo(ox + 128 + w,
    256); x.fill(); };
  trunk(0, 10, 130);
  for (const [cx, cy, rx, ry] of [[128, 92, 74, 66], [76, 140, 58, 48], [182, 134, 60, 50], [130, 158, 70, 44]]) crown(0, cx, cy, rx, ry, 420, 9);
  trunk(S, 8, 90);
  for (let k = 0; k < 9; k++) crown(S, 128, 36 + k * 22, 18 + k * 9.5, 16 + k * 0.8, 150 + k * 14, 8);
  trunk(S * 2, 6, 110);
  for (const [cx, cy, rx, ry] of [[92, 120, 50, 62], [164, 104, 52, 66], [128, 70, 40, 56], [128, 170, 76, 50]]) crown(S * 2, cx, cy, rx, ry, 380, 8);
  return tex(THREE, c);
}
// 4 cụm mây: R,G = pháp tuyến suy từ độ dày đã làm mịn, B = độ dày, A = độ đục
export function puffAtlas(THREE) {
  const S = 160, c = canvas(S * 2), x = c.getContext('2d'), r = rng(23);
  for (let q = 0; q < 4; q++) {
    const D = new Float32Array(S * S), blobs = [];
    for (let i = 0; i < 22; i++) { const a = r(0, 6.283), k = Math.sqrt(r()) * 0.5; blobs.push([Math.cos(a) * k, Math.sin(a) * k * 0.7 + r(-0.04, 0.12), r(0.14, 0.34)]); }
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / S * 2 - 1, v = j / S * 2 - 1; let s = 0;
      for (const [bx, by, br] of blobs) { const d = 1 - ((u - bx) ** 2 + (v - by) ** 2) / (br * br); if (d > 0) s += d * d * br; }
      const n = noise(i * 0.06 + q * 31, j * 0.06) * 0.6 + noise(i * 0.14, j * 0.14 + q * 17) * 0.4;
      const edge = Math.max(0, 1 - (u * u + v * v) ** 1.5);
      D[j * S + i] = Math.max(0, s * 2.1 - (1 - n) * 0.85) * edge;
    }
    const img = x.createImageData(S, S), at = (i, j) => Math.min(1, D[Math.min(S - 1, Math.max(0, j)) * S + Math.min(S - 1, Math.max(0, i))]);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const o = (j * S + i) * 4, d = at(i, j), nx = (at(i - 5, j) - at(i + 5, j)) * 2 + (i / S - 0.5) * 1.1, ny = (at(i, j + 5) - at(i, j - 5)) * 2 - (j / S - 0.5) * 1.3;
      const l = Math.hypot(nx, ny, 1);
      img.data[o] = (nx / l * 0.5 + 0.5) * 255; img.data[o + 1] = (ny / l * 0.5 + 0.5) * 255; img.data[o + 2] = d * 255; const e = Math.min(1, d * 1.25); img.data[o + 3] = e * e * (3 - 2 * e) * 235;
    }
    x.putImageData(img, (q % 2) * S, Math.floor(q / 2) * S);
  }
  const t = tex(THREE, c, false); t.premultiplyAlpha = false; return t;
}
// tiền cảnh ngoài tiêu cự: 0 cỏ, 1 lá, 2 hoa, 3 dải mây; vẽ nét rồi làm nhoè bằng cách thu nhỏ - phóng to
export function frontAtlas(THREE) {
  const S = 128, c = canvas(S * 4, S), x = c.getContext('2d'), r = rng(41);
  const soft = (k, draw, small) => {
    const a = canvas(S), ax = a.getContext('2d'); draw(ax);
    const b = canvas(small), bx = b.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(a, 0, 0, small, small);
    const m = canvas(small * 2), mx = m.getContext('2d'); mx.imageSmoothingQuality = 'high'; mx.drawImage(b, 0, 0, small * 2, small * 2);
    x.imageSmoothingQuality = 'high'; x.drawImage(m, k * S, 0, S, S);
  };
  soft(0, (g) => { for (let i = 0; i < 13; i++) { const bx = r(30, 98), tip = bx + r(-34, 34), ty = r(14, 70); g.fillStyle = `rgb(${r(50, 100) | 0}, ${r(86, 130) | 0}, ${r(26, 48) | 0})`;
    g.beginPath(); g.moveTo(bx - 4, 126); g.quadraticCurveTo(bx - 2, (ty + 126) / 2, tip, ty); g.quadraticCurveTo(bx + 5, (ty + 126) / 2, bx + 4, 126); g.fill(); } }, 40);
  soft(1, (g) => { for (let i = 0; i < 26; i++) leaf(g, r(28, 100), r(28, 100), r(9, 18), r(0, 6.283), `rgb(${r(36, 92) | 0}, ${r(72, 128) | 0}, ${r(24, 46) | 0})`); }, 34);
  soft(2, (g) => { g.strokeStyle = '#4a7030'; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 126); g.quadraticCurveTo(58, 90, 64, 58); g.stroke();
    for (let i = 0; i < 8; i++) leaf(g, 64 + Math.cos(i * 0.785) * 17, 52 + Math.sin(i * 0.785) * 17, 18, i * 0.785, '#f6d566'); g.fillStyle = '#b8741c'; g.beginPath(); g.arc(64, 52, 10, 0,
      6.283); g.fill(); }, 20);
  soft(3, (g) => { for (let i = 0; i < 40; i++) { const cx = r(26, 102), cy = 64 + r(-10, 10), rr = r(8, 22), gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr);
    gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); } }, 48);
  return tex(THREE, c);
}
