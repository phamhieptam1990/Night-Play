// Thượng tầng: các lớp boong (B, A, boong thuyền), nhà boong, đài chỉ huy, mái vòm kính, lan can, ống thông gió. Mốc cao (m trên mực nước): B 12.4, A 15.4, boong thuyền 18.4.
import * as THREE from 'three';
import { halfBeam } from './tt-hull.js';
import { facadeTextures, FACADE_W, deckTexture, railTexture } from './tt-tex.js';
import { ribbon } from './tt-hull.js';

export const Y_B = 12.4, Y_A = 15.4, Y_BOAT = 18.4, Y_ROOF = 21.4;
const WALL = '#e9e6dc';

function facadeMat(kind, lit) {
  const t = facadeTextures(kind), w = FACADE_W[kind];
  t.map.repeat.set(1 / w, -1 / 3); t.map.offset.set(0, 1 / 3); t.emissive.repeat.copy(t.map.repeat); t.emissive.offset.copy(t.map.offset);
  const mat = new THREE.MeshStandardMaterial({ map: t.map, emissiveMap: t.emissive, emissive: '#ff9a40', emissiveIntensity: 0, roughness: 0.7, metalness: 0.02 });
  lit.push({ mat, k: 2.4 }); return mat;
}
// khối đùn theo mặt bằng: cạnh ngoài theo hình thân tàu (trừ lề inset) hoặc chữ nhật nửa rộng hw cố định
export function planBox(x0, x1, y0, y1, inset, hwFix, wallMat, capMat) {
  const pts = []; const n = 14;
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; pts.push([x, hwFix ? hwFix : Math.max(1, halfBeam(x) - inset)]); }
  const sh = new THREE.Shape(); pts.forEach((p, i) => (i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]))); for (let i = n; i >= 0; i--) sh.lineTo(pts[i][0], -pts[i][1]); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
  return new THREE.Mesh(g, [capMat, wallMat]);
}
export const edge = (x0, x1, inset, sgn, hwFix, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, sgn * (hwFix || Math.max(1, halfBeam(x) - inset))]; });

export function buildDecks(lit, q) {
  const g = new THREE.Group(), cab = facadeMat('cab', lit), prom = facadeMat('prom', lit), house = facadeMat('house', lit);
  const dt = deckTexture(); dt.repeat.set(1 / 4, 1 / 4);
  const wood = new THREE.MeshStandardMaterial({ map: dt, roughness: 0.9 }), roof = new THREE.MeshStandardMaterial({ color: '#c9c5b8', roughness: 0.8 });
  const white = new THREE.MeshStandardMaterial({ color: WALL, roughness: 0.65 }), glass = new THREE.MeshStandardMaterial({ color: '#10161f', roughness: 0.2, metalness: 0.4 });
  g.add(planBox(-83, 68, Y_B, Y_A, 0.55, 0, cab, wood));                          // boong B
  g.add(planBox(-52, 63, Y_A, Y_BOAT, 0.9, 0, prom, wood));                       // boong A (dạo)
  g.add(planBox(-40, 60, Y_BOAT, Y_ROOF, 0, 7.4, house, roof));                   // nhà boong thuyền
  g.add(planBox(-14, 38, Y_ROOF, Y_ROOF + 1.1, 0, 4.2, white, roof));              // mái phụ giữa các ống khói
  // đài chỉ huy: nhà lái + hai cánh nhô ra mạn
  g.add(planBox(60, 70, Y_BOAT, Y_ROOF, 0, 6.2, house, roof));
  const wing = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.1, 29), white); wing.position.set(65.3, Y_BOAT + 0.55, 0); g.add(wing);
  const wing2 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 29.2), roof); wing2.position.set(65.3, Y_BOAT + 1.2, 0); g.add(wing2);
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.3, 11.6), glass); front.position.set(70.15, Y_BOAT + 2.2, 0); g.add(front);
  // nhà mũi (boong A phía trước đài) + nhà đuôi
  g.add(planBox(68, 82, Y_B, Y_A, 0.9, 0, cab, wood));
  g.add(planBox(-96, -83, Y_B, Y_A, 1.1, 0, cab, wood));
  // mái vòm kính cầu thang lớn (trước và sau) + cửa sáng
  [[47, 3.4], [-33.5, 3.0]].forEach(([x, r]) => {
    const m = new THREE.MeshStandardMaterial({ color: '#8fb4cc', roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.55, emissive: '#ffa24a', emissiveIntensity: 0, depthWrite: false });
    lit.push({ mat: m, k: 1.1 });
    const d = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), m); d.scale.set(1.5, 0.62, 1); d.position.set(x, Y_ROOF, 0); g.add(d);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.5, 18, 1, true), white); rim.scale.set(1.5, 1, 1); rim.position.set(x, Y_ROOF + 0.2, 0); g.add(rim);
  });
  // cầu thang ngoài lên đài chỉ huy (hai mạn)
  [1, -1].forEach((sg) => { const st = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.18, 1.1), white); st.position.set(56, Y_BOAT + 1.5, sg * 8.4); st.rotation.z = 0.46; g.add(st); });
  // lan can: boong thuyền (mép lớp A), boong dạo B ở hai đầu, nhà mũi
  const rm = new THREE.MeshBasicMaterial({ map: railTexture(), side: THREE.DoubleSide, alphaTest: 0.5, color: '#f0eee6' });
  rm.map.repeat.set(1 / 3, 1); rm.map.wrapT = THREE.ClampToEdgeWrapping;
  const rail = (pts, y) => { const m = new THREE.Mesh(ribbon(pts, 1.1, () => y), rm); m.renderOrder = 1; g.add(m); };
  [1, -1].forEach((sg) => { rail(edge(-52, 63, 0.95, sg, 0), Y_BOAT); rail(edge(-83, -52, 0.6, sg, 0), Y_A); rail(edge(63, 68, 0.6, sg, 0), Y_A); });
  rail([[-52, -halfBeam(-52) + 0.95], [-52, halfBeam(-52) - 0.95]], Y_BOAT); rail([[63, -halfBeam(63) + 0.95], [63, halfBeam(63) - 0.95]], Y_BOAT);
  // ống thông gió (instanced)
  const vp = [[52, 5.5], [52, -5.5], [24, 7.9], [24, -7.9], [-2, 7.9], [-2, -7.9], [-32, 7.9], [-32, -7.9], [-60, 6], [-60, -6], [-72, 0], [90, 3], [90, -3], [-100, 3], [-100, -3]];
  const cowl = new THREE.MeshStandardMaterial({ color: '#d7d1bd', roughness: 0.6 });
  const vm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.55, 2.6, 8), white, vp.length);
  const cm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.75, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), cowl, vp.length);
  const o = new THREE.Object3D();
  vp.forEach(([x, z], i) => {
    const y = x > 66 ? 12.7 + (x > 88 ? 0.3 : 0) : x < -83 ? (x < -96 ? 13 : Y_A) : x < -40 ? Y_A : Y_ROOF;
    o.position.set(x, y + 1.3, z); o.updateMatrix(); vm.setMatrixAt(i, o.matrix);
    o.position.y = y + 2.7; o.updateMatrix(); cm.setMatrixAt(i, o.matrix);
  });
  g.add(vm, cm);
  void q; return g;
}
