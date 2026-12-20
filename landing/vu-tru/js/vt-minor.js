// Thiên thể nhỏ không có ảnh công cộng nhẹ: bề mặt sinh bằng thuật toán (Io, Europa, Titan, Sao Diêm Vương) + đá tiểu hành tinh (Ceres, Vesta, Bennu).
// Đây là mô phỏng nghệ thuật theo màu/đặc điểm thật, KHÔNG phải ảnh NASA.
import * as THREE from 'three';

function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function vnoise(w, h, seed, scale) { // value-noise 2D lặp ngang, trả Float32Array [0..1]
  const r = rng(seed), gw = Math.max(2, Math.round(scale)), gh = Math.max(2, Math.round(scale / 2)), g = new Float32Array(gw * gh);
  for (let i = 0; i < g.length; i++) g[i] = r(); const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const fx = x / w * gw, fy = y / h * (gh - 1), x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = g[y0 * gw + x0 % gw], b = g[y0 * gw + (x0 + 1) % gw], c = g[(y0 + 1) * gw + x0 % gw], d = g[(y0 + 1) * gw + (x0 + 1) % gw];
    out[y * w + x] = (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  }
  return out;
}
function fbm(w, h, seed, base) { const o = new Float32Array(w * h); let amp = 0.5, tot = 0;
  for (let k = 0; k < 4; k++) { const n = vnoise(w, h, seed + k * 17, base * (1 << k)); for (let i = 0; i < o.length; i++) o[i] += n[i] * amp; tot += amp; amp *= 0.5; }
  for (let i = 0; i < o.length; i++) o[i] = Math.min(1, Math.max(0, (o[i] / tot - 0.5) * 3.4 + 0.5)); return o; } // kéo giãn tương phản (nhiễu fbm tụ quanh 0.5)
function paint(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, gg, b] = fn(x, y, y * w + x); const i = (y * w + x) * 4; im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); return c;
}
const toTex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; return t; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function minorTexture(kind, W = 512) {
  const H = W / 2;
  if (kind === 'io') { const n = fbm(W, H, 11, 6), m = fbm(W, H, 29, 14);
    return toTex(paint(W, H, (x, y, i) => { let c = mix([226, 196, 92], [244, 224, 150], n[i]); if (m[i] > 0.62) c = mix(c, [210, 110, 40], (m[i] - 0.62) * 4); if (n[i] < 0.3) c = mix(c, [250, 245, 230], (0.3 - n[i]) * 3);
      if (m[i] < 0.12) c = [50, 36, 30]; return c; })); }
  if (kind === 'europa') { const n = fbm(W, H, 5, 5), c0 = paint(W, H, (x, y, i) => mix([218, 205, 185], [236, 228, 214], n[i])), g = c0.getContext('2d'), r = rng(77);
    g.lineCap = 'round'; for (let k = 0; k < 90; k++) { g.strokeStyle = `rgba(${130 + r() * 40 | 0},${80 + r() * 30 | 0},${50 + r() * 20 | 0},${0.35 + r() * 0.4})`; g.lineWidth = 1 + r() * 2.2; g.beginPath();
      let x = r() * W, y = r() * H; g.moveTo(x, y); for (let s = 0; s < 5; s++) { x += (r() - 0.45) * 90; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); } return toTex(c0); }
  if (kind === 'titan') { const n = fbm(W, H, 3, 4); return toTex(paint(W, H, (x, y, i) => mix([180, 112, 40], [232, 170, 84], n[i]))); }
  if (kind === 'pluto') { const n = fbm(W, H, 9, 7), m = fbm(W, H, 41, 12);
    return toTex(paint(W, H, (x, y, i) => { let c = mix([142, 112, 96], [214, 192, 170], n[i]); if (m[i] < 0.3) c = mix(c, [66, 48, 42], 0.65); // Tombaugh Regio: "trái tim" sáng
      const dx = (x - W * 0.62) / (W * 0.13), dy = (y - H * 0.5) / (H * 0.2), hh = dx * dx + dy * dy - 1 + Math.abs(dx) * 0.0; if (hh < 0 && dy > -0.8 + Math.abs(dx) * 0.5) c = mix(c, [236, 226, 214], 0.85); return c; })); }
  return null;
}
// đá: cầu lưới mịn + nhiễu + hố va chạm; k = độ nhăn, squash = dẹt trục y, top = dáng con quay (Bennu)
export function rockGeometry(seed, k, squash = 1, top = false) {
  const g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position, r = rng(seed), o = [r() * 9, r() * 9, r() * 9], v = new THREE.Vector3();
  const h = (x, y, z) => (Math.sin(x * 12.9 + o[0]) * Math.cos(y * 7.3 + o[1]) + Math.sin(z * 9.1 + o[2]) * Math.cos(x * 5.7)) * 0.5;
  const cr = []; for (let i = 0; i < 70; i++) { const c = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); cr.push([c, 0.06 + r() * r() * 0.3, 0.02 + r() * 0.05]); }
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let d = 1 + k * (h(v.x, v.y, v.z) * 0.6 + h(v.x * 3, v.y * 3, v.z * 3) * 0.3 + h(v.x * 8, v.y * 8, v.z * 8) * 0.12);
    for (const [c, rad, dep] of cr) { const a = Math.acos(Math.min(1, v.dot(c))) / rad; if (a < 1.25) d -= dep * (a < 1 ? (1 - a * a) : 0) * 0.5 - (a >= 0.9 ? 0.004 * (1.25 - a) : 0); }
    if (top) d *= 1 - 0.28 * Math.pow(Math.abs(v.y), 4) + 0.1 * (1 - Math.abs(v.y));
    p.setXYZ(i, v.x * d, v.y * d * squash, v.z * d); }
  g.computeVertexNormals(); return g;
}
