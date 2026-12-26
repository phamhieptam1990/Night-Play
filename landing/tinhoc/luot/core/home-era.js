/* Chiếc máy đổi hình khi vặn lùi năm (b02, cảnh 4) và đồ để tách, cân, lên bậc (cảnh 5). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round, tween, ease, squash } from "./kit-nha-may.js";
import { dayMaterial } from "./home-kit.js";

export const ERAS = [
  { y: "nay", name: "Hôm nay", lines: ["Web ✓", "Mạng ✓", "Hệ điều hành ✓", "Lập trình ✓"] },
  { y: "1983", name: "Trước Web", lines: ["Web ✕", "Mạng ✓", "Hệ điều hành ✓", "Lập trình ✓"] },
  { y: "1964", name: "Trước TCP/IP", lines: ["Web ✕", "Internet ✕", "Hệ điều hành ✓", "Lập trình ✓"] },
  { y: "1957", name: "Trước OS/360", lines: ["Web ✕", "Internet ✕", "HĐH hiện đại ✕", "FORTRAN ✓"] },
  { y: "xưa", name: "Trước FORTRAN", lines: ["Web ✕", "Internet ✕", "HĐH hiện đại ✕", "Chỉ có mã máy"] },
];
export const ERA_BOX = [-2.3, -0.2, -0.8, 2.3, 4.4, 0.9];
const W = 2.0, H = 3.3;

export function makeEra(group, tick) {
  const mat = dayMaterial();
  group.add(built(mat, (b) => b.box(0, -0.15, 0, 4.6, 0.3, 1.8, "#c2703d", { r: 0.1 })));
  const shapes = [], faces = [];
  function machine(i, build, fw, fh, fy, z) {
    const g = new THREE.Group();
    g.add(built(mat, build));
    const face = panel(fw, fh, null, { px: 200, alpha: false });
    face.position.set(0, fy, z);
    g.add(face);
    g.visible = false;
    group.add(g);
    shapes[i] = g;
    faces[i] = face;
  }
  const screen = (i, bg, ink) => faces[i].redraw((g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const e = ERAS[i];
    fit(g, e.name, w / 2, h * 0.12, w * 0.92, h * 0.12, ink);
    e.lines.forEach((s, k) => {
      const lost = s.includes("✕") || i === 4 && k === 3;
      round(g, w * 0.05, h * (0.23 + k * 0.19), w * 0.9, h * 0.16, h * 0.04, lost ? "#ffd9e0" : "#d9ffe6");
      fit(g, s, w / 2, h * (0.31 + k * 0.19), w * 0.82, h * 0.1, lost ? "#8c1030" : "#0d5b3a");
    });
  });
  /* 0: điện thoại mỏng */
  machine(0, (b) => { b.box(0, 1.95, -0.05, W + 0.22, H + 0.3, 0.18, "#1d2a55", { r: 0.09 }); b.box(0, 3.6, 0.05, 0.5, 0.1, 0.02, "#46568c"); }, W, H - 0.1, 1.95, 0.06);
  /* 1: máy bàn màn lồi */
  machine(1, (b) => {
    b.box(0, 2.35, -0.3, 3.1, 2.7, 0.55, "#e6dcc3", { r: 0.2 }); b.box(0, 0.85, -0.3, 0.9, 0.35, 0.6, "#cfc3a5");
    b.box(0, 0.45, -0.15, 3.3, 0.5, 1.0, "#e6dcc3", { r: 0.1 }); b.box(0, 0.12, 0.62, 2.7, 0.16, 0.6, "#cfc3a5", { r: 0.05 });
    for (let k = -5; k <= 5; k++) b.box(k * 0.23, 0.22, 0.62, 0.16, 0.06, 0.4, "#8d8570");
  }, 2.6, 2.25, 2.35, 0.0);
  /* 2: máy cỡ tủ với đĩa và đèn */
  machine(2, (b) => {
    b.box(0, 1.85, -0.3, 3.9, 3.6, 0.55, "#7fb2d9", { r: 0.14 });
    for (const x of [-1.55, 1.55]) for (let k = 0; k < 6; k++) b.ball(x, 0.7 + k * 0.42, 0.0, 0.1, ["#ffcf3d", "#7dffb0", "#ff7a9c"][k % 3], { glow: 0.8 });
    b.box(0, 0.4, 0.15, 2.4, 0.2, 0.6, "#31406e");
  }, 2.45, 2.45, 2.15, 0.0);
  /* 3 và 4: cả bức tường máy, băng từ; xưa hơn thì toàn dây */
  const wall = (b) => {
    for (const x of [-1.6, 1.6]) {
      b.box(x, 2.0, -0.35, 1.25, 4.0, 0.55, "#9aa6c4", { r: 0.1 });
      for (const y of [3.1, 2.0]) { b.torus(x, y, -0.02, 0.34, 0.09, "#31406e"); b.ball(x, y, -0.05, 0.11, "#ffcf3d"); }
      for (let k = 0; k < 4; k++) b.ball(x - 0.36 + k * 0.24, 0.8, -0.04, 0.08, "#ff7a9c", { glow: 0.7 });
    }
  };
  machine(3, (b) => { wall(b); b.box(0, 1.9, -0.45, 1.9, 3.3, 0.35, "#8793c9", { r: 0.07 }); }, 1.85, 2.4, 2.25, -0.25);
  machine(4, (b) => {
    wall(b); b.box(0, 1.9, -0.45, 1.9, 3.3, 0.35, "#b59a7a", { r: 0.07 });
    for (let k = 0; k < 7; k++) b.torus(0, 0.8, -0.2, 0.3 + k * 0.08, 0.025, k % 2 ? "#e8622c" : "#31406e", { arc: Math.PI, rz: Math.PI });
  }, 1.85, 2.4, 2.45, -0.25);
  let cur = -1;
  return {
    set(i) {
      if (i === cur) return;
      cur = i;
      shapes.forEach((g, k) => (g.visible = k === i));
      screen(i, "#f4f8ff", "#14243f");
      squash(shapes[i], 0.16);
    },
  };
}

/* bốn phần của điện thoại: giá trị nằm ở đâu. side: -1 đĩa trái (vật liệu, công sức), +1 đĩa phải (tri thức) */
export const PARTS = [
  { id: "shell", name: "Vỏ, linh kiện", side: -1, w: 2, color: "#8793c9" },
  { id: "labor", name: "Lắp ráp", side: -1, w: 1, color: "#d99a55" },
  { id: "design", name: "Thiết kế", side: 1, w: 3, color: "#8a6cf0" },
  { id: "soft", name: "Phần mềm", side: 1, w: 4, color: "#2fb6a8" },
];
export const SCALE_BOX = [-2.85, -0.2, -0.8, 2.85, 4.2, 0.9];

const label = (w, h, bg, text, ink = "#fff") => panel(w, h, (g, W, H) => { round(g, 3, 3, W - 6, H - 6, H * 0.22, bg); fit(g, text, W / 2, H / 2, W * 0.88, H * 0.56, ink); });

export function makeScale(group, tick) {
  const mat = dayMaterial();
  group.add(built(mat, (b) => {
    b.box(0, -0.15, 0, 5.2, 0.3, 1.8, "#c2703d", { r: 0.1 });
    b.cyl(0, 0.1, 0, 0.55, 0.65, 0.3, "#31406e", { seg: 22 });
    b.cyl(0, 1.25, 0, 0.11, 0.15, 2.3, "#31406e");
    b.ball(0, 2.45, 0, 0.2, "#ffcf3d", { glow: 0.3 });
  }));
  const beam = built(mat, (b) => b.box(0, 0, 0, 3.9, 0.14, 0.18, "#ffcf3d", { r: 0.05, glow: 0.2 }));
  beam.position.set(0, 2.45, 0);
  group.add(beam);
  const pans = [-1, 1].map((s) => {
    const g = new THREE.Group();
    g.add(built(mat, (b) => {
      b.cyl(0, -1.05, 0, 0.95, 0.8, 0.14, "#e8eefc", { seg: 26 });
      for (const x of [-0.8, 0.8]) b.box(x / 2, -0.52, 0, 0.035, 1.2, 0.035, "#31406e", { rz: x > 0 ? 0.66 : -0.66 });
    }));
    const t = label(1.9, 0.42, s < 0 ? "#5b4a86" : "#0e6f66", s < 0 ? "Vật liệu, công sức" : "Tri thức");
    t.position.set(0, -1.42, 0.5);
    g.add(t);
    group.add(g);
    return g;
  });
  const bits = PARTS.map((p, i) => {
    const g = new THREE.Group(), h = 0.26 + p.w * 0.08;
    g.add(built(mat, (b) => b.box(0, 0, 0, 1.25, h, 0.55, p.color, { r: 0.1, glow: 0.12 })));
    const face = label(1.18, Math.min(0.4, h), p.color, p.name);
    face.position.z = 0.29;
    g.add(face);
    g.userData.h = h;
    group.add(g);
    return g;
  });
  let tilt = 0, goal = 0, on = [];
  const place = (snap) => {
    const stack = { "-1": 0, 1: 0 };
    PARTS.forEach((p, i) => {
      const g = bits[i], h = g.userData.h, placed = on.includes(p.id);
      let to;
      if (placed) {
        const s = p.side, y = 2.45 + Math.sin(-goal) * s * 1.9 - 0.98 + stack[s] + h / 2;
        stack[s] += h;
        to = [s * 1.9 * Math.cos(goal), y, 0];
      } else to = [(i % 2 ? 0.68 : -0.68), 3.95 - Math.floor(i / 2) * 0.55, 0.2];
      if (snap) g.position.set(...to);
      else { const a = g.position.clone(), b = new THREE.Vector3(...to); tween(560, (k) => g.position.lerpVectors(a, b, k), ease.out); }
    });
  };
  tick((dt) => {
    tilt += (goal - tilt) * Math.min(1, dt * 4);
    beam.rotation.z = tilt;
    pans.forEach((g, k) => { const s = k ? 1 : -1; g.position.set(s * 1.9 * Math.cos(tilt), 2.45 + Math.sin(tilt) * s * 1.9, 0); });
  });
  return {
    set(list, snap) {
      on = list;
      const sum = PARTS.reduce((n, p) => n + (list.includes(p.id) ? p.side * p.w : 0), 0);
      /* quay ngược chiều kim đồng hồ là nâng đĩa phải: nặng bên phải thì góc âm */
      goal = Math.max(-0.22, Math.min(0.22, -sum * 0.045));
      place(snap);
    },
  };
}

/* bốn bậc thang: bốn cuộc cách mạng công nghiệp */
export const STEPS = [["1", "Hơi nước"], ["2", "Điện"], ["3", "Máy tính"], ["4", "Thông minh"]];
export const STAIR_BOX = [-2.5, -0.2, -0.8, 2.5, 4.3, 0.9];
export function makeStairs(group) {
  const mat = dayMaterial(), bars = [], colors = ["#d99a55", "#ffcf3d", "#4aa8ff", "#2fb6a8"];
  group.add(built(mat, (b) => b.box(0, -0.15, 0, 5.0, 0.3, 1.8, "#c2703d", { r: 0.1 })));
  STEPS.forEach(([n, name], i) => {
    const g = new THREE.Group(), h = 0.7 + i * 0.75;
    g.add(built(mat, (b) => {
      b.box(0, h / 2, 0, 1.1, h, 0.9, colors[i], { r: 0.1 });
      if (i === 0) {
        b.cyl(0, h + 0.2, 0, 0.26, 0.26, 0.4, "#31406e");
        b.ball(0.08, h + 0.62, 0, 0.18, "#ffffff", { glow: 0.4 });
        b.ball(0.26, h + 0.85, 0, 0.13, "#ffffff", { glow: 0.4 });
      } else if (i === 1) {
        b.ball(0, h + 0.45, 0, 0.3, "#fff3a8", { glow: 1 });
        b.cyl(0, h + 0.1, 0, 0.14, 0.14, 0.22, "#31406e");
      } else if (i === 2) {
        b.box(0, h + 0.45, 0, 0.8, 0.55, 0.12, "#31406e", { r: 0.05 });
        b.box(0, h + 0.45, 0.07, 0.66, 0.42, 0.02, "#8fe6ff", { glow: 0.9 });
        b.box(0, h + 0.08, 0, 0.3, 0.1, 0.25, "#31406e");
      } else {
        b.box(0, h + 0.42, 0, 0.42, 0.75, 0.12, "#31406e", { r: 0.06 });
        b.box(0, h + 0.42, 0.07, 0.32, 0.6, 0.02, "#7dffb0", { glow: 0.9 });
        for (const r of [0.45, 0.62]) b.torus(0, h + 0.75, 0, r, 0.025, "#14498f", { arc: Math.PI * 0.6, rz: Math.PI * 0.2 });
      }
    }));
    const tag = panel(1.08, 0.62, (c, W, H) => {
      round(c, 3, 3, W - 6, H - 6, H * 0.2, "#ffffff");
      fit(c, n, W / 2, H * 0.3, W * 0.9, H * 0.34, "#14498f");
      fit(c, name, W / 2, H * 0.7, W * 0.92, H * 0.3, "#14243f");
    });
    tag.position.set(0, Math.min(h - 0.34, 0.5), 0.48);
    g.add(tag);
    g.position.x = -1.8 + i * 1.2;
    group.add(g);
    bars.push(g);
  });
  return { rise() { bars.forEach((g, i) => { g.scale.y = 0.05; tween(380 + i * 220, (k) => (g.scale.y = 0.05 + 0.95 * k), ease.back); }); } };
}
