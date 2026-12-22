// Toàn cảnh 360° DỰNG (mô phỏng, không phải ảnh thật) cho thiên thể chưa có ảnh NASA. Địa hình/đá/bóng ở vt-simterrain.js; ở đây: bảng màu từng nơi, bầu trời (đen tuyền nếu không khí quyển), Mặt Trời nhỏ + loá, vật thể lớn đúng cỡ góc.
// Trả về canvas equirectangular 2048x1024 (5,69 px/độ). Cảnh luôn được ghi nhãn "mô phỏng" trong giao diện.
import { rng, paintGround, paintRidges, paintRocks, paintCraters } from './vt-simterrain.js';
const W = 2048, H = 1024, HZ = 540, PXD = H / 180, TAU = Math.PI * 2; // đường chân trời hơi thấp hơn giữa khung (-4.9°)
// sun: [phương vị °, độ lớn tương đối đĩa (Mặt Trăng = 1 ~ 0,53°), độ cao °]; big.r (px) = bán kính góc thật (Trái Đất từ Mặt Trăng ~1,9° -> 5,4 px)
const PAL = {
  'mat-trang': { sky: ['#000', '#000'], g: ['#8d8b86', '#2e2d2b'], ridge: ['#74736e', '#1c1b1a'], sun: [150, 1, 13], big: { az: 235, el: 38, r: 5.4, c: '#3a74d8', kind: 'earth' }, rocks: '#8a8882' },
  'sao-thuy': { sky: ['#000', '#000'], g: ['#8f8478', '#352f2a'], ridge: ['#857a6e', '#2a2521'], sun: [120, 2.6, 10], rocks: '#837869' },
  'sao-kim': { sky: ['#5a3412', '#d9a24a'], g: ['#b27240', '#4a2c18'], ridge: ['#946038', '#3e2614'], sun: [0, 0, 0], haze: [226, 160, 78, 0.9], rocks: '#7a4a2c' },
  io: { sky: ['#000', '#000'], g: ['#d8c25a', '#6a5a22'], ridge: ['#c4ad4a', '#4c4018'], sun: [60, 0.1, 12], big: { az: 200, el: 38, r: 56, c: '#d9b48a', kind: 'jupiter' }, rocks: '#b9a23a', spots: '#3a2a1a' },
  europa: { sky: ['#000', '#000'], g: ['#e6ebf2', '#8a98ac'], ridge: ['#d2dae6', '#6c7a8e'], sun: [80, 0.1, 14], big: { az: 160, el: 34, r: 34, c: '#d9b48a', kind: 'jupiter' }, rocks: '#cfd6e0', cracks: '#8a5a3a' },
  titan: { sky: ['#6e3a10', '#d9903a'], g: ['#85592f', '#2c1c0c'], ridge: ['#6a4624', '#24180c'], sun: [0, 0, 0], haze: [214, 140, 58, 0.88], rocks: '#5a4020', lakes: '#120c06' },
  'sao-diem-vuong': { sky: ['#000', '#000'], g: ['#ecd9cb', '#7e5e50'], ridge: ['#d6c2b2', '#5c463a'], sun: [40, 0.03, 10], big: { az: 210, el: 28, r: 10.5, c: '#b8a89a', kind: 'moon' }, rocks: '#d6c4b6', spots: '#7a3a2a' },
  ganymede: { sky: ['#000', '#000'], g: ['#b4aca0', '#4c443c'], ridge: ['#9c9488', '#3a342e'], sun: [70, 0.1, 14], big: { az: 170, el: 30, r: 43, c: '#d9b48a', kind: 'jupiter' }, rocks: '#a49c90' },
  callisto: { sky: ['#000', '#000'], g: ['#85796a', '#2e2823'], ridge: ['#6e6458', '#25201c'], sun: [90, 0.1, 12], big: { az: 200, el: 26, r: 24, c: '#d9b48a', kind: 'jupiter' }, rocks: '#7a6e60' },
  enceladus: { sky: ['#000', '#000'], g: ['#f0f4fa', '#a4b4c8'], ridge: ['#dde6f2', '#8294ac'], sun: [100, 0.06, 12], big: { az: 180, el: 40, r: 155, c: '#e6d2a0', kind: 'jupiter' }, rocks: '#e2eaf4' },
  triton: { sky: ['#000', '#000'], g: ['#e8d4cc', '#7a6a68'], ridge: ['#d4c0b8', '#5e5050'], sun: [60, 0.03, 10], big: { az: 210, el: 30, r: 45, c: '#4a74d8', kind: 'moon' }, rocks: '#d8c4bc' },
  charon: { sky: ['#000', '#000'], g: ['#a8a4a0', '#4a4644'], ridge: ['#928e8a', '#363230'], sun: [50, 0.03, 10], big: { az: 180, el: 45, r: 39, c: '#cdb8a4', kind: 'moon' }, rocks: '#9a9692' },
  phobos: { sky: ['#000', '#000'], g: ['#85796d', '#2e2924'], ridge: ['#716559', '#241f1b'], sun: [130, 0.4, 12], big: { az: 220, el: 40, r: 114, c: '#c46a42', kind: 'moon' }, rocks: '#7d6e63' },
  deimos: { sky: ['#000', '#000'], g: ['#a09078', '#38302a'], ridge: ['#8a7a64', '#2c2620'], sun: [130, 0.4, 12], big: { az: 220, el: 40, r: 46, c: '#c46a42', kind: 'moon' }, rocks: '#9a8672' },
  eris: { sky: ['#000', '#000'], g: ['#eeece8', '#9a9896'], ridge: ['#dcdad6', '#7c7a78'], sun: [40, 0.01, 10], rocks: '#e2e0dc' },
  haumea: { sky: ['#000', '#000'], g: ['#eaf0f8', '#8e98a6'], ridge: ['#d8e0ec', '#707a88'], sun: [40, 0.012, 10], rocks: '#e0e8f2', spots: '#8a3a30' },
  makemake: { sky: ['#000', '#000'], g: ['#c28a64', '#4e3426'], ridge: ['#a87450', '#3c281c'], sun: [40, 0.012, 10], rocks: '#b27c58' },
  'sao-choi-67p': { sky: ['#000', '#000'], g: ['#5a544e', '#1c1a18'], ridge: ['#4c4742', '#151412'], sun: [120, 0.1, 10], rocks: '#4a4540' },
  default: { sky: ['#000', '#000'], g: ['#8a8782', '#2f2d2b'], ridge: ['#7c7a76', '#222120'], sun: [140, 0.6, 12], rocks: '#7e7b76' },
};
export const simName = (id) => (PAL[id] ? id : 'default');
const full = (h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h);

export function makeSimPano(id) {
  const P = PAL[simName(id)], cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), R = rng(77);
  const sun = { az: (P.sun[0] * Math.PI) / 180, el: Math.max(0.12, (P.sun[2] * Math.PI) / 180) || 0.24 }; if (!P.sun[1]) { sun.az = 2.2; sun.el = 0.3; } // không thấy Mặt Trời (mây dày): ánh sáng tán xạ
  const at = (az, el) => [(((az % 360) + 360) % 360 / 360) * W, HZ - el * PXD];
  const sg = g.createLinearGradient(0, 0, 0, HZ); sg.addColorStop(0, full(P.sky[0])); sg.addColorStop(1, full(P.sky[1])); g.fillStyle = sg; g.fillRect(0, 0, W, HZ + 4); // trời đen tuyền nếu không có khí quyển, KHÔNG sao
  if (P.big) { const [x, y] = at(P.big.az, P.big.el), r = P.big.r, rg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    rg.addColorStop(0, '#fff'); rg.addColorStop(0.4, P.big.c); rg.addColorStop(1, '#0c1018'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    if (P.big.kind === 'jupiter') for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${150 + R() * 80 | 0},${90 + R() * 60 | 0},60,.3)`; g.fillRect(x - r, y - r + (i * r) / 4.5, r * 2, r / 10); }
    if (P.big.kind === 'earth') { g.fillStyle = 'rgba(240,248,255,.55)'; g.fillRect(x - r, y - r * 0.3, r * 2, r * 0.25); g.fillStyle = 'rgba(70,130,70,.6)'; g.beginPath(); g.ellipse(x - r * 0.2, y + r * 0.1, r * 0.35, r * 0.45, 0.5, 0, TAU); g.fill(); }
    g.restore(); }
  if (P.haze) { const hg = g.createLinearGradient(0, HZ - 260, 0, HZ + 6); hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(1, `rgba(${P.haze[0]},${P.haze[1]},${P.haze[2]},.6)`); g.fillStyle = hg; g.fillRect(0, HZ - 260, W, 270); }
  paintRidges(g, W, HZ, P, sun, P.haze, P.haze ? 0.6 : 1);
  paintGround(g, W, H, HZ, P, sun, P.haze);
  if (P.spots) for (let i = 0; i < 70; i++) { const y = HZ + 14 + Math.pow(R(), 1.6) * (H - HZ - 20), k = (y - HZ) / (H - HZ), s = 3 + k * 40 * R(); g.fillStyle = P.spots; g.globalAlpha = 0.28; g.beginPath(); g.ellipse(R() * W, y, s * 3, s * 0.9, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  if (P.cracks) { g.strokeStyle = P.cracks; g.globalAlpha = 0.4; for (let i = 0; i < 60; i++) { g.lineWidth = 0.6 + R() * 1.8; g.beginPath(); let x = R() * W, y = HZ + 8 + R() * (H - HZ - 8); g.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (R() - 0.3) * 80; y += (R() - 0.2) * 34; g.lineTo(x, Math.max(HZ + 4, Math.min(H, y))); } g.stroke(); } g.globalAlpha = 1; }
  if (P.lakes) for (let i = 0; i < 6; i++) { const y = HZ + 12 + R() * 60, s = 40 + R() * 100; g.fillStyle = P.lakes; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(R() * W, y, s * 2.2, s * 0.22, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  paintCraters(g, W, HZ, P, sun, P.haze ? 30 : 100);
  paintRocks(g, W, HZ, { ...P, rocks: P.rocks }, sun, P.haze ? 140 : 320);
  if (P.sun[1]) { // Mặt Trời: đĩa nhỏ chói + quầng bloom (đĩa nhỏ thật, không phải quả cầu to)
    const [x, y] = at(P.sun[0], P.sun[2] || 13), r = 1.6 * P.sun[1] + 1.2, bl = g.createRadialGradient(x, y, 0, x, y, 70 + r * 6);
    bl.addColorStop(0, 'rgba(255,252,240,.95)'); bl.addColorStop(0.08, 'rgba(255,240,205,.5)'); bl.addColorStop(0.3, 'rgba(255,225,170,.12)'); bl.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = bl; g.fillRect(x - 160, y - 160, 320, 320);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  return cv;
}
