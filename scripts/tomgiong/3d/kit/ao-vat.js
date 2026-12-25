// Đồ đặt trong ao cắt lớp: ống xả, đống bùn vét, bao vôi, bó chà, đĩa đo độ trong, lúa, lưới rào.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { patch, rng } from '/tomgionghuyhoang/js/tom3d/shared.js';
import { branch } from '/tomgionghuyhoang/js/tom3d/st-pl.js';
import { grass } from '/tomgionghuyhoang/js/tom3d/props.js';
import { limeSack, limeChunks } from './solids.js';
import { BANK } from './ao-dat.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, rough, fade, key, extra = {}) => patch(new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra }), fade, { key, rim: 0.15, caustic: 0 });
const add = (group, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); group.add(m); return m; };

/** ống xả đáy ở bờ phải, còn chảy một dòng mỏng */
export function drain(sh, fade) {
  const group = new THREE.Group(), x = sh.E * 0.8, z = -1.1, y = sh.hard(x, z) + 0.28;
  const pipe = std(0x8d9296, 0.45, fade, 'pipe', { metalness: 0.4 }), water = std(0xbfd0c0, 0.15, fade, 'flow', { transparent: true, opacity: 0.6 });
  add(group, new THREE.CylinderGeometry(0.13, 0.13, 0.9, 20, 1, true).rotateZ(Math.PI / 2), pipe, x + 0.22, y, z).rotation.z = 0.14;
  add(group, new THREE.TorusGeometry(0.13, 0.025, 8, 24).rotateY(Math.PI / 2), pipe, x - 0.23, y - 0.065, z);
  const flow = new THREE.CatmullRomCurve3([V(x - 0.22, y - 0.14, z), V(x - 0.34, y - 0.22, z), V(x - 0.4, sh.hard(x - 0.4, z) + 0.45, z)]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(flow, 20, 0.035, 8), water));
  return { group, at: V(x - 0.1, y + 0.05, z) };
}

function heap(rad, seed) {
  const g = new THREE.SphereGeometry(rad, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + Math.sin(x * 11 + seed) * Math.sin(z * 13) * 0.14 + Math.sin(y * 17 + x * 7) * 0.09;
    p.setXYZ(i, x * k * 1.35, y * k * 0.8, z * k);
  }
  g.computeVertexNormals();
  return g;
}

/** bùn vét đổ trên bờ trái */
export function mudPile(E, fade) {
  const group = new THREE.Group(), mud = std(0x3b2e1c, 0.35, fade, 'pile');
  const x = -E * 1.2, far = -2;
  add(group, heap(0.5, 1), mud, x, BANK - 0.04, far - 0.7);
  add(group, heap(0.3, 4), mud, x + 0.2, BANK - 0.04, far - 0.1);
  add(group, heap(0.34, 9), mud, x - 0.5, BANK - 0.04, far - 1.3);
  return { group, at: V(x, BANK + 0.36, far - 0.7) };
}

/** bao vôi trên bờ phải, vài cục rơi quanh */
export function limeOnBank(E, fade) {
  const group = new THREE.Group(), x = E * 1.16;
  for (const [dx, z, s, ry] of [[0, -2.5, 0.45, -0.4], [0.5, -3, 0.4, 0.3], [0.05, -3.6, 0.43, -0.1]]) {
    const sack = limeSack();
    sack.scale.setScalar(s); sack.position.set(x + dx, BANK + 0.87 * s - 0.02, z); sack.rotation.y = ry;
    group.add(sack);
  }
  group.add(limeChunks([[x - 0.38, BANK + 0.05, -2.2, 0.09], [x - 0.18, BANK + 0.04, -2, 0.06], [x + 0.3, BANK + 0.05, -2.1, 0.07]]));
  return { group, at: V(x, BANK + 0.6, -2.5) };
}

/** bó chà cắm đáy làm giá thể */
export function brush(x, y, z, fade, r) {
  const group = new THREE.Group(), wood = std(0x6e4a22, 0.85, fade, 'cha', { emissive: 0x140c04 });
  for (let i = 0; i < 12; i++) {
    const a = r() * 6.28, len = 0.45 + r() * 0.42, base = [x + (r() - 0.5) * 0.2, y - 0.08, z + (r() - 0.5) * 0.2];
    const mid = [base[0] + Math.cos(a) * len * 0.34, base[1] + len * 0.52, base[2] + Math.sin(a) * len * 0.2];
    group.add(branch([base, mid, [base[0] + Math.cos(a) * len * 0.82, base[1] + len * (0.62 + r() * 0.4), base[2] + Math.sin(a) * len * 0.36]], 0.038, wood).mesh);
  }
  return group;
}

/** đĩa trắng đen đo độ trong, treo trên cây thước */
export function secchi(x, y, z, fade) {
  const group = new THREE.Group(), c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#141a14' : '#f4f6ea'; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 64, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2); g.fill(); }
  const face = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }), rimM = new THREE.MeshBasicMaterial({ color: 0x6d7268 });
  const disk = add(group, new THREE.CylinderGeometry(0.21, 0.21, 0.035, 40), [rimM, face, rimM], x, y, z);
  disk.rotation.x = 0.5;
  const rod = std(0xd9d2b4, 0.6, fade, 'rod', { emissive: 0x2a2618 });
  add(group, new THREE.CylinderGeometry(0.017, 0.017, 1.05, 8), rod, x, y + 0.525, z);
  const mark = std(0xb8271a, 0.6, fade, 'mark');
  for (let i = 1; i < 6; i++) add(group, new THREE.CylinderGeometry(0.023, 0.023, 0.03, 8), mark, x, y + i * 0.17, z);
  return { group, disk: V(x, y, z) };
}

/** lúa trên trảng giữa ruộng: từng bụi lá, có bông ngả vàng */
export function rice(sh, mud, fade) {
  const group = new THREE.Group(), r = rng(41), E = sh.E, areas = [];
  for (let z = -0.12; z > sh.far + 2; z -= 0.34) for (let x = -E * 0.46; x <= E * 0.46; x += 0.27) {
    const cx = x + (r() - 0.5) * 0.08;
    areas.push([cx - 0.05, cx + 0.05, z - 0.05, z + 0.02, sh.hard(cx, z) + sh.mud(cx, z, mud) - 0.02]);
  }
  const g = grass(areas, areas.length * 11, fade, [13, 30], 23);
  g.material.color.setHex(0x86a02c); g.material.emissive.setHex(0x1c2404);
  const d = new THREE.Object3D(), m = new THREE.Matrix4();
  for (let i = 0; i < g.count; i++) {
    g.getMatrixAt(i, m); m.decompose(d.position, d.quaternion, d.scale);
    d.scale.set(1.15, 0.32 + r() * 0.26, 1.15); d.updateMatrix(); g.setMatrixAt(i, d.matrix);
  }
  const ear = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 8, 6).scale(1, 3, 1), std(0xd8bc52, 0.6, fade, 'ear', { emissive: 0x2a2004 }), areas.length * 3);
  for (let i = 0; i < areas.length * 3; i++) {
    const [x0, , z0, , y] = areas[i % areas.length];
    d.position.set(x0 + r() * 0.16 - 0.03, y + 0.38 + r() * 0.12, z0 + r() * 0.1);
    d.rotation.set(r() - 0.5, 0, r() - 0.5); d.scale.setScalar(1); d.updateMatrix(); ear.setMatrixAt(i, d.matrix);
  }
  group.add(g, ear);
  return group;
}

/** lưới rào quanh bờ: cọc tre và mắt lưới */
export function net(sh, fade) {
  const group = new THREE.Group(), E = sh.E, H = 0.46;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.strokeStyle = 'rgba(238,244,232,.95)'; g.lineWidth = 5; g.strokeRect(0, 0, 64, 64);
  const panel = (len) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len / 0.09, H / 0.09);
    return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  };
  const pole = std(0x7b5a2a, 0.8, fade, 'pole', { emissive: 0x160e04 });
  const run = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0);
    add(group, new THREE.PlaneGeometry(len, H), panel(len), (x0 + x1) / 2, BANK + H / 2, (z0 + z1) / 2).rotation.y = a;
    for (let k = 0; k <= len; k += 0.6) add(group, new THREE.CylinderGeometry(0.022, 0.028, H + 0.1, 8), pole, x0 + ((x1 - x0) * k) / len, BANK + H / 2, z0 + ((z1 - z0) * k) / len);
  };
  for (const s of [-1, 1]) run(s * E * 1.1, -0.05, s * E * 1.1, sh.far - 0.3);
  run(-E * 1.1, sh.far - 0.3, E * 1.1, sh.far - 0.3);
  return group;
}
