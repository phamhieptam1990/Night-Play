// Thể tích mềm dự phòng cho loài chưa có .glb (như dd-fallback của Đại Dương): ghép nhiều khối cầu/elip theo bảng rx-shapes.js,
// pháp tuyến trơn (mergeVertices), màu đỉnh 2–3 tông, chân/cánh chuyển động bằng shader chung kp-motion (aM = mặt nạ, pha, trục xoay).
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { mergeVertices } from '../../kham-pha/engine/lib/utils/BufferGeometryUtils.js';
import { makeMotionMaterial } from '../../kham-pha/engine/fauna/kp-motion.js';
import { SHAPES, DEFAULT_SHAPE } from './rx-shapes.js';

const PI = Math.PI;
const E = (rx, ry, rz, x, y, z, col, o = {}) => {
  const g = new THREE.SphereGeometry(1, o.seg || 10, (o.seg || 10) >> 1); g.deleteAttribute('uv'); g.deleteAttribute('normal');
  g.scale(rx, ry, rz); if (o.rz) g.rotateZ(o.rz); if (o.ry) g.rotateY(o.ry); g.translate(x, y, z);
  return { g, col: new THREE.Color(col), m: o.m || 0, ph: o.ph || 0, pv: o.pv || 0 };
};
const mirror = (fn) => [fn(1), fn(-1)];
function assemble(parts) {
  const P = [], N = [], C = [], M = [];
  for (const { g, col, m, ph, pv } of parts) {
    const w = mergeVertices(g); w.computeVertexNormals(); const q = w.toNonIndexed(), p = q.attributes.position.array, n = q.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) { C.push(col.r, col.g, col.b); M.push(m, ph, pv); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3));
  geo.computeBoundingBox(); return geo;
}
const legs = (c, y, ry, r, xs = [0.52, -0.55], zs = 0.26, hip = -0.2) => xs.flatMap((x, i) => [1, -1].map((s) => E(r, ry, r, x, y, zs * s, c, { m: 1, ph: (i + (s > 0 ? 0 : 1)) * PI, pv: hip,
  seg: 8 })));
function tail(c, pts, r0) {   // chuỗi khối cầu dày đặc dọc theo đường gấp khúc, nhỏ dần về cuối
  const out = []; let k = 0; const total = pts.length - 1;
  for (let i = 0; i < total; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (r0 * 0.7)));
    for (let j = 0; j < n; j++, k++) { const u = (i + j / n) / total, r = r0 * (1 - 0.55 * u); out.push(E(r * 1.15, r, r, x0 + (x1 - x0) * (j / n), y0 + (y1 - y0) * (j / n), 0, c, { seg: 6 })); } }
  return out;
}
const BUILD = {
  primate: (s) => [E(0.62, 0.36, 0.34, 0, 0, 0, s.c[0]), E(0.3, 0.27, 0.26, 0.78, 0.3, 0, s.c[0]), E(0.2, 0.18, 0.2, 0.92, 0.26, 0, s.c[1]), E(0.07, 0.07, 0.07, 0.8, 0.52, 0.2, s.c[0], { seg: 6 }),
    E(0.07, 0.07, 0.07, 0.8, 0.52, -0.2, s.c[0], { seg: 6 }), ...legs(s.legs ? s.c[2] : s.c[0], s.arms ? -0.55 : -0.42, s.arms ? 0.45 : 0.3, 0.14),
    ...tail(s.c[0], [[-0.9, 0.12], [-1.2, 0.3], [-1.4, 0.62], [-1.42, 0.95], [-1.3, 1.2]], 0.1),
    s.rump ? E(0.34, 0.3, 0.36, -0.5, 0, 0, s.c[2]) : null, s.cheek ? E(0.12, 0.1, 0.27, 0.86, 0.14, 0, s.c[2]) : null].filter(Boolean),
  loris: (s) => [E(0.55, 0.4, 0.4, 0, 0, 0, s.c[0]), E(0.34, 0.32, 0.3, 0.68, 0.18, 0, s.c[0]), E(0.2, 0.17, 0.22, 0.92, 0.1, 0, s.c[1]),
    ...mirror((k) => E(0.13, 0.13, 0.1, 0.9, 0.3, 0.15 * k, s.c[2], { seg: 8 })), ...mirror((k) => E(0.07, 0.07, 0.06, 0.92, 0.3, 0.15 * k, 0xfff2c0, { seg: 6 })),
    ...legs(s.c[0], s.sloth ? -0.5 : -0.3, s.sloth ? 0.55 : 0.26, s.sloth ? 0.1 : 0.15, [0.4, -0.4], 0.3)],
  ungulate: (s) => [E(0.8, 0.4, 0.4, 0, 0.55, 0, s.c[0]), E(0.22, 0.46, 0.2, 0.72, 0.95, 0, s.c[0], { rz: -0.5 }), E(0.32, 0.2, 0.18, 1.0, 1.22, 0, s.c[0]),
    E(0.18, 0.12, 0.14, 1.24, 1.14, 0, s.c[1]), ...mirror((k) => E(0.1, 0.07, 0.04, 0.88, 1.36, 0.18 * k, s.c[0], { seg: 6, rz: 0.6 })), ...legs(s.c[0], -0.1, 0.5, 0.1, [0.5, -0.5], 0.24, 0.4),
    ...(s.horns ? mirror((k) => E(0.55, 0.035, 0.035, 0.55, 1.55, 0.1 * k, s.c[2], { seg: 6, rz: -0.5 })) : []),
    ...(s.antlers ? mirror((k) => [E(0.34, 0.03, 0.03, 0.9, 1.55, 0.12 * k, s.c[2], { seg: 6, rz: 0.9 }), E(0.2, 0.03, 0.03, 0.7, 1.75, 0.12 * k, s.c[2], { seg: 6, rz: 0.3 })]).flat() : []),
    ...(s.stripes ? [-0.7, -0.52, -0.34].map((x) => E(0.05, 0.4, 0.42, x, 0.55, 0, s.c[1])) : [])].map((p) => (p.g.translate(0, -0.55, 0), p)),
  feline: (s) => [E(0.95, 0.32, 0.3, 0, 0, 0, s.c[0]), E(0.32, 0.26, 0.26, 1.05, 0.14, 0, s.c[0]), E(0.14, 0.12, 0.14, 1.3, 0.06, 0, s.c[1]),
    ...mirror((k) => E(0.08, 0.08, 0.05, 1.0, 0.4, 0.15 * k, s.c[0], { seg: 6 })), ...legs(s.c[0], -0.38, 0.34, 0.095, [0.62, -0.62], 0.22, -0.1),
    ...tail(s.c[0], [[-1.0, 0.1], [-1.35, 0.14], [-1.7, 0.22], [-2.0, 0.34]], 0.09),
    ...(s.spots ? [[-0.5, 1], [-0.1, 1], [0.35, -1], [-0.3, -1], [0.1, 1]].map(([x, k]) => E(0.12, 0.05, 0.12, x, 0.3, 0.1 * k, s.c[2], { seg: 6 })) : [])],
  pangolin: (s) => [E(0.95, 0.34, 0.42, 0, 0, 0, s.c[0]), E(0.28, 0.2, 0.2, 1.0, -0.05, 0, s.c[1]), E(0.3, 0.1, 0.1, 1.3, -0.1, 0, s.c[1]), E(0.75, 0.18, 0.2, -1.4, -0.05, 0, s.c[0]),
    ...[-0.8, -0.5, -0.2, 0.1, 0.4, 0.7].map((x) => E(0.18, 0.1, 0.46, x, 0.27, 0, s.c[2], { seg: 8 })), ...legs(s.c[1], -0.28, 0.18, 0.1, [0.55, -0.55], 0.3, -0.1)],
  // chim
  bird: (s, span = 0.6, beak = 0.2) => [E(0.55, 0.3, 0.32, 0, 0, 0, s.c[0]), E(0.5, 0.2, 0.3, 0.05, -0.1, 0, s.c[1]), E(0.2, 0.2, 0.2, 0.62, 0.22, 0, s.c[0]), E(beak, 0.06, 0.07,
    0.62 + beak + 0.1, 0.2, 0, s.c[2]),
    E(0.5, 0.05, 0.2, -0.85, 0, 0, s.c[0]), ...mirror((k) => E(0.3, 0.03, span, 0, 0.12, span * k, s.c[0], { m: 1, seg: 8 })), s.crest ? E(0.18, 0.18, 0.1, 0.5, 0.45, 0,
      s.c[1] === s.c[2] ? s.c[1] : s.c[2], { rz: -0.5 }) : null].filter(Boolean),
  owl: (s) => [E(0.55, 0.38, 0.4, 0, 0, 0, s.c[0]), E(0.3, 0.3, 0.3, 0.55, 0.2, 0, s.c[1]), E(0.34, 0.34, 0.34, 0.5, 0.25, 0, s.c[0]), E(0.1, 0.3, 0.3, 0.8, 0.22, 0, s.c[1]), E(0.07, 0.07,
    0.05, 0.9, 0.18, 0, s.c[2]),
    E(0.4, 0.05, 0.2, -0.85, -0.05, 0, s.c[0]), ...mirror((k) => E(0.4, 0.03, 0.85, 0, 0.1, 0.85 * k, s.c[0], { m: 1, seg: 8 }))],
  hornbill: (s) => [E(0.55, 0.3, 0.32, 0, 0, 0, s.c[0]), E(0.2, 0.2, 0.2, 0.62, 0.22, 0, s.c[0]), E(0.6, 0.12, 0.1, 1.15, 0.18, 0, s.c[2]), E(0.3, 0.08, 0.09, 0.95, 0.34, 0, s.c[2]),
    E(0.55, 0.05, 0.22, -0.9, 0, 0, s.c[1]), ...mirror((k) => E(0.35, 0.03, 1.05, 0, 0.12, 1.05 * k, s.c[0], { m: 1, seg: 8 })), ...mirror((k) => E(0.3, 0.025, 0.4, 0.05, 0.14, 0.3 * k,
      s.c[1], { m: 1, seg: 6 }))],
  eagle: (s) => [E(0.6, 0.3, 0.3, 0, 0, 0, s.c[0]), E(0.5, 0.2, 0.26, 0.05, -0.1, 0, s.c[1]), E(0.2, 0.18, 0.18, 0.66, 0.22, 0, s.white ? 0xf5f5f2 : s.c[0]), E(0.14, 0.07, 0.07, 0.9, 0.16, 0, s.c[2]),
    E(0.55, 0.04, 0.22, -0.85, 0, 0, s.white ? 0xf5f5f2 : s.c[0]), ...mirror((k) => E(0.45, 0.03, 1.1, 0, 0.12, 1.1 * k, s.c[0], { m: 1, seg: 8 })), s.crest ? E(0.18, 0.2, 0.12, 0.5, 0.45,
      0, s.c[0], { rz: -0.6 }) : null].filter(Boolean),
  parrot: (s) => [E(0.5, 0.26, 0.28, 0, 0, 0, s.c[0]), E(0.22, 0.22, 0.22, 0.6, 0.2, 0, s.c[0]), E(0.12, 0.13, 0.1, 0.82, 0.16, 0, 0xe9e2c8), E(0.12, 0.1, 0.2, 0.72, 0.2, 0, s.c[2], { seg: 6 }),
    E(0.8, 0.04, 0.1, -1.0, -0.05, 0, s.c[1]), ...mirror((k) => E(0.32, 0.03, 0.7, 0, 0.1, 0.7 * k, s.c[0], { m: 1, seg: 8 })), E(0.3, 0.1, 0.3, -0.1, 0, 0, s.c[1], { seg: 6 })],
  'ground-bird': (s) => [E(0.6, 0.34, 0.34, 0, 0, 0, s.c[0]), E(0.2, 0.16, 0.16, 0.7, 0.35, 0, s.c[s.train ? 1 : 0]), E(0.14, 0.05, 0.05, 0.9, 0.34, 0, 0xd9b14a, { seg: 6 }), E(0.22, 0.14,
    0.18, 0.78, 0.5, 0, s.c[2], { seg: 6 }),
    E(0.7, 0.06, 0.14, -0.95, 0.05, 0, s.c[1]), ...[[0.1, 1], [0.1, -1]].map(([x, k], i) => E(0.04, 0.4, 0.04, x, -0.5, 0.12 * k, 0xc9a35a, { m: 1, ph: i * PI, pv: -0.2, seg: 6 })),
    ...(s.train ? [0, 1, 2, 3, 4].map((i) => E(0.9, 0.04, 0.09, -1.0, 0.25 + i * 0.12, (i - 2) * 0.2, s.c[0], { rz: 0.1, ry: (i - 2) * 0.12 })) : [])],
  snake: (s) => [...Array.from({ length: 10 }, (_, i) => { const r = 0.13 * (1 - i * 0.07); return E(0.14, r, r, 0.95 - i * 0.2, r, 0, s.c[0], { seg: 8 }); }),
    ...Array.from({ length: 8 }, (_, i) => E(0.12, 0.05, 0.08, 0.8 - i * 0.2, 0.02, 0, s.c[1], { seg: 6 })), E(0.22, 0.12, 0.14, 1.12, 0.14, 0, s.c[0], { seg: 8 }),
    ...mirror((k) => E(0.04, 0.04, 0.04, 1.2, 0.2, 0.09 * k, s.c[2], { seg: 5 })), ...(s.hood ? [E(0.05, 0.36, 0.32, 0.74, 0.3, 0, s.c[1])] : [])],
  frog: (s) => [E(0.55, 0.32, 0.4, 0, 0, 0, s.c[0]), E(0.5, 0.18, 0.36, 0, -0.12, 0, s.c[1]), E(0.34, 0.24, 0.34, 0.5, 0.1, 0, s.c[0]), ...mirror((k) => E(0.1, 0.1, 0.1, 0.6, 0.32, 0.2 * k,
    s.c[2], { seg: 8 })),
    ...mirror((k) => E(0.36, 0.14, 0.12, -0.25, -0.2, 0.42 * k, s.c[0], { m: 0 })), ...mirror((k) => E(0.1, 0.2, 0.08, 0.35, -0.28, 0.3 * k, s.c[0], { seg: 6 })),
    ...(s.cricket ? mirror((k) => E(0.7, 0.02, 0.02, 1.0, 0.5, 0.12 * k, s.c[2], { seg: 5, rz: 0.4 })) : [])],
  firefly: (s) => [E(0.5, 0.14, 0.16, 0.1, 0, 0, s.c[0]), E(0.38, 0.16, 0.16, -0.5, 0, 0, s.c[1]), E(0.15, 0.12, 0.14, 0.62, 0.02, 0, s.c[0]), ...mirror((k) => E(0.45, 0.02, 0.22, -0.05,
    0.14, 0.22 * k, 0xe8e8e8, { m: 1, seg: 6 }))]
};
const KIND = { primate: 'walk4', loris: 'walk4', ungulate: 'walk4', feline: 'walk4', pangolin: 'walk4', 'ground-bird': 'walk4', snake: 'swim', frog: 'hop', firefly: 'fly' };
const BIRD = { bird: [0.6, 0.2], owl: null, hornbill: null, eagle: null, parrot: null };
const cache = {};
export const shapeOf = (id) => SHAPES[id] || DEFAULT_SHAPE;
// trả về { geo, kind, lift } (lift = khoảng từ tâm xuống chân, theo đơn vị hình dạng; dùng để đặt chân chạm nền)
export function fallbackGeo(id) {
  if (cache[id]) return cache[id];
  const s = shapeOf(id), fn = BUILD[s.k] || BUILD.ungulate, parts = (s.k in BIRD && BIRD[s.k]) ? fn(s, ...BIRD[s.k]) : fn(s), geo = assemble(parts);
  return (cache[id] = { geo, kind: KIND[s.k] || 'fly', lift: -geo.boundingBox.min.y, tris: geo.attributes.position.count / 3 });
}
export function fallbackMaterial(kind) {
  const m = makeMotionMaterial(kind, { color: 0xffffff }); m.flatShading = false; m.vertexColors = true; m.needsUpdate = true; return m;
}
export function fallbackMesh(id, phase = 0) {
  const f = fallbackGeo(id), mesh = new THREE.Mesh(f.geo, fallbackMaterial(f.kind));
  if (f.kind === 'walk4') mesh.material.userData.motion.uAmp.value = 0.35;   // chân đung đưa vừa phải
  mesh.material.userData.motion.uPhase.value = phase; mesh.frustumCulled = false; mesh.userData.kind = f.kind; mesh.userData.lift = f.lift; return mesh;
}
