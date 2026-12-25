// Xe tải nhỏ chở thùng xốp. Mũi xe hướng -x.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { patch } from './shared.js';

export function makeTruck(fade) {
  const truck = new THREE.Group(), body = new THREE.Group(), wheels = [];
  const std = (color, rough, metal, key) => patch(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }), fade, { key, rim: 0.25, caustic: 0 });
  const paint = std(0x1d5578, 0.32, 0.35, 'paint'), dark = std(0x141816, 0.7, 0.2, 'dark'), glass = std(0x0e1c22, 0.08, 0.7, 'glass');
  const tire = std(0x0d0d0c, 0.92, 0, 'tire'), steel = std(0xaab0ac, 0.35, 0.8, 'steel'), foam = std(0xe4e2d8, 0.85, 0, 'foam'), lamp = std(0xfff0c0, 0.2, 0.1, 'lamp');
  const add = (geo, mat, x, y, z, parent = body) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const shape = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
  const slab = (pts, depth, bevel) => new THREE.ExtrudeGeometry(shape(pts), { depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3 }).translate(0, 0, -depth / 2 + bevel);
  const box = (w, h, d, b = 0.02) => slab([[-w / 2 + b, -h / 2 + b], [w / 2 - b, -h / 2 + b], [w / 2 - b, h / 2 - b], [-w / 2 + b, h / 2 - b]], d, b);
  // ca bin: mũi ngắn, kính chắn gió nghiêng
  add(slab([[-1.72, 0.42], [-0.62, 0.42], [-0.62, 1.66], [-1.42, 1.66], [-1.66, 1.12], [-1.74, 0.98]], 1.32, 0.07), paint, 0, 0, 0);
  for (const z of [0.667, -0.667]) {
    add(slab([[-1.53, 1.12], [-1.36, 1.54], [-1.02, 1.54], [-1.02, 1.12]], 0.02, 0.004), glass, 0, 0, z);
    add(slab([[-0.95, 1.12], [-0.95, 1.54], [-0.72, 1.54], [-0.72, 1.12]], 0.02, 0.004), glass, 0, 0, z);
    add(box(0.16, 0.035, 0.03, 0.008), steel, -0.88, 0.98, z);
    add(box(0.05, 0.26, 0.11, 0.015), dark, -1.62, 1.22, z * 1.2);
  }
  const wind = add(new THREE.PlaneGeometry(1.14, 0.52), glass, -1.585, 1.36, 0);
  wind.rotation.set(0, -Math.PI / 2, 0); wind.rotateX(-0.415);
  add(box(0.09, 0.2, 1.36), dark, -1.73, 0.5, 0);
  add(box(0.03, 0.2, 0.7, 0.008), dark, -1.755, 0.76, 0);
  for (const z of [0.46, -0.46]) add(new THREE.SphereGeometry(0.075, 16, 10), lamp, -1.73, 0.76, z).scale.set(0.45, 1, 1.3);
  // khung gầm, sàn thùng, thành thùng
  add(box(3.1, 0.14, 0.7), dark, 0.05, 0.4, 0);
  add(box(2.2, 0.09, 1.42), paint, 0.56, 0.6, 0);
  for (const z of [0.7, -0.7]) {
    for (const y of [0.74, 0.9]) add(box(2.2, 0.1, 0.045, 0.012), paint, 0.56, y, z);
    for (const x of [-0.5, 0.56, 1.62]) add(box(0.07, 0.38, 0.065, 0.015), dark, x, 0.8, z);
  }
  add(box(0.05, 0.3, 1.42), paint, 1.66, 0.8, 0);
  add(box(0.06, 0.66, 1.42), dark, -0.53, 0.97, 0);
  // thùng xốp xếp hai lớp, nắp dán băng keo
  const tape = std(0x8a6a34, 0.5, 0, 'tape');
  for (const [x, y, z] of [[-0.14, 0.84, 0.34], [0.55, 0.84, 0.34], [1.24, 0.84, 0.34], [-0.14, 0.84, -0.34], [0.55, 0.84, -0.34], [1.24, 0.84, -0.34], [0.14, 1.25, 0.3], [0.86, 1.25, 0.28], [0.5, 1.25, -0.34]]) {
    add(box(0.64, 0.33, 0.6, 0.035), foam, x, y, z);
    add(box(0.67, 0.07, 0.63, 0.02), foam, x, y + 0.2, z);
    add(box(0.09, 0.012, 0.635, 0.004), tape, x, y + 0.24, z);
  }
  // bánh xe
  for (const x of [-1.2, 1.08]) for (const z of [0.66, -0.66]) {
    const w = new THREE.Group();
    add(new THREE.TorusGeometry(0.25, 0.11, 14, 28), tire, 0, 0, 0, w);
    add(new THREE.CylinderGeometry(0.19, 0.19, 0.15, 24).rotateX(Math.PI / 2), steel, 0, 0, 0, w);
    add(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 12).rotateX(Math.PI / 2), dark, 0, 0, 0, w);
    for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.027, 0.027, 0.17, 8).rotateX(Math.PI / 2), dark, Math.cos(i * 1.257) * 0.13, Math.sin(i * 1.257) * 0.13, 0, w);
    w.position.set(x, 0.36, z);
    truck.add(w); wheels.push(w);
    add(new THREE.TorusGeometry(0.42, 0.035, 8, 20, Math.PI), dark, x, 0.36, z * 1.02);
  }
  truck.add(body);
  return { group: truck, body, wheels };
}
