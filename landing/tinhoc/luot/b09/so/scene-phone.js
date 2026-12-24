/* Chiếc điện thoại khổng lồ: trang Mã độc (ba dấu hiệu ngay trên màn hình) và mục lục (mỗi ứng dụng một ý). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { texture, plate, rr, write } from "../d3/kit.js";
import { virusBall, wormMini } from "../d3/things.js";
import { room, sfx } from "./world.js";

const FILES = ["baitap.docx", "anh_lop.jpg", "nhac.mp3", "ghichu.txt"];
function screen(g, w, h, n, spin) {
  rr(g, 0, 0, w, h, 54, n === 0 ? "#2b1f66" : "#e9ecff");
  if (n === 0) {
    for (let i = 0; i < 12; i++) rr(g, 50 + (i % 3) * 150, 150 + Math.floor(i / 3) * 160, 112, 112, 28, ["#ff8fab", "#4fd0b0", "#ffd36b", "#8fb4ee"][i % 4]);
    write(g, "22:47", w / 2, 78, 58, "#fff");
    return;
  }
  write(g, ["", "Đang tải…", "QUẢNG CÁO LẠ", "Tệp của em"][n], w / 2, 90, 52, "#1d1747", 900, w - 30);
  if (n === 1) {
    g.lineWidth = 30; g.lineCap = "round";
    g.strokeStyle = "#c3c9ee"; g.beginPath(); g.arc(w / 2, 450, 130, 0, 7); g.stroke();
    g.strokeStyle = "#5b2bd0"; g.beginPath(); g.arc(w / 2, 450, 130, spin, spin + 1.7); g.stroke();
    write(g, "máy bỗng chậm", w / 2, 720, 50, "#1d1747");
  }
  if (n === 2) {
    [["TRÚNG QUÀ!", "#ff5d8f", 40, 170, -0.08], ["MÁY BỊ NHIỄM!", "#d23b3b", 70, 400, 0.07], ["BẤM NGAY", "#7a2fd0", 30, 640, -0.05]].forEach(([t, c, x, y, r]) => {
      g.save(); g.translate(x + 210, y + 100); g.rotate(r);
      rr(g, -210, -100, 420, 200, 30, c); write(g, t, 0, -12, 48, "#fff", 900, 390); rr(g, -90, 34, 180, 44, 22, "#fff"); g.restore();
    });
  }
  if (n === 3) FILES.forEach((f, i) => {
    const gone = i !== 1;
    rr(g, 36, 170 + i * 165, w - 72, 135, 26, gone ? "#dcdff5" : "#fff");
    write(g, gone ? "? ? ?" : f, w / 2, 238 + i * 165, 46, gone ? "#7b7fa8" : "#1d1747", 900, w - 90);
  });
}
export function malScene(ctx) {
  const tint = room(ctx), b = ctx.b;
  b.box(0.1, 2.75, 0.2, 2.7, 4.95, 0.24, "#231c4f", { r: 0.11, glow: 0.2 });
  b.box(0.1, 0.16, 0.25, 3.0, 0.2, 0.9, "#54497f", { r: 0.08 });
  const tex = texture(520, 980, (g, w, h) => screen(g, w, h, 0, 0));
  plate(ctx.group, 2.48, 4.68, tex, 0.1, 2.75, 0.34);
  const bugs = [virusBall(ctx.group, ctx.mat, 1.7), wormMini(ctx.group, ctx.mat, 1.8), virusBall(ctx.group, ctx.mat, 1.1)];
  let n = 0, spin = 0, last = -1;
  const paint = () => tex.userData.redraw((g, w, h) => screen(g, w, h, n, spin));
  ctx.tick((dt, t) => {
    bugs[0].position.set(1.45, 4.5 + Math.sin(t * 2) * 0.08, 0.6);
    bugs[1].position.set(1.35, 0.75 + Math.sin(t * 2.6) * 0.05, 0.9);
    bugs[2].position.set(-1.3, 3.2 + Math.cos(t * 1.8) * 0.08, 0.6);
    if (n !== 1 || ctx.reduce) return;
    spin += dt * 1.4;
    if (Math.floor(t * 12) !== last) { last = Math.floor(t * 12); paint(); }
  });
  return {
    box: [-1.55, 0.1, 0.1, 1.8, 5.3, 0.9], view: { yaw: -0.1, pitch: 0.2 },
    set(state, o = {}) {
      n = state;
      paint();
      tint(n ? "bad" : "idle");
      bugs.forEach((v, i) => (v.visible = n === 0 ? i < 2 : i < n));
      if (!o.instant) [sfx.ting, sfx.crawl, sfx.glitch, sfx.bloop][n](ctx);
    },
  };
}

/* mục lục: màn hình chính, mười bốn ứng dụng; xem rồi thì sáng lên */
const ROWS = [3, 3, 3, 3, 2], TINT = ["#ff8fab", "#4fd0b0", "#ffd36b", "#8fd0ff", "#c4a6ff"];
export function tocScene(ctx) {
  room(ctx);
  const b = ctx.b;
  b.box(0, 3.95, -0.75, 5.15, 8.5, 0.3, "#141036", { r: 0.14 });
  b.box(0, 3.95, -0.6, 4.85, 8.15, 0.06, "#2b2370", { r: 0.02, glow: 0.35 });
  b.box(0, 7.82, -0.54, 1.3, 0.24, 0.06, "#0b0826", { r: 0.02 });
  b.box(0, 0.2, -0.54, 1.7, 0.1, 0.04, "#cfd4ff", { r: 0.02, glow: 0.8 });
  const cells = [], tiles = [], W = 1.45, H = 1.3;
  ROWS.forEach((n, r) => {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 1.57, y = 6.9 - r * 1.47;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: rounded(), transparent: true, color: 0x473d94 }));
      m.position.set(x, y, -0.5);
      ctx.group.add(m);
      tiles.push(m);
      cells.push({ at: [x, y, -0.5], w: W, h: H });
    }
  });
  let lit = new Set();
  const dark = new THREE.Color("#473d94"), on = TINT.map((c) => new THREE.Color(c));
  ctx.tick((dt) => tiles.forEach((m, i) => m.material.color.lerp(lit.has(i) ? on[i % 5] : dark, ctx.reduce ? 1 : Math.min(1, dt * 7))));
  return { box: [-2.5, 0.25, -0.6, 2.5, 7.7, -0.5], view: { yaw: 0, pitch: 0.03 }, cells, light(l) { lit = new Set(l); } };
}
let tile = null;
const rounded = () => (tile ||= texture(160, 144, (g, w, h) => rr(g, 0, 0, w, h, 30, "#ffffff")));
