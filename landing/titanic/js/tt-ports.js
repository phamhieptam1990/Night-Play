// Bến cảng dựng GIẢN LƯỢC bằng thủ tục cho phim "Chuyến đi đầu tiên": xưởng Belfast (giàn cẩu Arrol, giàn giáo), bến Southampton, neo ngoài khơi Cherbourg và Queenstown.
// Chỉ là phông minh hoạ, không phải bản dựng chi tiết đúng từng công trình. Tàu ở gốc toạ độ, mũi +x, mạn trái (port) hướng -z. 1 đơn vị = 1 m.
import * as THREE from 'three';
import { buildYardSet, buildSotonLife } from './tt-yard-set.js';
import { GY, mat, boxes, hash } from './tt-yard-kit.js';
import { addPortDetail } from './tt-ports-detail.js';

const slab = (x0, x1, z0, z1, top, c) => ({ p: [(x0 + x1) / 2, top - 3, (z0 + z1) / 2], s: [x1 - x0, 6, Math.abs(z1 - z0)], c });

// mái hai dốc: lăng trụ tam giác (hình trụ 3 cạnh nằm ngang)
const roof = new THREE.CylinderGeometry(0.72, 0.72, 1, 3);
function sheds(list, group) {
  group.add(boxes(list));
  group.add(boxes(list.map((it) => ({ p: [it.p[0], it.p[1] + it.s[1] / 2 + it.s[1] * 0.18, it.p[2]], s: [it.s[2] * 0.8, it.s[0], it.s[1] * 0.5],
    rx: Math.PI / 2, rz: Math.PI / 2, r: 0, c: '#5a4b44' })), mat(), roof));
}

function cranes(group, xs, z) {                                                                                  // cần trục bến nhỏ: tháp + cần xiên
  const L = []; xs.forEach((x, i) => L.push({ p: [x, 14, z], s: [4, 28, 4], c: '#2f4a3f' }, { p: [x + 12, 33, z], s: [34, 1.6, 1.6], rz: 0.35, c: '#2f4a3f' },
    { p: [x, 30, z], s: [8, 5, 6], c: '#3c3c3c' }));
  group.add(boxes(L));
}
function tender(x, z, ry, lampMat) {                                                                              // tàu nhỏ đưa đón hành khách (tender): thân, buồng lái, ống khói, đèn
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(46, 6, 10), mat({ color: '#1d2228' })), deck = new THREE.Mesh(new THREE.BoxGeometry(40, 1, 9), mat({ color: '#9a8f7c' }));
  const cab = new THREE.Mesh(new THREE.BoxGeometry(22, 6, 8), mat({ color: '#d8d6cf' })), fun = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 9, 10), mat({ color: '#c9a64a' }));
  hull.position.y = 1.5; deck.position.y = 4.8; cab.position.set(-3, 8, 0); fun.position.set(-6, 15, 0);
  const prow = new THREE.Mesh(new THREE.BoxGeometry(8, 6, 8), mat({ color: '#1d2228' })); prow.position.set(26, 1.5, 0); prow.scale.set(1, 1, 0.5); prow.rotation.y = 0.7;
  g.add(hull, deck, cab, fun, prow);
  [[-14, 8], [0, 8], [10, 8]].forEach(([lx, ly]) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.7, 6, 5), lampMat); l.position.set(lx, ly + 0.5, 4.2); g.add(l); });
  g.position.set(x, 0, z); g.rotation.y = ry; g.userData.bob = hash(x + z); return g;
}
// dãy đồi/núi mờ ở xa: lưới phẳng nhiễu, tô màu theo độ cao. u ∈ [0,1]: 0 sát bờ (gần camera) → 1 xa nhất
const hillH = (x, u, hmax, seed) => {
  const n = Math.sin(x * 0.0043 + seed) * 0.5 + Math.sin(x * 0.011 + seed * 2) * 0.3 + Math.sin(x * 0.027 + seed * 3) * 0.2;
  return Math.max(0, (0.55 + 0.45 * n) * hmax * Math.min(1, u * 1.6) * (1 - 0.35 * Math.max(0, u - 0.6)));
};
function hills(z, width, hmax, seed, lo, hi, seg = 70) {
  const g = new THREE.PlaneGeometry(width, 160, seg, 6), p = g.attributes.position, col = [], a = new THREE.Color(lo), b = new THREE.Color(hi);
  for (let i = 0; i < p.count; i++) {
    const hh = hillH(p.getX(i), (p.getY(i) + 80) / 160, hmax, seed);
    p.setZ(i, hh); const c = a.clone().lerp(b, Math.min(1, hh / hmax)); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat({ vertexColors: true })); m.rotation.x = -Math.PI / 2; m.position.set(0, -2, z); m.frustumCulled = false; return m;
}
function houses(zc, n, c, hmax, seed) {                                                                           // dãy nhà nhỏ nằm trên sườn đồi (Queenstown)
  const L = [];
  for (let i = 0; i < n; i++) {
    const x = -300 + (i / n) * 600 + hash(i) * 14, u = 0.14 + hash(i + 9) * 0.3, w = 10 + hash(i + 5) * 6;
    L.push({ p: [x, hillH(x, u, hmax, seed) - 2 + 4.2, zc + 80 - u * 160], s: [w, 8, 9], c: c[i % c.length] });
  }
  return boxes(L);
}

export function buildPorts(lite) {
  const root = new THREE.Group(), sets = {}, lampMat = new THREE.MeshBasicMaterial({ color: '#ffb866' });
  const quay = (z0, z1) => boxes([slab(-420, 420, z0, z1, 3.2, '#6d6e6a')]);
  const mk = (id, ...kids) => { const g = new THREE.Group(); g.visible = false; kids.forEach((k) => k && g.add(k)); sets[id] = g; root.add(g); return g; };
  // Belfast: bồn hoàn thiện giữa hai bờ, giàn cẩu thép cao ~70 m trên tàu, giàn giáo, xưởng ở hai bên
  const yard = mk('yard', hills(-880, 3400, 150, 1.3, '#3c4a3e', '#6d7b6c'));
  yard.position.y = 0; const ys = buildYardSet(lite); yard.add(ys);
  sheds([{ p: [-300, GY + 11, -170], s: [110, 16, 36], c: '#7b6a5b' }, { p: [-110, GY + 10, -178], s: [110, 14, 34], c: '#83786a' }, { p: [200, GY + 12, -172], s: [100, 18, 34], c: '#6f625a' },
    { p: [330, GY + 10, 130], s: [60, 14, 30], c: '#7b6a5b' }], yard);
  // Southampton: bến bê tông bên mạn trái (port side to), nhà kho, cần trục, thang lên tàu
  const soton = mk('soton', quay(-30, -240), hills(-1400, 4200, 90, 4.1, '#4a5a4b', '#79866f'));
  sheds([{ p: [-170, 12, -95], s: [110, 18, 40], c: '#8a7968' }, { p: [-20, 11, -100], s: [120, 16, 42], c: '#7e7466' }, { p: [150, 12, -92], s: [100, 18, 38],
    c: '#86786a' }, { p: [270, 10, -110], s: [60, 14, 34], c: '#7a6e62' }], soton);
  cranes(soton, [-210, -60, 100, 240], -42); soton.add(buildSotonLife(lite));
  const bol = []; for (let x = -240; x <= 240; x += 24) bol.push({ p: [x, 4.2, -33], s: [1.2, 2, 1.2], c: '#222' });
  soton.add(boxes(bol), boxes([{ p: [10, 10, -22], s: [2.4, 0.5, 20], rx: 0.5, c: '#8c8c84' }]));
  const crates = []; for (let i = 0; i < 26; i++) crates.push({ p: [-250 + hash(i) * 500, 5, -50 - hash(i + 4) * 14], s: [5 + hash(i + 2) * 4, 3.6, 4 + hash(i + 7) * 3],
    c: ['#7a5a3a', '#4a5e66', '#6f4a3a'][i % 3] });
  soton.add(boxes(crates));
  // Cherbourg: tàu neo ngoài khơi, đê chắn sóng xa, hai tàu nhỏ đưa đón (tender)
  const cher = mk('cher', boxes([{ p: [0, 5, -560], s: [1500, 12, 14], c: '#6a6f73' }, { p: [-520, 12, -560], s: [26, 24, 26], c: '#5d6266' }, { p: [520, 12, -560],
    s: [26, 24, 26], c: '#5d6266' }]), hills(-1500, 4600, 160, 7.7, '#39433f', '#66726b'));
  cher.add(tender(78, 50, 0.12, lampMat), tender(-70, 58, -0.2, lampMat));
  // Queenstown (Cobh): sườn đồi xanh có nhà nhỏ, hai tàu nhỏ
  const cobh = mk('cobh', hills(-520, 3600, 120, 2.2, '#3f6a3a', '#8aa166'), houses(-520, 54, ['#c9ccd2', '#d9b06e', '#a8bfa0', '#c58f7f', '#9fb2c9'], 120, 2.2));
  cobh.add(tender(86, 54, -0.1, lampMat), tender(-84, 64, 0.25, lampMat));
  addPortDetail(sets, lite);
  return {
    group: root,
    seaY: (id) => (id === 'yard' ? GY - 3 : 0),
    show(id) { Object.entries(sets).forEach(([k, g]) => { g.visible = k === id; }); },
    tick(time) {
      Object.values(sets).forEach((g) => g.visible && g.children.forEach((c) => {
        if (c.userData.tick) c.userData.tick(time);
        if (c.userData.bob === undefined) return;
        c.position.y = Math.sin(time * 0.9 + c.userData.bob * 9) * 0.35; c.rotation.z = Math.sin(time * 0.7 + c.userData.bob * 7) * 0.012;
      }));
    }
  };
}
