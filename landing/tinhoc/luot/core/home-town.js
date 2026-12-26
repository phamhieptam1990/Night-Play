/* Một ngày ngoài phố (b02, cảnh 3): quầy ngân hàng, kho có robot, đài báo bão, lớp học trên mạng. Tối màu khi chưa chạm. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round } from "./kit-nha-may.js";
import { person } from "./career-people.js";
import { dayMaterial } from "./home-kit.js";

export const SPOTS = { bank: [-1.35, 0, -1.5], robot: [1.35, 0, -1.5], storm: [-1.35, 0, 1.25], school: [1.35, 0, 1.25] };
export const TOWN_BOX = [-2.45, -0.2, -2.3, 2.45, 2.9, 2.2];

const sign = (w, h, bg, lines, ink = "#fff") => panel(w, h, (g, W, H) => {
  round(g, 3, 3, W - 6, H - 6, H * 0.2, bg);
  lines.forEach((s, i) => fit(g, s, W / 2, (H * (i + 0.5)) / lines.length, W * 0.9, (H / lines.length) * 0.62, ink));
});

export function makeTown(group, tick) {
  const base = dayMaterial();
  group.add(built(base, (b) => {
    b.box(0, -0.28, -0.1, 5.3, 0.3, 4.6, "#8edc8a", { r: 0.1 });
    b.box(0, -0.12, -0.1, 5.2, 0.04, 0.55, "#9aa6c4", { r: 0.01 });
    b.box(0, -0.11, -0.1, 0.55, 0.04, 4.5, "#9aa6c4", { r: 0.01 });
  }));
  const stations = {};
  function station(id, build) {
    const g = new THREE.Group(), mat = dayMaterial();
    g.position.set(...SPOTS[id]);
    g.add(built(mat, (b) => b.box(0, -0.08, 0, 2.25, 0.1, 1.65, "#fff1cf", { r: 0.04 })));
    const extra = build(g, mat) || {};
    group.add(g);
    stations[id] = { g, mat, on: false, ...extra };
  }
  station("bank", (g, mat) => {
    g.add(built(mat, (b) => {
      b.box(0, 0.45, -0.3, 1.7, 0.9, 0.5, "#4a7fd6", { r: 0.07 });
      b.box(0, 0.95, -0.28, 1.85, 0.1, 0.62, "#ffffff", { r: 0.03 });
      for (let i = 0; i < 3; i++) b.cyl(0.55, 1.05 + i * 0.07, -0.25, 0.17, 0.17, 0.06, "#ffcf3d", { glow: 0.3 });
    }));
    const book = sign(0.85, 0.62, "#ffffff", ["SỔ", "TIẾT KIỆM"], "#14498f");
    book.position.set(-0.25, 1.32, -0.2);
    g.add(book);
  });
  station("robot", (g, mat) => {
    g.add(built(mat, (b) => {
      for (const [x, y] of [[-0.7, 0.22], [-0.7, 0.66], [0.75, 0.22]]) b.box(x, y, -0.45, 0.44, 0.42, 0.42, "#d99a55", { r: 0.05 });
      b.cyl(0.05, 0.12, 0.05, 0.36, 0.4, 0.22, "#31406e");
    }));
    const arm = new THREE.Group();
    arm.position.set(0.05, 0.25, 0.05);
    arm.add(built(mat, (b) => {
      b.box(0, 0.42, 0, 0.18, 0.85, 0.18, "#ff9f43", { r: 0.06 });
      b.box(0.3, 0.85, 0, 0.75, 0.16, 0.16, "#ff9f43", { r: 0.06 });
      b.ball(0, 0.85, 0, 0.14, "#31406e");
      b.box(0.65, 0.58, 0, 0.36, 0.34, 0.36, "#d99a55", { r: 0.05 });
    }));
    g.add(arm);
    return { run: (dt, t) => (arm.rotation.y = Math.sin(t * 1.6) * 1.2) };
  });
  station("storm", (g, mat) => {
    g.add(built(mat, (b) => { b.box(0, 0.62, -0.35, 1.6, 1.1, 0.14, "#31406e", { r: 0.07 }); b.box(0, 0.05, -0.35, 0.6, 0.12, 0.3, "#31406e"); }));
    const map = panel(1.42, 0.92, (c, W, H) => {
      round(c, 0, 0, W, H, 16, "#5bbcf0");
      c.fillStyle = "#6fce6b"; c.beginPath(); c.moveTo(0, 0); c.lineTo(W * 0.34, 0); c.quadraticCurveTo(W * 0.2, H * 0.5, W * 0.4, H); c.lineTo(0, H); c.fill();
      fit(c, "BÃO", W * 0.72, H * 0.83, W * 0.4, H * 0.22, "#8c1030");
    });
    map.position.set(0, 0.62, -0.27);
    g.add(map);
    const eye = panel(0.62, 0.62, (c, W) => {
      c.strokeStyle = "#fff"; c.lineWidth = W * 0.09; c.lineCap = "round";
      for (let a = 0; a < 3; a++) {
        c.beginPath();
        for (let i = 0; i < 24; i++) { const r = W * 0.08 + i * W * 0.015, q = a * 2.094 + i * 0.14; c[i ? "lineTo" : "moveTo"](W / 2 + r * Math.cos(q), W / 2 + r * Math.sin(q)); }
        c.stroke();
      }
    });
    eye.position.set(0.24, 0.72, -0.24);
    g.add(eye);
    return { run: (dt) => (eye.rotation.z += dt * 2.4) };
  });
  station("school", (g, mat) => {
    g.add(built(mat, (b) => { b.box(0, 0.06, -0.1, 1.3, 0.1, 0.8, "#8793c9", { r: 0.03 }); b.box(0, 0.65, -0.5, 1.3, 1.05, 0.1, "#31406e", { r: 0.05 }); }));
    const scr = panel(1.15, 0.9, (c, W, H) => {
      round(c, 0, 0, W, H, 14, "#ffffff");
      ["#ff7a9c", "#4aa8ff", "#57c96b", "#8a7cff"].forEach((col, i) => {
        const x = (i % 2) * W * 0.5 + W * 0.25, y = Math.floor(i / 2) * H * 0.5 + H * 0.25;
        round(c, x - W * 0.22, y - H * 0.21, W * 0.44, H * 0.42, 14, col);
        c.fillStyle = "#ffd2a8"; c.beginPath(); c.arc(x, y - H * 0.03, H * 0.12, 0, 7); c.fill();
        c.fillStyle = "#26304f"; for (const dx of [-0.04, 0.04]) { c.beginPath(); c.arc(x + dx * W, y - H * 0.05, H * 0.02, 0, 7); c.fill(); }
      });
    });
    scr.position.set(0, 0.65, -0.44);
    g.add(scr);
    const kid = person(mat, { shirt: "#57c96b", style: "tail", hair: "#5a2d52" });
    kid.group.scale.setScalar(0.42);
    kid.group.position.set(0.75, 0, 0.35);
    g.add(kid.group);
  });
  tick((dt, t) => {
    for (const s of Object.values(stations)) {
      const u = s.mat.uniforms.uDim;
      u.value += ((s.on ? 1 : 0.5) - u.value) * Math.min(1, dt * 6);
      s.g.position.y += ((s.on ? 0.14 : 0) - s.g.position.y) * Math.min(1, dt * 6);
      if (s.on) s.run?.(dt, t);
    }
  });
  return { set: (lit) => Object.entries(stations).forEach(([id, s]) => (s.on = lit.includes(id))) };
}
