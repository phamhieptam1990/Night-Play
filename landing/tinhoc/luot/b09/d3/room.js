/* Phòng ngủ ban đêm nhìn chéo: cửa sổ phố đêm, bàn học, đèn bàn, giường, cốc. Cùng vỏ phòng và chất liệu với b05. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { shell } from "../../b05/house.js";
import { plant } from "../../b05/props.js";
import { glow } from "../../core/fx.js";
import { part, texture, plate, rr, write } from "./kit.js";

function night(g, w, h) {
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#131c55"); sky.addColorStop(0.7, "#3b3390"); sky.addColorStop(1, "#7a4f9e");
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  let s = 5;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) rr(g, rnd() * w, rnd() * h * 0.6, 3, 3, 2, "rgba(255,255,255,.8)");
  g.shadowColor = "#fff2bd"; g.shadowBlur = 40;
  g.fillStyle = "#fff3c4";
  g.beginPath(); g.arc(w * 0.76, h * 0.22, 34, 0, Math.PI * 2); g.fill();
  g.shadowBlur = 0;
  for (let i = 0, x = 0; x < w; i++) {
    const bw = 46 + rnd() * 50, bh = h * (0.2 + rnd() * 0.36);
    rr(g, x, h - bh, bw - 4, bh, 6, i % 2 ? "#1a1a4a" : "#232260");
    for (let y = h - bh + 14; y < h - 12; y += 26)
      for (let k = x + 10; k < x + bw - 16; k += 20) if (rnd() > 0.55) rr(g, k, y, 9, 12, 2, rnd() > 0.3 ? "#ffd27a" : "#9fe8ff");
    x += bw;
  }
}

/* wide = bản cho sổ tay: bỏ vỏ phòng cắt góc và đồ treo tường trái, người gọi tự dựng tường rộng */
export function buildRoom(scene, mat, { wide = false } = {}) {
  const stat = part(scene, mat, (b) => {
    if (!wide) shell(b, { wall: "#7b72b4", floor: "#8d6660", trim: "#54497f", stripes: 0.52,
      spots: [[-0.55, -0.35, 0.9, 0.8], [1.5, -2.05, 1.6, 0.7], [-2.45, 0.9, 0.9, 1.5]] });
    /* khung cửa sổ + rèm */
    const trim = "#e9e1ff";
    for (const [x, y, w, h] of [[-1.25, 3.02, 2.02, 0.12], [-1.25, 1.36, 2.16, 0.15], [-2.2, 2.19, 0.12, 1.66], [-0.3, 2.19, 0.12, 1.66],
      [-1.25, 2.19, 0.07, 1.6]]) b.box(x, y, -2.47, w, h, 0.14, trim);
    b.box(-1.25, 3.2, -2.38, 2.6, 0.07, 0.07, "#d9a86a");
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++)
      b.cyl(-1.25 + sx * (1.04 + k * 0.11), 2.28, -2.4 + (k % 2) * 0.05, 0.07, 0.1, 1.84, "#d86f92", { seg: 8, glow: 0.12 });
    /* thảm */
    b.cyl(0.55, 0.02, 0.45, 1.85, 1.85, 0.04, "#45397f", { seg: 40 });
    b.cyl(0.55, 0.05, 0.45, 1.5, 1.5, 0.03, "#5c4d9e", { seg: 40 });
    /* bàn học */
    b.box(1.65, 1.02, -2.02, 2.5, 0.11, 0.92, "#c9905f", { r: 0.05 });
    b.box(2.55, 0.5, -2.02, 0.62, 0.96, 0.84, "#a9714c", { r: 0.06 });
    for (const y of [0.3, 0.72]) b.box(2.55, y, -1.58, 0.3, 0.06, 0.05, "#ffe0a8", { glow: 0.3 });
    b.box(0.55, 0.5, -2.02, 0.1, 0.98, 0.8, "#8d5c40");
    /* máy tính, sách, cốc */
    b.box(1.55, 1.1, -2.05, 0.8, 0.05, 0.52, "#c3c9e6");
    b.box(1.55, 1.4, -2.34, 0.82, 0.54, 0.05, "#c3c9e6", { rx: -0.14 });
    b.box(1.55, 1.4, -2.305, 0.72, 0.45, 0.02, "#6fd3ff", { rx: -0.14, glow: 0.75 });
    [["#e0607a", 0.56], ["#4fae9e", 0.5], ["#ffcb6b", 0.44]].forEach(([c, w], i) => b.box(0.82, 1.12 + i * 0.09, -2.15, w, 0.085, 0.36, c, { ry: i * 0.12 }));
    b.cyl(2.15, 1.21, -1.82, 0.12, 0.1, 0.27, "#ff8fab", { glow: 0.2 });
    b.torus(2.29, 1.21, -1.82, 0.08, 0.025, "#ff8fab", { glow: 0.2 });
    /* đèn bàn */
    b.cyl(2.62, 1.11, -2.2, 0.17, 0.2, 0.07, "#43508c");
    b.cyl(2.66, 1.46, -2.2, 0.025, 0.025, 0.72, "#43508c", { rz: -0.12, seg: 8 });
    b.cyl(2.52, 1.85, -2.14, 0.025, 0.025, 0.44, "#43508c", { rz: 1.2, seg: 8 });
    b.cone(2.28, 1.85, -2.06, 0.25, 0.3, "#ffb45e", { rz: -0.45, glow: 0.45, seg: 16 });
    /* giường bên tường trái */
    b.box(-2.43, 0.22, 0.85, 1.26, 0.36, 2.5, "#7a5c78", { r: 0.08 });
    b.box(-2.43, 0.47, 0.85, 1.2, 0.2, 2.42, "#f1eaff", { r: 0.09 });
    b.box(-2.4, 0.55, 1.22, 1.28, 0.17, 1.72, "#4f7fd0", { r: 0.08 });
    b.box(-2.4, 0.56, 0.42, 1.3, 0.2, 0.2, "#8fb4ee", { r: 0.09 });
    b.box(-2.43, 0.66, -0.06, 0.86, 0.22, 0.46, "#ffd9a0", { r: 0.11 });
    b.box(-2.43, 0.62, -0.42, 1.32, 1.0, 0.13, "#6a4f74", { r: 0.06 });
    /* kệ + tranh trên tường trái */
    if (!wide) b.box(-2.92, 2.15, 0.55, 0.3, 0.07, 1.4, "#c9905f");
    if (!wide) [["#e0607a", 0.42], ["#ffcb6b", 0.34], ["#4fae9e", 0.46], ["#8fb4ee", 0.38]].forEach(([c, h], i) =>
      b.box(-2.92, 2.19 + h / 2, 0.05 + i * 0.15, 0.22, h, 0.11, c, { glow: 0.12 }));
    if (!wide) b.ball(-2.92, 2.34, 1.05, 0.15, "#c4a6ff", { glow: 0.5 });
    plant(b, 2.75, -0.95, 0.9);
  });
  const win = plate(scene, 1.86, 1.6, texture(384, 320, night), -1.25, 2.19, -2.52);
  const poster = plate(scene, 0.9, 1.1, texture(192, 236, (g, w, h) => {
    rr(g, 0, 0, w, h, 16, "#ffd9a0"); rr(g, 10, 10, w - 20, h - 20, 10, "#322a72");
    g.fillStyle = "#ff8fab"; g.beginPath(); g.arc(w / 2, h * 0.42, 46, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#8fe9ff"; g.lineWidth = 8; g.beginPath(); g.ellipse(w / 2, h * 0.42, 70, 22, -0.35, 0, Math.PI * 2); g.stroke();
    write(g, "MƠ LỚN", w / 2, h * 0.8, 34, "#fff");
  }), -3.02, 1.72, -1.55);
  poster.rotation.y = Math.PI / 2;
  poster.visible = !wide;
  const lamp = glow(0xffc070, 2.4, 0.5);
  lamp.position.set(2.2, 1.7, -1.95);
  const steam = glow(0xe8e4ff, 0.34, 0.35);
  steam.position.set(2.15, 1.5, -1.8);
  scene.add(lamp, steam);
  return {
    meshes: [stat, win],
    tick(t) {
      steam.position.y = 1.48 + ((t * 0.22) % 0.4);
      steam.material.opacity = 0.4 * (1 - ((t * 0.22) % 0.4) / 0.4);
    },
  };
}

/* đèn thật trong shader: 0 đèn bàn, 1 ánh sáng sự kiện (đổi màu theo hậu quả), 2 ánh bù trước mặt */
export function lightRoom(lamps) {
  lamps.place(0, 2.05, 1.9, -1.55, "#ff9d4a", 1.55);
  lamps.place(1, 1.0, 2.0, 1.1, "#6f7dff", 0.5);
  lamps.place(2, -1.0, 2.5, 1.9, "#b9a2ff", 0.3);
  for (let i = 0; i < 3; i++) lamps.set(i, 1);
  const c = new THREE.Color();
  const colors = { idle: ["#6f7dff", 0.5], bad: ["#9dff4a", 1.15], good: ["#35e8c0", 1.15], more: ["#ffbf55", 0.95] };
  return (state) => {
    const [hex, max] = colors[state] || colors.idle;
    c.set(hex);
    lamps.m.uniforms.uCol.value[1].set(c.r, c.g, c.b);
    lamps.max[1] = max;
  };
}
