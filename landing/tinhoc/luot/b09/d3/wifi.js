/* Wi-Fi quán nước: tờ mật khẩu bay qua sóng, gấu mèo bàn bên chộp lấy. Nhánh khôn: đường riêng 4G, hoặc cất vào hộp chờ về nhà. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { part, node, plate, texture, rr, write, span, back, mix } from "./kit.js";
import { eyes } from "./things.js";
import { label } from "../../core/fx.js";

function raccoon(parent, mat) {
  const g = node(parent), FUR = "#9599bd", DARK = "#34365a", o = { glow: 0.16 };
  part(g, mat, (b) => {
    b.cyl(0, 0.26, 0, 0.3, 0.34, 0.52, "#b4754f", { seg: 18, glow: 0.1 });
    b.ball(0, 0.86, 0, 0.36, FUR, { ky: 1.1, ...o });
    b.ball(0, 0.8, 0.17, 0.25, "#d9dbee", { ky: 1.1, ...o });
    for (const s of [-1, 1]) b.ball(s * 0.2, 0.55, 0.24, 0.12, DARK, { ky: 0.6, kz: 1.3, ...o });
  });
  const tail = node(g, 0.22, 0.72, -0.2);
  part(tail, mat, (b) => {
    for (let i = 0; i < 6; i++) b.ball(i * 0.13, Math.pow(i, 1.7) * 0.035, -i * 0.02, 0.17 - i * 0.012, i % 2 ? DARK : FUR, o);
  });
  const head = node(g, 0, 1.42, 0.03);
  part(head, mat, (b) => {
    b.ball(0, 0, 0, 0.36, FUR, { kx: 1.12, ky: 0.92, ...o });
    for (const s of [-1, 1]) {
      b.cone(s * 0.27, 0.34, 0, 0.14, 0.28, DARK, { rz: -s * 0.4, ...o });
      b.cone(s * 0.27, 0.33, 0.05, 0.07, 0.17, "#ffb3c0", { rz: -s * 0.4, ...o });
      b.ball(s * 0.15, 0.03, 0.27, 0.15, DARK, { kx: 1.2, ky: 0.75, kz: 0.55, rz: -s * 0.35, ...o });
    }
    eyes(b, 0, 0.045, 0.34, 0.066, 0.14);
    b.ball(0, -0.12, 0.3, 0.17, "#e7e8f6", { ky: 0.7, ...o });
    b.ball(0, -0.08, 0.45, 0.055, "#1b1d34", { glow: 0.2 });
    b.torus(0.04, -0.16, 0.43, 0.06, 0.012, "#1b1d34", { arc: Math.PI * 0.8, rz: Math.PI * 1.15, seg: 10 });
  });
  const paws = [-1, 1].map((s) => {
    const p = node(g, s * 0.3, 1.05, 0.12);
    part(p, mat, (b) => { b.add(new THREE.CapsuleGeometry(0.08, 0.2, 4, 10), 0, -0.13, 0, FUR, o); b.ball(0, -0.3, 0, 0.09, DARK, o); });
    return p;
  });
  return { g, head, tail, paws };
}
const secret = () => texture(256, 112, (g, w, h) => {
  rr(g, 3, 3, w - 6, h - 6, 22, "#fff6d8");
  write(g, "mật khẩu ví", w / 2, 32, 26, "#7a4a00");
  for (let i = 0; i < 6; i++) { g.beginPath(); g.fillStyle = "#3a2200"; g.arc(45 + i * 33, 76, 12, 0, 7); g.fill(); }
});

export function wifi({ group, mat, student }) {
  part(group, mat, (b) => {
    b.cyl(0.6, 0.82, 0.4, 0.62, 0.62, 0.09, "#e8c08c", { seg: 32, glow: 0.12 });
    b.cyl(0.6, 0.42, 0.4, 0.08, 0.1, 0.76, "#6d5a8c");
    b.cyl(0.6, 0.05, 0.4, 0.36, 0.4, 0.08, "#6d5a8c", { seg: 20 });
    b.cyl(0.22, 1.05, 0.62, 0.11, 0.08, 0.34, "#ffb3c6", { glow: 0.25 });
    b.cyl(0.25, 1.3, 0.62, 0.014, 0.014, 0.28, "#2fcf9f", { rz: -0.3, seg: 6, glow: 0.5 });
    b.box(0.7, 0.96, 0.3, 0.5, 0.18, 0.3, "#f4f6ff", { r: 0.06, glow: 0.2 });
    for (const x of [0.52, 0.88]) b.cyl(x, 1.18, 0.22, 0.018, 0.018, 0.3, "#8f9ad0", { rz: (0.7 - x) * 1.2, seg: 6 });
    for (let i = 0; i < 3; i++) b.ball(0.58 + i * 0.12, 0.96, 0.46, 0.026, "#63e6a0", { glow: 1, seg: 8, seg2: 6 });
    b.cyl(0.95, 1.75, -0.35, 0.03, 0.03, 1.9, "#8f9ad0", { seg: 8 });
  });
  plate(group, 1.5, 0.46, texture(440, 136, (g, w, h) => {
    rr(g, 3, 3, w - 6, h - 6, 30, "#16685a");
    write(g, "Quán nước · Wi-Fi free", w / 2, 46, 30, "#c9fff0");
    write(g, "QuanNuoc_Free", w / 2, 94, 46, "#ffffff");
  }), 0.95, 2.82, -0.32).rotation.y = 0.3;
  const waves = [0.28, 0.48, 0.68].map((r) => part(group, mat, (b) => b.torus(0, 0, 0, r, 0.038, "#6fe6ff", { arc: Math.PI * 0.62, rz: Math.PI * 0.19, seg: 24, glow: 0.95 }), 0.7, 1.12, 0.32));
  const coon = raccoon(group, mat);
  coon.g.rotation.y = 0.05;
  const paper = node(group);
  plate(paper, 0.82, 0.36, secret());
  const tower = node(group, 1.75, 0, -0.45);
  part(tower, mat, (b) => {
    for (const s of [-1, 1]) b.cyl(s * 0.2, 1.15, 0, 0.035, 0.035, 2.35, "#ff7f66", { rz: s * 0.15, seg: 8, glow: 0.25 });
    for (let y = 0.5; y < 2.2; y += 0.42) b.box(0, y, 0, 0.62 - y * 0.2, 0.05, 0.05, "#f4f6ff", { glow: 0.3 });
    b.ball(0, 2.38, 0, 0.13, "#7ff0c0", { glow: 1 });
    for (const [r, a] of [[0.27, -0.4], [0.42, -0.4]]) {
      b.torus(0, 2.38, 0, r, 0.028, "#7ff0c0", { arc: 0.8, rz: a, glow: 0.9 });
      b.torus(0, 2.38, 0, r, 0.028, "#7ff0c0", { arc: 0.8, rz: Math.PI + a, glow: 0.9 });
    }
  });
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.3, 1.2, 0.4), new THREE.Vector3(0.35, 2.3, 0.7), new THREE.Vector3(1.75, 2.38, -0.45)]);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.17, 10), new THREE.MeshBasicMaterial({ color: 0x55f0bd, transparent: true, opacity: 0.34, depthWrite: false }));
  group.add(tube);
  const chest = node(group, 0.3, 1.0, 1.1);
  chest.rotation.y = 0.35;
  part(chest, mat, (b) => b.box(0, 0, 0, 0.82, 0.42, 0.5, "#7d5bd6", { r: 0.07, glow: 0.2 }));
  const lid = node(chest, 0, 0.21, -0.25);
  part(lid, mat, (b) => b.box(0, 0.06, 0.25, 0.86, 0.14, 0.54, "#9a78ee", { r: 0.06, glow: 0.2 }));
  const lock = part(chest, mat, (b) => {
    b.torus(0, 0.1, 0.29, 0.09, 0.028, "#ffe08a", { arc: Math.PI, glow: 0.7 });
    b.box(0, 0.0, 0.29, 0.24, 0.2, 0.07, "#ffc83d", { r: 0.04, glow: 0.5 });
  });
  const zz = label("z z z", { color: "#d9e2ff", size: 0.34, halo: "rgba(90,110,230,.9)" });
  group.add(zz);

  const P = new THREE.Vector3(), GRAB = new THREE.Vector3(1.4, 1.2, 1.3);
  return {
    box: [-1.1, 0.25, -0.3, 2.35, 3.15, 1.2],
    idle: [-1.35, 0.3, -0.5, 1.95, 2.85, 1.0],
    pose(t, state, art, time) {
      const bad = state === "bad", four = state === "good" && art === "4g", home = state === "good" && !four;
      waves.forEach((w, i) => { w.visible = !four && (((time * 2.2 - i * 0.5) % 2) + 2) % 2 < 1.4; });
      tower.visible = tube.visible = four;
      chest.visible = zz.visible = home;
      student.hand(P);
      coon.g.position.set(mix(1.75, 2.0, four ? span(t, 0, 0.6) : 0), 0, mix(0.75, 0.95, bad ? span(t, 1.8, 2.3) : 0));
      const got = bad ? span(t, 2.0, 2.4) : 0;
      paper.visible = bad ? t > 0.4 : four || (home && t < 1.5);
      paper.scale.setScalar(1);
      if (bad) {
        const k = span(t, 0.4, 2.2);
        paper.position.lerpVectors(P, GRAB, k);
        paper.position.y += Math.sin(k * Math.PI) * 1.35;
        paper.rotation.set(0, 0.2, Math.sin(k * 9) * 0.35 * (1 - got) - 0.12 * got);
        paper.scale.setScalar(0.6 + 0.55 * k);
      } else if (four) {
        curve.getPoint(span(t, 0.2, 2.0), paper.position);
        paper.scale.setScalar(t > 2.0 ? 0.001 : 0.45);
        paper.rotation.set(0, 0.3, 0);
      } else {
        const k = span(t, 0.2, 1.3);
        paper.position.set(mix(P.x, 0.3, k), mix(P.y, 1.25, k) + Math.sin(k * Math.PI) * 0.9, mix(P.z, 1.1, k));
        paper.scale.setScalar(mix(0.9, 0.5, span(t, 1.0, 1.5)));
        paper.rotation.set(0, 0.35, k * 6.28);
      }
      lid.rotation.x = home ? -1.6 * (span(t, 0, 0.3) - span(t, 1.4, 1.7)) : 0;
      lock.visible = home && t > 1.75;
      const sleep = home ? span(t, 0.6, 1.2) : 0, sad = four ? span(t, 1.2, 1.8) : 0;
      coon.head.rotation.set(0.4 * sad + 0.3 * sleep - 0.12 * got, -0.35 + Math.sin(time * 1.3) * 0.1 * (1 - got), sleep * 0.4 + got * Math.sin(time * 8) * 0.07);
      coon.head.position.y = 1.42 - 0.1 * sleep - 0.06 * sad;
      coon.tail.rotation.z = Math.sin(time * (got ? 9 : 2)) * (got ? 0.3 : 0.08) - 0.3 * sad;
      coon.paws.forEach((p, i) => {
        const reach = bad ? span(t, 1.4, 2.0) : 0;
        p.rotation.set(-1.9 * reach, 0, (i ? 1 : -1) * 0.15 - (i ? 0.5 : -0.5) * reach);
      });
      zz.position.set(2.2, 2.15 + Math.sin(time * 1.5) * 0.1, 0.8);
      if (state === "idle") return { pose: "phone", mood: "calm", yaw: 0.3, pitch: 0.18 };
      if (bad) return t < 1.6 ? { pose: "phone", mood: "happy", yaw: 0.1, pitch: 0.2 } : { pose: "shock", mood: "shock", yaw: 0.65, pitch: 0 };
      if (four) return { pose: "phone", mood: "happy", yaw: 0.2, pitch: 0.1 };
      return { pose: "relax", mood: "happy", yaw: 0.35, pitch: 0.02 };
    },
  };
}
