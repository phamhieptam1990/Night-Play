/* Mục lục bài 20: khu vườn nhìn từ trên, mười ba luống, mỗi luống một ý; xem rồi thì luống xanh lên và nở hoa. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { daylight } from "./world.js";

const ROWS = [2, 3, 3, 3, 2], H = 1.22, STEP = 1.5, TOP = 6.95;
const PETAL = [0xff5d8f, 0xff9d1c, 0x8a5cf6, 0xffffff];

export function tocScene(ctx) {
  daylight(ctx);
  const b = ctx.b;
  b.box(0, 3.95, -0.9, 40, 40, 0.4, "#86cf63", { r: 0 });
  b.box(0, 3.95, -0.6, 5.0, 8.0, 0.2, "#dcbd8a", { r: 0.09 });
  for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) b.box(s * 2.6, i, -0.4, 0.14, 0.72, 0.14, "#fff3dc", { r: 0.04 });
  let seed = 41;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) {
    const x = (i % 2 ? 1 : -1) * (3.1 + rnd() * 9), y = rnd() * 9 - 0.5;
    b.ball(x, y, -0.6, 0.25 + rnd() * 0.45, ["#4fae57", "#3f9e55", "#63bd5c"][i % 3], { seg: 9, seg2: 7 });
  }
  const cells = [], beds = [], blooms = [];
  const petal = new THREE.SphereGeometry(0.075, 8, 6);
  ROWS.forEach((n, r) => {
    const y = TOP - r * STEP, w = n === 2 ? 2.2 : 1.43, gap = w + 0.14;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * gap;
      b.box(x, y, -0.42, w + 0.08, H + 0.08, 0.14, "#8a5238", { r: 0.06 });
      const bed = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, H - 0.08), new THREE.MeshBasicMaterial({ color: 0x7a4a31 }));
      bed.position.set(x, y, -0.33);
      ctx.group.add(bed);
      beds.push(bed);
      const g = new THREE.Group();
      g.position.set(x, y, -0.22);
      const k = beds.length - 1;
      /* hoa chỉ nở ở hai góc trên và dưới mép, không chui xuống chữ */
      for (const [fx, fy] of [[-1, 1], [1, 1]]) {
        const f = new THREE.Group();
        f.position.set(fx * (w / 2 - 0.1), fy * (H / 2 - 0.08), 0);
        f.userData.size = 0.85;
        for (let p = 0; p < 5; p++) {
          const m = new THREE.Mesh(petal, new THREE.MeshBasicMaterial({ color: PETAL[(k + (fx > 0 ? 1 : 0)) % 4] }));
          m.position.set(Math.cos(p * 1.256) * 0.085, Math.sin(p * 1.256) * 0.085, 0);
          f.add(m);
        }
        const eye = new THREE.Mesh(petal, new THREE.MeshBasicMaterial({ color: 0xffd23f }));
        eye.position.z = 0.05;
        f.add(eye);
        g.add(f);
      }
      g.children.forEach((f) => f.scale.setScalar(0.001));
      ctx.group.add(g);
      blooms.push(g);
      cells.push({ at: [x, y, -0.3], w, h: H });
    }
  });
  let lit = new Set();
  const soil = new THREE.Color("#7a4a31"), green = new THREE.Color("#e9f7c9");
  ctx.tick((dt) => {
    const k = ctx.reduce ? 1 : Math.min(1, dt * 7);
    beds.forEach((m, i) => m.material.color.lerp(lit.has(i) ? green : soil, k));
    blooms.forEach((g, i) => g.children.forEach((f) => f.scale.setScalar(f.scale.x + ((lit.has(i) ? f.userData.size : 0.001) - f.scale.x) * k)));
  });
  return { box: [-2.5, -0.3, -0.4, 2.5, 7.6, -0.3], view: { yaw: 0, pitch: 0.04 }, cells, light(l) { lit = new Set(l); } };
}
