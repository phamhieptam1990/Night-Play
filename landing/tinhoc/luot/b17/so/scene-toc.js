/* Mục lục bài 17: kệ kho giỏ, mười ngăn, mỗi ngăn một đèn; xem rồi thì ngăn sáng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";

const ROWS = [2, 3, 3, 2], H = 1.3, STEP = 1.6, TOP = 5.8;

export function tocScene(ctx) {
  ctx.mat.uniforms.uAmb.value.setRGB(0.74, 0.76, 0.78);
  ctx.mat.uniforms.uSun.value.setRGB(0.46, 0.43, 0.32);
  const b = ctx.b;
  b.box(0, 3.4, -1, 40, 40, 0.3, "#bfe3f7", { r: 0 });
  b.box(0, 3.4, -0.66, 5.1, 6.7, 0.2, "#8a5a3c", { r: 0.09 });
  for (const x of [-2.2, 2.2]) b.box(x, -1.4, -0.66, 0.22, 3, 0.18, "#6b442c", { r: 0.04 });
  for (let i = 0; i < 26; i++) {
    const x = (i % 2 ? 1 : -1) * (3.2 + ((i * 7) % 9)), y = ((i * 5) % 11) - 1;
    for (const [dx, r] of [[0, 0.45], [-0.45, 0.3], [0.45, 0.3]]) if (i % 3 === 0) b.ball(x + dx, y, -0.75, r, "#ffffff", { ky: 0.6, glow: 0.8, seg: 10, seg2: 6 });
  }
  const cells = [], lamps = [], plates = [];
  const bulb = new THREE.SphereGeometry(0.11, 14, 10);
  ROWS.forEach((n, r) => {
    const y = TOP - r * STEP, w = n === 2 ? 2.2 : 1.43, gap = w + 0.14;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * gap;
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, H - 0.06), new THREE.MeshBasicMaterial({ color: 0x4a2c1c }));
      plate.position.set(x, y, -0.53);
      ctx.group.add(plate);
      plates.push(plate);
      const m = new THREE.Mesh(bulb, new THREE.MeshBasicMaterial({ color: 0x6d8088 }));
      m.position.set(x + w / 2 - 0.19, y + H / 2 - 0.19, -0.45);
      ctx.group.add(m);
      lamps.push(m);
      cells.push({ at: [x, y, -0.5], w, h: H });
    }
  });
  let lit = new Set();
  const off = new THREE.Color("#4a2c1c"), on = new THREE.Color("#fff0c8"), dim = new THREE.Color("#6d8088"), green = new THREE.Color("#2fd36c");
  ctx.tick((dt) => {
    const k = ctx.reduce ? 1 : Math.min(1, dt * 7);
    plates.forEach((m, i) => m.material.color.lerp(lit.has(i) ? on : off, k));
    lamps.forEach((m, i) => { m.material.color.lerp(lit.has(i) ? green : dim, k); m.scale.setScalar(m.scale.x + ((lit.has(i) ? 1.35 : 1) - m.scale.x) * k); });
  });
  return { box: [-2.5, 0, -0.6, 2.5, 6.6, -0.45], view: { yaw: 0, pitch: 0.04 }, cells, light(l) { lit = new Set(l); } };
}
