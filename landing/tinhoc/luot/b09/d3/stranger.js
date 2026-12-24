/* Người lạ: tấm bìa idol lấp lánh đứng trước mặt. Nhận ngay thì tấm bìa lật ra kẻ đeo mặt nạ cầm ảnh của em. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { part, node, plate, texture, rr, write, span, back, mix } from "./kit.js";
import { eyes, shieldPieces, tick } from "./things.js";
import { magnifier } from "./phish.js";

function idolFace(g, x, y, s) {
  const disc = (dx, dy, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fill(); };
  for (const [dx, dy, r] of [[0, -10, 74], [-58, 30, 40], [58, 30, 40], [-60, 78, 30], [60, 78, 30]]) disc(dx, dy, r, "#8a3fa8");
  disc(0, 8, 54, "#ffd2b0");
  g.fillStyle = "#8a3fa8"; g.beginPath(); g.ellipse(x - 18 * s, y - 36 * s, 50 * s, 24 * s, -0.35, 0, 7); g.fill();
  for (const d of [-20, 20]) { disc(d, 8, 9, "#241040"); disc(d + 3, 5, 3, "#fff"); disc(d * 1.7, 28, 9, "#ff9bb0"); }
  g.strokeStyle = "#b4235a"; g.lineWidth = 6 * s; g.lineCap = "round";
  g.beginPath(); g.arc(x, y + 24 * s, 17 * s, 0.3, Math.PI - 0.3); g.stroke();
}
const poster = () => texture(320, 540, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#ffd76e"); bg.addColorStop(0.55, "#ff8fc0"); bg.addColorStop(1, "#a06bff");
  rr(g, 4, 4, w - 8, h - 8, 34, "#fff");
  rr(g, 16, 16, w - 32, h - 32, 26, bg);
  idolFace(g, w / 2, 205, 1.45);
  for (const [x, y, r] of [[52, 70, 20], [268, 110, 15], [60, 380, 13], [265, 350, 22]]) {
    g.fillStyle = "#fff"; g.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, k = i % 2 ? r * 0.35 : r; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); }
    g.fill();
  }
  rr(g, 36, 420, w - 72, 86, 24, "#fff");
  write(g, "Idol_BaoAn_real", w / 2, 448, 29, "#4a1466");
  write(g, "Kết bạn nha ♥", w / 2, 482, 26, "#b4235a");
});
const card = () => texture(480, 200, (g, w, h) => {
  rr(g, 3, 3, w - 6, h - 6, 30, "#f6f4ff");
  write(g, "Tạo hôm nay", w / 2, 52, 44, "#1d1747");
  write(g, "0 bạn chung", w / 2, 108, 44, "#1d1747");
  rr(g, 60, 140, w - 120, 46, 20, "#ffcf5c");
  write(g, "ảnh lấy trên mạng", w / 2, 164, 30, "#4a2b00");
});
const photo = () => texture(192, 224, (g, w, h) => {
  rr(g, 0, 0, w, h, 12, "#fff");
  rr(g, 14, 14, w - 28, 156, 8, "#6fb6d8");
  g.fillStyle = "#f2ae84"; g.beginPath(); g.arc(96, 100, 48, 0, 7); g.fill();
  g.fillStyle = "#2c2150"; g.beginPath(); g.arc(96, 86, 52, Math.PI, 0); g.fill();
  g.fillStyle = "#1b1438"; for (const x of [78, 114]) { g.beginPath(); g.arc(x, 104, 6, 0, 7); g.fill(); }
  rr(g, 66, 150, 60, 20, 8, "#1f9c92");
  write(g, "ảnh của em", w / 2, 198, 28, "#1d1747");
});

export function stranger({ group, mat, student }) {
  const door = node(group, 0.2, 0, 0.45);
  door.rotation.y = 0.35;
  const fall = node(door, 0, 0.12, 0);
  plate(fall, 1.12, 1.89, poster(), 0.56, 1.02, 0.03);
  part(fall, mat, (b) => {
    b.box(0.56, 1.02, -0.02, 1.14, 1.91, 0.06, "#b98a5a", { r: 0.02, glow: 0.1 });
    b.box(0.56, 0.9, -0.08, 0.1, 1.6, 0.05, "#7a5230");
    b.box(0.56, 0.0, -0.08, 0.6, 0.1, 0.4, "#7a5230");
  });
  const who = node(group, 0.95, 0, 0.0);
  who.rotation.y = 0.35;
  part(who, mat, (b) => {
    b.cone(0, 0.72, 0, 0.55, 1.44, "#5a4f86", { seg: 20, glow: 0.14 });
    b.ball(0, 1.55, 0, 0.4, "#5a4f86", { glow: 0.14 });
    b.ball(0, 1.52, 0.18, 0.29, "#2a2450", { glow: 0.2 });
    eyes(b, 0, 1.58, 0.44, 0.065, 0.11);
    b.torus(0.04, 1.42, 0.45, 0.11, 0.018, "#ffd65a", { arc: Math.PI * 0.75, rz: Math.PI * 1.18, seg: 12, glow: 0.8 });
  });
  const mask = node(group);
  plate(mask, 0.5, 0.5, texture(200, 200, (g) => idolFace(g, 100, 92, 1.05)));
  part(mask, mat, (b) => b.cyl(0.14, -0.32, -0.03, 0.025, 0.025, 0.36, "#7a5230", { rz: 0.35, seg: 8 }));
  const pic = node(group);
  plate(pic, 0.6, 0.7, photo());
  const pics = [pic, node(group)];
  plate(pics[1], 0.6, 0.7, pic.children[0].material.map);
  const info = node(group, 0.6, 0.55, 1.45);
  plate(info, 1.45, 0.6, card());
  const glass = magnifier(group, mat);
  const guard = node(group, 0.75, 1.45, 0.8);
  guard.rotation.y = 0.35;
  shieldPieces(guard, mat);
  tick(guard, mat).position.set(0, 0, 0.16);
  const P = new THREE.Vector3();
  return {
    box: [-1.1, 0.25, -0.2, 2.0, 2.95, 0.9],
    idle: [-1.35, 0.3, -0.5, 1.95, 2.85, 1.0],
    pose(t, state, art, time) {
      const bad = state === "bad", check = state === "good" && art === "check", no = state === "good" && !check;
      const swing = bad ? span(t, 0.7, 1.3) : 0, flat = check ? span(t, 1.6, 2.2) : 0, away = no ? span(t, 0.2, 1.0) : 0;
      door.position.set(0.2 + swing * 1.2 + away * 3, 0, 0.45 - swing * 0.2);
      door.rotation.y = 0.35 - swing * 1.0;
      door.rotation.z = -away * 0.5;
      door.visible = away < 1;
      fall.rotation.x = -flat * 1.45;
      who.visible = bad && t > 0.7;
      who.position.set(0.85, Math.sin(time * 3) * 0.04, 0.05);
      who.rotation.z = Math.sin(time * 2.2) * 0.05;
      mask.visible = bad && t > 0.8;
      const off = span(t, 0.9, 1.5);
      mask.position.set(mix(0.85, 1.45, off), mix(1.58, 1.05, off), mix(0.5, 0.75, off));
      mask.rotation.set(0, 0.35, -off * 0.45);
      student.hand(P);
      pics.forEach((p, i) => {
        const a = 1.4 + i * 0.55, k = span(t, a, a + 0.9);
        p.visible = bad && t > a;
        p.position.set(mix(P.x + 0.1, 0.35 + i * 0.25, k), mix(1.6, 1.05 - i * 0.55, k) + Math.sin(k * Math.PI) * 0.9, mix(P.z, 1.0 + i * 0.1, k));
        p.rotation.set(0, 0.35, (i ? -0.25 : 0.2) + (1 - k) * 3);
        p.scale.setScalar(0.4 + 0.6 * k);
      });
      info.visible = glass.visible = check;
      info.rotation.y = 0.35;
      info.scale.setScalar(back(span(t, 0, 0.45)) || 0.001);
      const k = span(t, 0.3, 1.4);
      glass.position.set(mix(0.0, 1.55, k), mix(1.6, 0.45, k), 1.7);
      glass.rotation.y = 0.35;
      glass.scale.setScalar(0.65);
      guard.visible = no;
      guard.scale.setScalar(back(span(t, 0.7, 1.3)) * 0.85 || 0.001);
      guard.position.y = 1.45 + Math.sin(time * 2) * 0.05;
      if (state === "idle") return { pose: "phone", mood: "wow", yaw: 0.55, pitch: 0 };
      if (bad) return t < 0.9 ? { pose: "cheer", mood: "happy", yaw: 0.55, pitch: 0 } : { pose: "shock", mood: "shock", yaw: 0.6, pitch: 0.05 };
      if (check) return { pose: "firm", mood: t > 1.6 ? "happy" : "firm", yaw: 0.5, pitch: 0.1 };
      return { pose: "firm", mood: "happy", yaw: 0.45, pitch: 0 };
    },
  };
}
