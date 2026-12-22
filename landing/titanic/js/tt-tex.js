// Texture vẽ bằng canvas (không tải ảnh ngoài): vỏ tàu (đỏ/đen, tấm thép, cửa tròn), mặt tiền boong (cửa sổ), ván boong, lan can, quầng sáng.
import * as THREE from 'three';

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, srgb = true, repeat = true) => {
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// vỏ tàu: ngang phủ 30 m, dọc phủ 26 m (y từ -11 đến +15)
export const HULL_U = 30, HULL_V0 = -11, HULL_VH = 26;
export function hullTextures() {
  const W = 1024, H = 512, ppm = H / HULL_VH, py = (y) => (1 - (y - HULL_V0) / HULL_VH) * H;
  const [c, g] = cv(W, H), [e, ge] = cv(W, H), r = rng(7);
  g.fillStyle = '#15171c'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#7d211d'; g.fillRect(0, py(0.45), W, H - py(0.45));            // sơn đỏ dưới đường nước
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${0.08 + r() * 0.1})`; g.fillRect(r() * W, 0, 2 + r() * 10, H); }
  g.fillStyle = '#f2f0e8'; g.fillRect(0, py(12.25), W, 3);                        // viền trắng sát mép boong
  for (let y = -10.5; y < 12.4; y += 1.85) {                                       // đường ghép tấm thép (thanh vỏ)
    g.fillStyle = 'rgba(255,255,255,0.075)'; g.fillRect(0, py(y), W, 1.5);
    const off = ((y * 7) % 5 + 5) % 5 * 1.5;
    for (let x = off; x < HULL_U; x += 7.4) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x * (W / HULL_U), py(y + 1.85), 1.5, 1.85 * ppm); }
  }
  ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  [2.9, 5.8, 8.7].forEach((y, row) => {                                            // 3 hàng cửa tròn (boong E, D, C)
    for (let x = 0.9 + row * 0.5; x < HULL_U; x += 2.5) {
      const cx = x * (W / HULL_U), cy = py(y), rad = 0.27 * ppm;
      g.fillStyle = '#b89a52'; g.beginPath(); g.arc(cx, cy, rad + 2, 0, 7); g.fill();
      g.fillStyle = '#04070b'; g.beginPath(); g.arc(cx, cy, rad - 1, 0, 7); g.fill();
      if (r() < 0.78) { ge.fillStyle = `rgba(255,${200 + r() * 40 | 0},${130 + r() * 50 | 0},${0.7 + r() * 0.3})`; ge.beginPath(); ge.arc(cx, cy, rad - 1, 0, 7); ge.fill(); }
    }
  });
  return { map: tex(c), emissive: tex(e) };
}

// mặt tiền: ô phủ Wm × 3 m. kind: cab (boong B), prom (boong A, dạo), house (nhà boong thuyền)
const FACADE = { cab: { w: 8, n: 5, ww: 1.0, wy: 1.0, wh: 1.2, arch: false }, prom: { w: 9.6, n: 8, ww: 0.7, wy: 0.55, wh: 1.9, arch: false }, house: { w: 9, n: 5, ww: 1.0, wy: 0.95, wh: 1.15, arch: true } };
export const FACADE_W = Object.fromEntries(Object.entries(FACADE).map(([k, v]) => [k, v.w]));
export function facadeTextures(kind) {
  const f = FACADE[kind], ppm = 64, W = f.w * ppm, H = 3 * ppm, [c, g] = cv(W, H), [e, ge] = cv(W, H), r = rng(11 + f.n);
  g.fillStyle = '#e9e6dc'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(120,110,90,0.18)'; g.fillRect(0, H - 5, W, 5); g.fillRect(0, 0, W, 3);
  ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  for (let i = 0; i < f.n; i++) {
    const cx = (i + 0.5) * (W / f.n), x = cx - (f.ww * ppm) / 2, y = H - (f.wy + f.wh) * ppm, w = f.ww * ppm, h = f.wh * ppm;
    g.fillStyle = '#b8b2a0'; g.fillRect(x - 3, y - 3, w + 6, h + 6);
    const path = (ctx, ins) => {
      ctx.beginPath();
      if (f.arch) { ctx.rect(x + ins, y + w / 2, w - 2 * ins, h - w / 2 - ins); ctx.arc(cx, y + w / 2, w / 2 - ins, Math.PI, 0); } else ctx.rect(x + ins, y + ins, w - 2 * ins, h - 2 * ins);
      ctx.fill();
    };
    g.fillStyle = '#1a2431'; path(g, 0);
    g.fillStyle = 'rgba(160,190,220,0.18)'; g.fillRect(x, y, w, h * 0.35);
    if (r() < 0.82) { ge.fillStyle = `rgba(255,${205 + r() * 35 | 0},${140 + r() * 40 | 0},${0.75 + r() * 0.25})`; path(ge, 1); }
    if (f.wh > 1.6) { g.fillStyle = '#b8b2a0'; g.fillRect(cx - 1, y, 2, h); }
  }
  return { map: tex(c), emissive: tex(e) };
}
// ván boong gỗ (mặt phẳng, 1 ô = 4 m)
export function deckTexture() {
  const [c, g] = cv(256, 256), r = rng(5); g.fillStyle = '#b79a68'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 10) { g.fillStyle = `rgba(60,40,15,${0.25 + r() * 0.1})`; g.fillRect(0, y, 256, 1.5); const o = r() * 256; g.fillRect(o, y, 1.5, 10); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,235,190' : '70,50,20'},0.05)`; g.fillRect(r() * 256, r() * 256, 12 + r() * 30, 2); }
  return tex(c);
}
// lan can: cột đứng + hai thanh ngang, nền trong suốt (alphaTest), 1 ô = 3 m × 1.1 m
export function railTexture() {
  const [c, g] = cv(256, 96); g.fillStyle = '#e7e4da';
  g.fillRect(0, 6, 256, 4); g.fillRect(0, 44, 256, 3); for (let x = 0; x < 256; x += 32) g.fillRect(x, 6, 4, 90);
  const t = tex(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function glowTexture() {
  const [c, g] = cv(64, 64), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return tex(c, true, false);
}
