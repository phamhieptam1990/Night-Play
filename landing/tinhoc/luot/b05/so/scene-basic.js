/* Cảnh "Đúng, Sai" (một cầu dao rất to, số 1/0 rất to) và "NOT" (trăng, mặt trời và đèn hiên). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { glow } from "../../core/fx.js";
import { P, TAG, room, bigKnife, bigLamp, source, circuit, xray, pets } from "./room.js";

export function truthScene(ctx) {
  room(ctx, { wall: "#8ea6d8", floor: "#c99a7a", trim: "#46568c", spots: [[0, -1.9, 2.6, 0.7]], seed: 1 });
  source(ctx, -2.1, 2.3);
  const wire = ctx.wire([[P(-2.0, 2.3), P(-1.05, 2.3)], [P(1.05, 2.3), P(2.05, 2.3), P(2.05, 5.1), P(0, 5.1, -1.7)]], { count: 40 });
  const sw = bigKnife(ctx, 0, 2.3, { span: 0.9, k: 1.9 });
  const lamp = bigLamp(ctx, 0, 4.0, -1.7, { shade: "#e8735a", k: 2 });
  const big = { size: 1.25, color: "#ffd36b", halo: "rgba(20,10,60,1)" };
  const one = ctx.label("1 · True", 0, 0.8, -1.3, big);
  const zero = ctx.label("0 · False", 0, 0.8, -1.3, { ...big, color: "#dfe6ff" });
  const run = circuit(ctx, lamp, pets(ctx, { bit: [-1.7, 0, -0.6], cat: [1.6, 0, -0.7], k: 0.75 }));
  const inside = xray(ctx, [wire]);
  let on = 0;
  function set(v, instant) {
    on = v;
    sw.set(v, instant);
    one.visible = !!v;
    zero.visible = !v;
    run(wire.flow([v]), instant);
  }
  return {
    box: [-2.15, 0.2, -2.4, 2.15, 5.1, -1.0],
    view: { yaw: 0.08, pitch: 0.2 },
    spots: [{ key: "k", v: 0, at: [0, 2.3, -2.1], size: 2.4, hint: true, label: "Cầu dao. Chạm để gạt" }],
    set: (v) => set(v, true),
    tap() {
      on ^= 1;
      ctx.sound.clack(on);
      ctx.later(90, () => ctx.sound.bit(on));
      set(on, false);
      return on ? "Đóng: có điện. True, ghi là 1." : "Mở: không có điện. False, ghi là 0.";
    },
    why: inside,
  };
}

export function notScene(ctx) {
  room(ctx, { wall: "#7d86b8", floor: "#a88468", trim: "#4a4478", seed: 6 });
  const b = ctx.b, CX = -0.65, CY = 3.6, W = 2.5, H = 2.3;
  const skyMat = new THREE.MeshBasicMaterial({ color: 0x141b45 });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(W, H), skyMat);
  sky.position.set(CX, CY, -2.5);
  ctx.group.add(sky);
  for (const [dx, dy, w, h] of [[0, H / 2, W + 0.24, 0.16], [0, -H / 2, W + 0.4, 0.2], [-W / 2, 0, 0.16, H], [W / 2, 0, 0.16, H]])
    b.box(CX + dx, CY + dy, -2.42, w, h, 0.14, "#efeaff", { glow: 0.2 });
  const disc = (r, color) => new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color }));
  const sun = new THREE.Group(), moon = new THREE.Group();
  /* quầng sáng đặt hẳn phía trước đĩa: tấm quầng nghiêng theo máy quay, đặt cùng chỗ sẽ bị cắt nửa */
  const halo = (color, size, opacity) => { const s = glow(color, size, opacity); s.position.z = 0.35; return s; };
  sun.add(halo(0xffd36b, 2.2, 0.55), disc(0.46, 0xffc02e));
  const bite = disc(0.4, 0x141b45);
  bite.position.set(0.2, 0.12, 0.02);
  moon.add(halo(0x9fb8ff, 1.7, 0.3), disc(0.46, 0xfff1c9), bite);
  ctx.group.add(sun, moon);
  /* đèn hiên trên cửa + mắt cảm biến */
  b.box(1.5, 1.15, -2.45, 1.05, 2.3, 0.12, "#8a5a6a", { r: 0.06 });
  b.ball(1.15, 1.15, -2.36, 0.08, "#ffd36b", { glow: 0.6 });
  b.box(0.35, 1.75, -2.38, 0.55, 0.5, 0.2, "#353d78", { r: 0.12, glow: 0.3 });
  const eye = disc(0.15, 0x9ff3ff);
  eye.position.set(0.35, 1.75, -2.26);
  ctx.group.add(eye);
  const wire = ctx.wire([[P(0.35, 2.0), P(0.35, 2.2), P(0.85, 2.2), P(0.85, 3.9), P(1.5, 3.9)]], { count: 16 });
  const lamp = bigLamp(ctx, 1.5, 3.0, -1.85, { shade: "#4f7fd0", k: 1.5, top: 0.75 });
  ctx.label("p", -1.65, 4.5, -2.3, TAG);
  const run = circuit(ctx, lamp, pets(ctx, { bit: [-1.75, 0, -0.7], cat: [0.15, 0, -1.0], k: 0.8 }));
  const inside = xray(ctx, [wire]);
  let day = 0, k = 0;
  const night = new THREE.Color("#141b45"), noon = new THREE.Color("#6ec2ff");
  ctx.tick((dt) => {
    k += (day - k) * (ctx.reduce ? 1 : Math.min(1, dt * 5));
    skyMat.color.copy(night).lerp(noon, k);
    bite.material.color.copy(skyMat.color);
    sun.position.set(CX, CY - 0.6 + 0.75 * k, -2.44);
    moon.position.set(CX, CY - 0.6 + 0.75 * (1 - k), -2.44);
    sun.scale.setScalar(Math.max(0.001, k));
    moon.scale.setScalar(Math.max(0.001, 1 - k));
    eye.material.color.setHex(day ? 0xffd36b : 0x5f6fb8);
  });
  return {
    box: [-2.05, 0.1, -2.5, 2.3, 4.85, -1.3],
    view: { yaw: -0.08, pitch: 0.16 },
    spots: [{ key: "p", v: 0, at: [CX, CY, -2.3], size: 2.2, hint: true, label: "Bầu trời. Chạm đổi trăng và mặt trời" }],
    set(v, { instant } = {}) {
      day = v[0];
      if (instant) k = day;
      else ctx.sound.sun(day);
      wire.flow([], !day);
      run(!day, instant);
    },
    why: inside,
  };
}
