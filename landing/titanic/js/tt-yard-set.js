// Bố cục cảnh Belfast 1911: xưởng + giàn cẩu + giàn giáo (tt-yard.js) và đời sống (tt-yard-life.js): thợ trên sàn giàn giáo và dưới đất, xe ngựa, tàu kéo, thuyền, tàu xa, khói.
import * as THREE from 'three';
import { GY, hash } from './tt-yard-kit.js';
import { buildYardCore } from './tt-yard.js';
import { railPeople } from './tt-crowd-rail.js';
import { crowd, carts, tug, rowboats, farShips, skeleton, smoke, chimneys } from './tt-yard-life.js';

export function buildYardSet(lite) {
  const g = new THREE.Group(), W = [];
  g.add(buildYardCore(lite), skeleton(-74, -122, 110), chimneys([[-260, 150, 62], [310, 160, 70], [40, 165, 54]]));
  const nw = lite ? 46 : 90;
  for (let i = 0; i < nw; i++) {                                                                                  // thợ: 60% trên sàn giàn giáo, còn lại dưới đất quanh tàu
    const sd = hash(i + 1) < 0.5 ? -1 : 1, x = -135 + hash(i + 2) * 270;
    if (hash(i + 3) < 0.6) { const k = 1 + Math.floor(hash(i + 4) * 5), w = 1 - 0.75 * Math.pow(Math.min(1, Math.max(0, (Math.abs(x) - 72) / 60)), 2);
      W.push({ p: [x, GY + 5.5 * k + 0.12, sd * (16.5 * w + 4.2)], r: hash(i + 5) * 6.28, k: hash(i + 6), s: 1.62 + hash(i + 7) * 0.2 }); }
    else W.push({ p: [-200 + hash(i + 8) * 400, GY, sd * (24 + hash(i + 9) * 70)], r: hash(i + 10) * 6.28, k: hash(i + 11), s: 1.6 + hash(i + 12) * 0.22 });
  }
  // nhóm thợ gần máy quay: người 3D (bóng người khối chỉ giữ ở xa, cỡ vài điểm ảnh)
  const close = [];
  for (let i = 0; i < (lite ? 6 : 10); i++) close.push({ x: -30 + (i % 5) * 1.8 + hash(i), y: GY, z: 85 + Math.floor(i / 5) * 2 + hash(i + 3), r: Math.PI + hash(i + 20) * 1.2 - 0.6 });
  const near = railPeople(close, ['p3m', 'sa', 'p3m', 'm2']); g.add(near.group);
  const far = W.filter((a) => a.p[1] > GY + 1 || Math.abs(a.p[2]) < 40 || a.p[2] < 0 || Math.abs(a.p[0]) > 230);   // bỏ người nằm sát đường máy quay
  g.add(crowd(far), carts([[-90, GY, 96, 0.2], [60, GY, 118, -0.15], [-250, GY, 70, 1.4], [180, GY, 76, 0.05]]));
  const sy = GY - 3, mud = new THREE.Mesh(new THREE.PlaneGeometry(4000, 700), new THREE.MeshBasicMaterial({ color: '#6b665a', transparent: true, opacity: 0.8 }));
  mud.rotation.x = -Math.PI / 2; mud.position.set(0, sy + 0.08, 520); g.add(mud);                                                                                                 // mặt sông Lagan thấp hơn đất xưởng
  g.add(tug(60, 236, 0.1, sy), tug(-130, 270, -0.2, sy), rowboats([[200, sy, 215, 0.4], [-20, sy, 210, -0.2], [-240, sy, 230, 1.0]]),
    farShips([[-300, sy, 380, 150, 16, 2], [150, sy, 430, 190, 20, 3], [420, sy, 360, 120, 14, 2]]));
  const sm = smoke([[-260, GY + 62, 150, lite ? 8 : 14, 0.05], [310, GY + 70, 160, lite ? 8 : 14, 0.045], [40, GY + 54, 165, lite ? 6 : 10, 0.06], [64, sy + 11, 236, 8, 0.12, 0.35]]);
  g.add(sm.object); g.userData.tick = (t) => { sm.tick(t); near.update(t, 1); };
  return g;
}

// Southampton 10/4/1912: đám đông trên bến, xe ngựa, tàu kéo, tàu khác neo kế bên, khói
export function buildSotonLife(lite) {
  const g = new THREE.Group(), W = [], top = 3.2;
  const n = lite ? 70 : 150;
  for (let i = 0; i < n; i++) W.push({ p: [-210 + hash(i) * 420, top, -34 - hash(i + 3) * 26], r: hash(i + 5) * 6.28, k: hash(i + 9), s: 1.55 + hash(i + 12) * 0.28 });
  // chân thang lên tàu
  for (let i = 0; i < 24; i++) W.push({ p: [4 + hash(i + 40) * 22, top + 0.5 + (i % 3 ? 0.1 : 0), -33 - hash(i + 50) * 5], r: Math.PI / 2 + hash(i) * 0.4, k: hash(i + 60),
    s: 1.6 + hash(i + 70) * 0.2 });
  g.add(crowd(W), carts([[-120, top, -62, 0.1], [90, top, -70, -0.2], [210, top, -58, 0.05]]));
  g.add(tug(30, 80, 0.2, 0), tug(-150, 120, -0.15, 0), rowboats([[160, 0, 70, 0.3], [-60, 0, 90, -0.4]]),
    farShips([[-120, 0, 190, 200, 18, 3], [260, 0, 240, 170, 16, 2]]), chimneys([[-300, -280, 74], [240, -300, 66]]));
  const sm = smoke([[-300, top + 56, -280, lite ? 8 : 12, 0.05], [240, top + 48, -300, lite ? 8 : 12, 0.05], [24, 12, 80, 8, 0.12, 0.35]]); g.add(sm.object); g.userData.tick = (t) => sm.tick(t);
  return g;
}
