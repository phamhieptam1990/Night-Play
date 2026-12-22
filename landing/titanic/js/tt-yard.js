// Xưởng Belfast 1911 (phông minh hoạ dựng bằng mã, theo ảnh tư liệu của Harland & Wolff): mặt bằng ván trượt, giàn cẩu Arrol dạng lưới thép 3 hàng tháp, cầu trục,
// giàn giáo gỗ bao thân tàu và đuôi/mũi, ván đỡ sống tàu, đường ray, đống thép/gỗ. Không phải bản dựng đúng từng công trình. 1 đơn vị = 1 m, tàu ở gốc toạ độ.
import * as THREE from 'three';
import { GY, mat, boxes, bar, hash } from './tt-yard-kit.js';

const STEEL = ['#6b6a68', '#75706a', '#5f6264', '#7d6657', '#6d6a66'], ROWS = [44, -34, -112], TW = 2.6, H = 70, TOP = GY + H;
const pick = (a, i) => a[Math.floor(hash(i * 3.1 + 1) * a.length)];

function tower(L, x, z, i) {                                                      // tháp lưới: 4 cột, 6 khoang, thanh ngang và một chéo mỗi mặt
  const pn = 6, ph = H / pn;
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => L.push({ p: [x + a * TW, GY + H / 2, z + b * TW], s: [1.1, H, 1.1], c: pick(STEEL, i) }));
  for (let k = 0; k <= pn; k++) {
    const y = GY + k * ph;
    L.push({ p: [x, y, z - TW], s: [TW * 2, 0.5, 0.5], c: '#58585a' }, { p: [x, y, z + TW], s: [TW * 2, 0.5, 0.5], c: '#58585a' },
      { p: [x - TW, y, z], s: [0.5, 0.5, TW * 2], c: '#58585a' }, { p: [x + TW, y, z], s: [0.5, 0.5, TW * 2], c: '#58585a' });
    if (k < pn) {
      const f = (k + i) % 2 ? 1 : -1, y1 = y + ph;
      L.push(bar([x - TW, y, z - TW], [x + TW, y1, z - TW], 0.4, '#6a6866'), bar([x + TW, y, z + TW], [x - TW, y1, z + TW], 0.4, '#6a6866'),
        bar([x - TW, y, z + f * TW], [x - TW, y1, z - f * TW], 0.4, '#6a6866'), bar([x + TW, y, z - f * TW], [x + TW, y1, z + f * TW], 0.4, '#6a6866'));
    }
  }
}
function truss(L, a, b, y, depth, step, c, i) {                                  // dầm lưới ngang: cánh trên/dưới + thanh chéo zigzag
  L.push(bar([a[0], y, a[2]], [b[0], y, b[2]], 0.9, c), bar([a[0], y - depth, a[2]], [b[0], y - depth, b[2]], 0.9, c));
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(len / step), dx = (b[0] - a[0]) / n, dz = (b[2] - a[2]) / n;
  for (let k = 0; k < n; k++) {
    const x0 = a[0] + dx * k, z0 = a[2] + dz * k, up = (k + i) % 2;
    L.push(bar([x0, y - (up ? 0 : depth), z0], [x0 + dx, y - (up ? depth : 0), z0 + dz], 0.45, '#6a6764'));
  }
}
function gantry(g, lite) {
  const L = [], xs = []; for (let x = -160; x <= 160; x += lite ? 53.4 : 40) xs.push(x);
  ROWS.forEach((z, r) => xs.forEach((x, i) => { if (r === 0 && Math.abs(x) < 150) return; tower(L, x, z, i + r * 9); }));
  ROWS.forEach((z, r) => truss(L, [-163, 0, z], [163, 0, z], TOP, 6, 10, '#686663', r));
  xs.forEach((x, i) => { for (let r = 0; r < 2; r++) truss(L, [x, 0, ROWS[r]], [x, 0, ROWS[r + 1]], TOP, 6, 11, '#666461', i + r); });
  ROWS.forEach((z) => [GY + 25, GY + 47].forEach((y) => L.push({ p: [0, y, z + TW + 0.8], s: [326, 0.35, 1.6], c: '#6a6259' })));      // lối đi trên tháp
  const cr = [];                                                                                                   // cầu trục: cầu ngang qua 3 hàng + xe con + cáp + vật nâng
  [[-72, 1], [18, 0], [104, 1]].forEach(([x, load], i) => {
    cr.push({ p: [x, TOP + 3, -34], s: [3.4, 3.2, 170], c: '#7c6a3a' }, { p: [x, TOP + 4.7, -34], s: [5, 0.4, 170], c: '#3b3b3b' },
      { p: [x, TOP + 3, -34 + 30 - i * 25], s: [5, 4, 6], c: '#2e3a3f' }, { p: [x, TOP - 18, -34 + 30 - i * 25], s: [0.18, 42, 0.18], c: '#222' });
    if (load) cr.push({ p: [x, TOP - 41, -34 + 30 - i * 25], s: [10, 2.2, 5], c: '#5a5148' }, { p: [x, TOP - 39.2, -34 + 30 - i * 25], s: [2, 1.2, 1.2], c: '#222' });
  });
  g.add(boxes(L, mat({ roughness: 0.75, metalness: 0.25 })), boxes(cr, mat({ roughness: 0.8, metalness: 0.2 })));
}
const taper = (x) => { const t = Math.min(1, Math.max(0, (Math.abs(x) - 72) / 60)); return 1 - 0.75 * t * t * (3 - 2 * t); };
function scaffold(g, lite) {                                                      // giàn giáo gỗ dày nhiều tầng: cột đôi, ván sàn, thanh ngang, chéo chữ X, thang, cột chống xiên vào thân
  const L = [], P = [], LV = lite ? 4 : 5, bay = lite ? 7 : 4.8, LEV = (k) => GY + 5 * k, W = '#9a845d', D = '#b9a47c', T = '#7a6747';
  for (const sd of [-1]) for (let x = -142; x < 142; x += bay) {
    const w = taper(x + bay / 2), zi = sd * (15.5 * w + 2.6), zo = sd * (15.5 * w + 5.2), b = Math.floor((x + 142) / bay), xm = x + bay / 2;
    L.push({ p: [x, GY + 17, zo], s: [0.45, 34, 0.45], c: W }, { p: [x, GY + 17, zi], s: [0.45, 34, 0.45], c: W });
    for (let k = 1; k <= LV; k++) {
      const y = LEV(k);
      P.push({ p: [xm, y, (zi + zo) / 2], s: [bay, 0.24, 2.7], c: D }, { p: [xm, y + 1.0, zo], s: [bay, 0.16, 0.16], c: W }, { p: [xm, y + 0.5, zo], s: [bay, 0.3, 0.1], c: D },
        { p: [x, y - 0.4, (zi + zo) / 2], s: [0.18, 0.18, 2.7], c: T });
      if (k < LV) L.push(bar([x, y, zo], [x + bay, LEV(k + 1), zo], 0.16, W), bar([x + bay, y, zo], [x, LEV(k + 1), zo], 0.16, W));
    }
    if (b % 4 === 1) for (const o of [0.5, 1.4]) L.push(bar([x + o, GY, zo + sd * 1.6], [x + o, LEV(LV), zo], 0.14, T));
    if (b % 3 === 0) L.push(bar([x + 0.3, GY, zo + sd * 11], [x + 0.3, GY + 14 * w + 3, zi - sd * 3.4], 0.4, T));
  }
  [[-143, -1], [143, 1]].forEach(([x, e]) => {                                                                    // giàn giáo ở đuôi/mũi
    for (let z = -13; z <= 13; z += 3.25) L.push({ p: [x + e * 2.4, GY + 17, z], s: [0.45, 34, 0.45], c: W }, { p: [x - e * 3, GY + 15, z], s: [0.45, 30, 0.45], c: W });
    for (let k = 1; k <= LV; k++) P.push({ p: [x - e * 0.3, LEV(k), 0], s: [5.6, 0.24, 27], c: D }, { p: [x + e * 2.4, LEV(k) + 1, 0], s: [0.16, 0.16, 27], c: W },
      { p: [x - e * 3, LEV(k) - 0.4, 0], s: [0.18, 0.18, 27], c: T });
  });
  g.add(boxes(L, mat({ roughness: 1, flatShading: false })), boxes(P, mat({ roughness: 1, flatShading: false })));
}
function ground(g) {                                                                                           // mặt đất, ván đỡ sống tàu, ray, đống thép/gỗ
  const G = [{ p: [0, GY - 3.05, 0], s: [1000, 6, 360], c: '#5a554d' }], T = [];
  for (let i = 0; i < 40; i++) G.push({ p: [-400 + hash(i) * 800, GY + 0.03, -150 + hash(i + 3) * 300], s: [20 + hash(i + 7) * 60, 0.12, 10 + hash(i + 9) * 30], c: ['#6e675a', '#8d8574',
    '#5e594f', '#7b7466'][i % 4] });
  for (let x = -128; x <= 128; x += 3.4) T.push({ p: [x, GY + 0.9, 0], s: [1.3, 1.8, 4.2], c: '#6a5238' }, { p: [x, GY + 0.2, 0], s: [1.8, 0.4, 7], c: '#4a3a28' });
  for (const z of [62, -62, 110]) { G.push({ p: [0, GY + 0.12, z - 0.7], s: [900, 0.16, 0.14], c: '#3a3a3a' }, { p: [0, GY + 0.12, z + 0.7], s: [900, 0.16, 0.14], c: '#3a3a3a' });
    for (let x = -440; x < 440; x += 3) T.push({ p: [x, GY + 0.04, z], s: [0.25, 0.12, 2.3], c: '#2f2a24' }); }
  for (let i = 0; i < 44; i++) {
    const x = -330 + hash(i + 11) * 660, z = (i % 2 ? 1 : -1) * (80 + hash(i + 2) * 55), w = 4 + hash(i + 5) * 8, k = i % 3;
    T.push({ p: [x, GY + (k ? 1.1 : 1.6), z], s: [w, k ? 2.2 : 3.2, 2.6 + hash(i + 6) * 3], r: hash(i) * 0.4, c: ['#7a6a52', '#46484b', '#5b3f33'][k] });
  }
  g.add(boxes(G, mat({ roughness: 1, flatShading: false })), boxes(T, mat({ roughness: 1 })));
}
export function buildYardCore(lite) {
  const g = new THREE.Group(); ground(g); gantry(g, lite); scaffold(g, lite); return g;
}
