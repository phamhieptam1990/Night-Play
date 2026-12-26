/* Mục lục bài 3: kho mười hai ngăn trong xưởng; xem rồi thì cửa ngăn sáng vàng, đèn xanh bật. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { light } from "./world.js";

const W = 1.5, H = 1.42, TOP = 5.85;

export function tocScene(ctx) {
  light(ctx);
  const b = ctx.b;
  b.box(0, 3.3, -1.0, 40, 40, 0.3, "#1f5660", { r: 0 });
  for (const y of [-0.55, 7.15]) b.cyl(0, y, -0.55, 0.16, 0.16, 30, "#ff9f43", { rz: Math.PI / 2 });
  for (let i = -5; i <= 5; i++) b.box(i * 3.4 + 1.7, 3.3, -0.8, 0.3, 9, 0.2, "#2d6a74", { r: 0.05 });
  b.box(0, 3.3, -0.6, 4.95, 6.6, 0.4, "#8fb3b8", { r: 0.14 });
  const cells = [], doors = [], lamps = [];
  const dark = new THREE.Color("#12414a"), warm = new THREE.Color("#ffe9a8");
  for (let i = 0; i < 12; i++) {
    const x = ((i % 3) - 1) * (W + 0.08), y = TOP - Math.floor(i / 3) * (H + 0.16);
    b.box(x, y, -0.4, W + 0.02, H + 0.08, 0.1, "#31535c", { r: 0.05 });
    const door = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, H - 0.08), new THREE.MeshBasicMaterial({ color: dark.clone() }));
    door.position.set(x, y, -0.32);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0x4d6a70 }));
    lamp.position.set(x + W / 2 - 0.16, y + H / 2 - 0.16, -0.2);
    ctx.group.add(door, lamp);
    doors.push(door);
    lamps.push(lamp);
    cells.push({ at: [x, y, -0.3], w: W, h: H });
  }
  let lit = new Set();
  ctx.tick((dt) => {
    const k = ctx.reduce ? 1 : Math.min(1, dt * 7);
    doors.forEach((m, i) => m.material.color.lerp(lit.has(i) ? warm : dark, k));
    lamps.forEach((m, i) => m.material.color.set(lit.has(i) ? 0x22c99a : 0x4d6a70));
  });
  return { box: [-2.5, -0.1, -0.4, 2.5, 6.65, -0.3], view: { yaw: 0, pitch: 0.04 }, cells, light(l) { lit = new Set(l); } };
}
