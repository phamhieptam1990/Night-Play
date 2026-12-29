/* Đồ dùng chung của phòng khách (b14-b16): hộp có khoá, chìa khoá, phong thư, mèo, nhà và trường tí hon, bảng hình, người lớn trong cảnh. */
import { THREE, shape, group, at, panel, blob } from "./world.js";
import { person } from "./models-more.js";
import { ava, house, school, box as rbox } from "./hinh-an-toan.js";
import { heart } from "./draw2d.js";

const shadow = (g, w, d = w * 0.7) => { const s = blob(w, d, 0.26); s.position.y = 0.015; g.add(s); return g; };
/* bảng hình phẳng quay ra trước; userData.paint(vẽ) */
export function card(w, h, draw, px = 200) {
  const p = panel(w, h, draw, { px });
  const g = group(p);
  g.userData.paint = (d) => p.redraw(d);
  return g;
}
export const icon = (fn, size = 0.6) => card(size, size, (g, W) => fn(g, W / 2, W / 2, W * 0.96));
/* rương 1.1 x 0.75, gốc ở đáy: userData.open(0..1), lock(đóng?) */
export function chest(color, { locked = false, emblem, lidless = false } = {}) {
  const body = shape((b) => {
    b.box(0, 0.29, 0, 1.1, 0.58, 0.74, color, { r: 0.08 });
    b.box(0, 0.575, 0, 0.94, 0.02, 0.58, "#4a2a55", { r: 0.008 });
    for (const x of [-0.44, 0.44]) b.box(x, 0.29, 0.02, 0.1, 0.6, 0.76, "#ffd23f", { r: 0.02 });
  });
  const lid = group(shape((b) => {
    b.box(0, 0.11, 0.37, 1.14, 0.22, 0.78, color, { r: 0.09 });
    for (const x of [-0.44, 0.44]) b.box(x, 0.11, 0.37, 0.1, 0.24, 0.8, "#ffd23f", { r: 0.02 });
  }));
  lid.position.set(0, 0.58, -0.37);
  const g = group(body);
  if (!lidless) g.add(lid);
  if (emblem) { const e = icon(emblem, 0.46); e.position.set(0, 0.3, 0.385); g.add(e); }
  let shackle = null;
  if (locked) {
    const pad = group(shape((b) => b.box(0, 0, 0, 0.3, 0.26, 0.1, "#ffc53d", { r: 0.05, glow: 0.2 })));
    shackle = shape((b) => b.torus(0, 0, 0, 0.1, 0.032, "#8fa5d4", { arc: Math.PI }));
    shackle.position.y = 0.13;
    pad.add(shackle, at(shape((b) => b.ball(0, 0, 0, 0.04, "#4a2a55", { kz: 0.4 })), 0, 0, 0.055));
    pad.position.set(0, 0.55, 0.45);
    g.add(pad);
  }
  g.userData = { open: (k) => (lid.rotation.x = -1.7 * k), lock: (on) => shackle && (shackle.position.y = on ? 0.13 : 0.22), lid };
  return shadow(g, 1.5, 1);
}
/* chìa khoá vàng nằm ngang, gốc ở giữa */
export function keyModel(c = "#ffc53d") {
  return group(shape((b) => {
    b.torus(-0.27, 0, 0, 0.17, 0.065, c, { seg: 28, glow: 0.3 });
    b.box(0.13, 0, 0, 0.56, 0.11, 0.09, c, { r: 0.03, glow: 0.3 });
    b.box(0.36, -0.13, 0, 0.09, 0.2, 0.09, c, { r: 0.02, glow: 0.3 });
    b.box(0.19, -0.1, 0, 0.08, 0.14, 0.09, c, { r: 0.02, glow: 0.3 });
  }));
}
/* phong thư: ảnh đại diện người gửi ở giữa; gốc ở tâm */
export function envelope(kind, w = 0.95) {
  const h = w * 0.66;
  const p = panel(w, h, (g, W, H) => {
    rbox(g, 0, 0, W, H, H * 0.1, "#fff3d6");
    g.strokeStyle = "#e0b25c"; g.lineWidth = W * 0.025; g.lineJoin = "round";
    g.beginPath(); g.moveTo(3, H - 4); g.lineTo(W * 0.4, H * 0.55); g.moveTo(W - 3, H - 4); g.lineTo(W * 0.6, H * 0.55); g.stroke();
    g.beginPath(); g.moveTo(3, 4); g.lineTo(W / 2, H * 0.62); g.lineTo(W - 3, 4); g.stroke();
    ava(g, W / 2, H * 0.5, H * 0.52, kind);
  }, { px: 220 });
  const g = group(shape((b) => b.box(0, 0, -0.035, w + 0.04, h + 0.04, 0.05, "#e0b25c", { r: 0.02 })), p);
  return g;
}
export function cat(c = "#ff9f43") {
  const g = group(shape((b) => {
    b.ball(0, 0.3, 0, 0.3, c, { ky: 1.05 });
    b.ball(0, 0.73, 0.04, 0.29, c);
    for (const s of [-1, 1]) { b.cone(s * 0.19, 1.01, 0.03, 0.11, 0.21, c, { rz: -s * 0.3 }); b.ball(s * 0.11, 0.78, 0.29, 0.045, "#20143a"); b.ball(s * 0.15, 0.07, 0.24, 0.1, "#fff6e6"); }
    b.ball(0, 0.66, 0.28, 0.12, "#fff6e6", { ky: 0.7, kz: 0.6 });
    b.ball(0, 0.69, 0.36, 0.035, "#c4455f");
    b.torus(0.28, 0.3, -0.05, 0.19, 0.055, c, { arc: Math.PI * 1.2, rz: -1.3 });
  }));
  return shadow(g, 0.8);
}
export function miniHouse() {
  const g = group(shape((b) => {
    b.box(0, 0.28, 0, 0.66, 0.56, 0.5, "#4cb2fa", { r: 0.05 });
    b.cone(0, 0.76, 0, 0.56, 0.44, "#ff6f61", { seg: 4, ry: Math.PI / 4, kz: 0.8 });
    b.box(-0.12, 0.17, 0.26, 0.18, 0.32, 0.03, "#7a4a2a", { r: 0.01 });
    b.box(0.17, 0.33, 0.26, 0.17, 0.17, 0.03, "#fff6dc", { r: 0.01, glow: 0.4 });
  }));
  return shadow(g, 0.95);
}
export function miniSchool() {
  const g = group(shape((b) => {
    b.box(0, 0.25, 0, 0.94, 0.5, 0.42, "#ffc53d", { r: 0.04 });
    b.box(0, 0.36, 0.01, 0.38, 0.72, 0.46, "#ffd86b", { r: 0.04 });
    b.cone(0, 0.85, 0, 0.3, 0.28, "#ff6f61", { seg: 4, ry: Math.PI / 4 });
    b.box(0, 0.13, 0.245, 0.17, 0.26, 0.02, "#7a4a2a", { r: 0.008 });
    for (const x of [-0.32, 0.32]) b.box(x, 0.3, 0.22, 0.15, 0.17, 0.02, "#fff", { r: 0.008, glow: 0.4 });
    b.ball(0, 0.52, 0.25, 0.09, "#fff", { kz: 0.3 });
    b.cyl(0, 1.12, 0, 0.018, 0.018, 0.3, "#35436e");
    b.box(0.11, 1.2, 0, 0.2, 0.12, 0.02, "#3ec46d", { r: 0.008 });
  }));
  return shadow(g, 1.1, 0.6);
}
const LOOK = { me: ["#ff7a85", "mom"], bo: ["#4cb2fa", "dad"], ba: ["#a98bff", "grandma"], ong: ["#3ec46d", "grandpa"], co: ["#ff9f43", "teacher"] };
export const NAMES = { me: "Mẹ", bo: "Bố", ba: "Bà", ong: "Ông", co: "Cô giáo" };
/* người lớn trong cảnh: userData.love() hiện trái tim trên đầu; cỡ s (cao khoảng 2 * s) */
export function adult(kind, s = 0.62) {
  const [shirt, hair] = LOOK[kind], body = person(shirt, hair);
  body.scale.setScalar(s);
  const tim = card(0.42 * s * 1.6, 0.42 * s * 1.6, (g, W) => heart(g, W / 2, W * 0.5, W * 0.38), 150);
  tim.position.set(0.42 * s, 2.16 * s, 0.3 * s);
  tim.visible = false;
  const g = group(body, tim);
  g.userData = { body, love: (on = true) => (tim.visible = on) };
  return g;
}
/* bàn/kệ nhỏ có chân: mặt trên ở độ cao y, rộng 2r, chân chạm sàn */
export const stool = (r, y, c = "#f2c48c", d = 0.72) => shape((b) => {
  b.box(0, y - 0.07, 0, r * 2, 0.14, d, c, { r: 0.05 });
  for (const x of [-1, 1]) for (const z of [0.12 - d / 2, d / 2 - 0.12]) b.box(x * (r - 0.13), (y - 0.89) / 2, z, 0.1, y + 0.61, 0.1, "#c88a52", { r: 0.03 });
});
/* bục gỗ rộng cho hàng người đứng sau (khung dọc): đặc từ sàn lên tới y, có viền mặt bục */
export const riser = (w, y, z = 0, d = 0.7) => shape((b) => {
  b.box(0, (y - 0.75) / 2 - 0.04, z, w, y + 0.67, d, "#c88a52", { r: 0.06 });
  b.box(0, y - 0.05, z, w + 0.12, 0.1, d + 0.08, "#f2c48c", { r: 0.04 });
});
/* cửa phòng, gốc ở chân giữa cửa: userData.open(0..1) quay cánh quanh bản lề trái */
export function door(c = "#ffb13d") {
  const frame = shape((b) => {
    for (const x of [-0.6, 0.6]) b.box(x, 1.05, -0.08, 0.14, 2.1, 0.2, "#c88a52", { r: 0.04 });
    b.box(0, 2.15, -0.08, 1.36, 0.16, 0.2, "#c88a52", { r: 0.04 });
    b.box(0, 1.02, -0.16, 1.06, 2.06, 0.04, "#4a3560", { r: 0.01 });
  });
  const leaf = group(shape((b) => {
    b.box(0.53, 1.02, 0, 1.04, 2.02, 0.08, c, { r: 0.03 });
    for (const y of [0.55, 1.5]) b.box(0.53, y, 0.045, 0.68, 0.66, 0.02, "#ffd86b", { r: 0.008 });
    b.ball(0.9, 1.02, 0.09, 0.075, "#fff6dc", { glow: 0.4 });
  }));
  leaf.position.x = -0.53;
  const g = group(frame, leaf);
  g.userData.open = (k) => (leaf.rotation.y = -1.9 * k);
  return g;
}
/* cửa có người lớn đứng sau: come() mở cửa, người lớn bước ra trước cửa và thả tim. Trả { door, man, out, come(), back(), show() } */
export function doorWith(ctx, kind, x, y, z, s = 1, to = [x - 0.15, y, z + 0.75]) {
  const d = ctx.add(door(), x, y, z);
  d.scale.setScalar(s);
  const man = ctx.add(adult(kind, 0.78 * s), x, y, z - 0.05);
  man.visible = false;
  const api = {
    door: d, man, out: false,
    /* đặt sẵn người lớn đã ra ngoài (dựng lại sau khi xoay máy) */
    show() { api.out = true; d.userData.open(1); man.visible = true; man.position.set(...to); man.userData.love(); },
    async come() {
      api.out = true;
      ctx.sfx.swoosh();
      await ctx.tween(300, (k) => d.userData.open(k));
      man.visible = true;
      await ctx.fly(man, to, 450, 0.15);
      man.userData.love();
    },
    async back() {
      man.userData.love(false);
      await ctx.fly(man, [x, y, z - 0.05], 350, 0.1);
      man.visible = false;
      await ctx.tween(250, (k) => d.userData.open(1 - k));
      api.out = false;
    },
  };
  return api;
}
/* mọi bóng thoại, bảng hình nảy ra khi hiện */
export function pop(ctx, o) {
  o.visible = true;
  o.scale.setScalar(0.2);
  return ctx.tween(280, (k) => o.scale.setScalar(0.2 + 0.8 * k), ctx.ease.back);
}
/* đồng hồ cát: userData.flow(0..1) cát chảy từ trên xuống */
export function hourglass() {
  const frame = shape((b) => {
    for (const y of [0.05, 1.05]) b.cyl(0, y, 0, 0.36, 0.36, 0.1, "#c88a52", { seg: 24 });
    for (const x of [-0.31, 0.31]) b.cyl(x, 0.55, 0, 0.032, 0.032, 0.92, "#c88a52", { seg: 8 });
  });
  const glass = new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.4, depthWrite: false });
  const up = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.46, 24, 1, true), glass), down = up.clone();
  up.rotation.z = Math.PI;
  up.position.y = 0.78;
  down.position.y = 0.33;
  const sand = (flip) => {
    const m = shape((b) => b.cone(0, 0, 0, 0.21, 0.34, "#ffb300", { glow: 0.35, rz: flip ? Math.PI : 0 }));
    return m;
  };
  const top = sand(true), bot = sand(false);
  const g = group(frame, top, bot, up, down);
  g.userData.flow = (k) => {
    const a = Math.max(0.04, 1 - k), c = Math.max(0.04, k);
    top.scale.setScalar(a);
    top.position.y = 0.57 + 0.17 * a;
    bot.scale.setScalar(c);
    bot.position.y = 0.1 + 0.17 * c;
  };
  g.userData.flow(0.45);
  return g;
}
export { house, school, THREE };
