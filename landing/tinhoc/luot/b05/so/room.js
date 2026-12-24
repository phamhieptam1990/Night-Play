/* Đồ dùng chung cho các cảnh trong sổ bài 5: phòng rộng tràn ngang (kéo sang dưới chữ ở màn rộng), đèn to, cầu dao to,
   mạch kêu đúng lúc. Vật chính luôn nằm trong khoảng x -2.2..2.2, y 0..5.4 để một bố cục vừa mọi cỡ màn. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { makeBit, makeCat } from "../actors.js";
import { knife, pendant, plant } from "../props.js";
import { decor } from "./decor.js";

export const Z = -2.4;
export const P = (x, y, z = Z) => [x, y, z];
export const TAG = { size: 0.6, color: "#fff", halo: "rgba(20,10,60,1)" };
const clamp = (v) => Math.max(0, Math.min(1, v));

/* sàn + tường sau rất rộng; spots = chân đồ đạc đổ bóng [x,z,rx,rz] */
export function room(ctx, { wall, floor, trim, spots = [], seed = 1 }) {
  const b = ctx.b;
  b.grid(48, 17, 160, 10, wall, (u, v) => [u, v + 8.5, -2.55, 0, 0, 1],
    (u, v) => (0.6 + 0.4 * clamp((v + 8.5) / 0.8)) * (1 + 0.06 * (Math.floor((u + 30) / 0.6) % 2)));
  b.grid(48, 18, 100, 30, floor, (u, v) => [u, 0, v + 6.45, 0, 1, 0], (u, v) => {
    const z = v + 6.45;
    let k = Math.min(1, 0.6 + 0.4 * clamp((z + 2.55) / 0.9));
    for (const [x, sz, rx, rz] of spots) k *= 0.45 + 0.55 * clamp(Math.hypot((u - x) / rx, (z - sz) / rz) - 0.55);
    return k * (1 + 0.07 * (Math.floor((u + 30) / 0.62) % 2));
  });
  b.box(0, 0.09, -2.5, 48, 0.18, 0.09, trim);
  decor(ctx, trim, seed);
}
function sub(ctx, x, y, z, k) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(k);
  ctx.group.add(g);
  return { ...ctx, group: g, lamps: { place() {}, set() {} } };
}
export function bigKnife(ctx, x, y, o = {}) {
  return knife(sub(ctx, x, y, o.z ?? Z, o.k || 1.2), 0, 0, 0, o);
}
export function bigLamp(ctx, x, y, z, { shade = "#e8735a", color = "#ffc477", k = 1.8, top } = {}) {
  const lamp = pendant(sub(ctx, x, y, z, k), 0, 0, 0, 0, { shade, color, top: top ?? 14 / k });
  ctx.lamps.place(0, x, y - 0.4, z + 0.5, color, 1.9);
  return { set(v) { lamp.set(v); ctx.lamps.set(0, v); } };
}
export function source(ctx, x, y) {
  const b = ctx.b;
  b.box(x, y, -2.42, 0.46, 0.66, 0.2, "#5fd3a8", { glow: 0.3 });
  b.box(x + 0.02, y + 0.05, -2.31, 0.09, 0.3, 0.04, "#fff7b0", { rz: -0.5, glow: 1 });
  b.box(x - 0.02, y - 0.1, -2.31, 0.09, 0.25, 0.04, "#fff7b0", { rz: -0.5, glow: 1 });
}

/* hai bạn đứng dưới sàn, hai mép, không bao giờ đứng trước công tắc */
export function pets(ctx, { bit = [-1.65, 0, -0.7], cat = [1.55, 0, -0.9], k = 0.82 } = {}) {
  const b = makeBit(ctx, ...bit, k), c = makeCat(ctx, ...cat, k);
  return () => {
    b.cheer();
    ctx.sound.meow();
    c.go(...cat, { dur: 0.5, arc: 0.7 });
  };
}
export const pot = (ctx, x, z, k) => plant(ctx.b, x, z, k);

/* "Cắt lớp": phòng tối đi, ống dây trong suốt, hạt điện to lên — thấy điện chạy hay kẹt ở đâu */
export function xray(ctx, wires) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0.16, depthWrite: false });
  const pipes = new THREE.Group(), up = new THREE.Vector3(0, 1, 0);
  wires.forEach((w) => {
    for (let i = 1; i < w.pts.length; i++) {
      const a = w.pts[i - 1], d = w.pts[i].clone().sub(a), L = d.length();
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, L, 10, 1, true), mat);
      m.position.copy(a).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(up, d.normalize());
      pipes.add(m);
    }
  });
  pipes.visible = false;
  ctx.group.add(pipes);
  let on = false;
  ctx.tick((dt) => {
    const u = ctx.mat.uniforms.uDim;
    u.value += ((on ? 0.34 : 1) - u.value) * Math.min(1, dt * 6);
  });
  return (v) => {
    on = v;
    pipes.visible = v;
    wires.forEach((w) => (w.points.material.size = v ? 0.55 : 0.3));
  };
}

/* mạch một đèn: đóng thì "cạch" → điện chạy rì rì → "tinh" đúng lúc đèn sáng; hở thì tắt lịm */
export function circuit(ctx, lamp, onLit) {
  let lit = false, job = 0;
  return (now, instant) => {
    const me = ++job;
    if (instant) { lit = now; lamp.set(now); return; }
    if (now && !lit) {
      lit = true;
      ctx.sound.current(0.55);
      ctx.later(420, () => { if (me === job) { lamp.set(1); ctx.sound.ding(); onLit?.(); } });
    } else if (now) lamp.set(1);
    else {
      if (lit) ctx.later(60, () => ctx.sound.fade());
      lit = false;
      lamp.set(0);
    }
  };
}
