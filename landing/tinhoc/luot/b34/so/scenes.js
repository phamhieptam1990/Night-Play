/* Cảnh nhỏ trong sổ bài 34: bảy đốt đèn, ba người ba vai, bốn lĩnh vực; mục lục là bốn tấm bảng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, tickTweens } from "../../core/kit-nha-may.js";
import { person } from "../../core/career-people.js";

const F = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";

function room(ctx) {
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  ctx.mat.uniforms.uAmb.value.setRGB(...(dark ? [0.62, 0.66, 0.82] : [0.77, 0.77, 0.78]));
  ctx.mat.uniforms.uSun.value.setRGB(...(dark ? [0.36, 0.34, 0.36] : [0.46, 0.42, 0.3]));
  ctx.group.add(built(ctx.mat, (b) => {
    b.box(0, -0.2, 0.2, 5.2, 0.28, 2.4, "#fff1cf", { r: 0.1 });
    b.box(0, -0.42, 0.2, 4.6, 0.2, 2.0, "#2fb6a8", { r: 0.06 });
  }));
  ctx.tick((dt) => tickTweens(dt));
}
const chip = (ctx, w, h, x, y, z, draw) => { const p = panel(w, h, draw, { px: 180 }); p.position.set(x, y, z); ctx.group.add(p); return p; };
function card(g, W, H, fill, lines, ink = "#14243f", size = 0.3) {
  g.fillStyle = fill;
  g.beginPath(); g.roundRect(5, 5, W - 10, H - 10, Math.min(W, H) * 0.2); g.fill();
  g.lineWidth = 9; g.strokeStyle = "#fff"; g.stroke();
  g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${H * size}px ${F}`;
  lines.forEach((s, i) => g.fillText(s, W / 2, H / 2 + (i - (lines.length - 1) / 2) * H * size * 1.2, W - 24));
}

export function chainScene(ctx) {
  room(ctx);
  const names = ["Khảo sát", "Phân tích", "Thiết kế", "Lập trình", "Kiểm thử", "Chuyển giao", "Bảo trì"];
  const at = [[-1.5, 4.0], [0.1, 4.45], [1.6, 3.6], [0.1, 2.7], [-1.5, 1.95], [0.0, 0.95], [1.6, 1.5]];
  ctx.group.add(built(ctx.mat, (b) => {
    for (let i = 0; i < 6; i++) {
      const [x0, y0] = at[i], [x1, y1] = at[i + 1];
      b.box((x0 + x1) / 2, (y0 + y1) / 2, -0.15, Math.hypot(x1 - x0, y1 - y0), 0.12, 0.1, "#2456a6", { r: 0.04, rz: Math.atan2(y1 - y0, x1 - x0) });
    }
  }));
  const beads = at.map(([x, y], i) => chip(ctx, 1.45, 0.8, x, y, i * 0.01, null));
  let cur = 0;
  const paint = () => beads.forEach((p, i) => {
    p.redraw((g, W, H) => card(g, W, H, i === cur ? "#ffcf5c" : i < cur ? "#d9ffe6" : "#e9eefc", [`${i + 1}`, names[i]], "#14243f", 0.29));
    p.scale.setScalar(i === cur ? 1.2 : 1);
  });
  return { box: [-2.45, -0.4, -0.3, 2.45, 5.0, 0.6], view: { yaw: 0.04, pitch: 0.1 }, set(v) { cur = v; paint(); } };
}

const TEAM = [
  { id: "dev", x: -1.6, look: { shirt: "#17a2ad", hair: "#2b2f55", extra: ["phones"] }, tag: ["Lập trình", "viên"], fill: "#0e7c86", traits: ["Cẩn thận", "tỉ mỉ"] },
  { id: "eng", x: 0, look: { shirt: "#8a5cf6", hair: "#5a2d52", style: "tail", extra: ["glasses"] }, tag: ["Kĩ sư", "phần mềm"], fill: "#6b3fc4", traits: ["Phân tích", "thiết kế"] },
  { id: "pm", x: 1.6, look: { shirt: "#ff8a3d", hair: "#31304f", extra: ["tie"] }, tag: ["Quản trị", "dự án"], fill: "#b4520a", traits: ["Tầm nhìn", "điều phối"] },
];
const trio = (showTraits) => (ctx) => {
  room(ctx);
  const people = TEAM.map((t) => {
    const p = person(ctx.mat, t.look);
    p.group.position.set(t.x, -0.06, 0.2);
    p.group.scale.setScalar(1.15);
    ctx.group.add(p.group);
    chip(ctx, 1.45, 0.8, t.x, 3.0, 0.4, (g, W, H) => card(g, W, H, t.fill, t.tag, "#fff", 0.3));
    return p;
  });
  const bubble = chip(ctx, 3.4, 1.1, 0, 4.25, 0.2, null);
  let on = null;
  const paint = () => {
    const t = TEAM.find((x) => x.id === on);
    bubble.visible = !!t;
    if (t) bubble.redraw((g, W, H) => card(g, W, H, "#fffaf0", showTraits ? t.traits : [t.tag.join(" ")], "#14243f", 0.3));
  };
  ctx.tick((dt, t) => people.forEach((p, i) => { p.tick(t, dt, ctx.reduce); p.group.scale.setScalar(TEAM[i].id === on ? 1.3 : 1.12); }));
  return {
    box: [-2.4, -0.4, 0, 2.4, 4.9, 0.6], view: { yaw: 0.04, pitch: 0.12 },
    spots: TEAM.map((t) => ({ key: t.id, v: t.id, at: [t.x, 1.2, 0.5], size: 1.3, label: t.tag.join(" ") })),
    set(v) { on = v; people.forEach((p, i) => p.mood(!v || TEAM[i].id === v ? "happy" : "think")); paint(); },
  };
};
export const roleScene = trio(false);
export const traitScene = trio(true);

export function jobScene(ctx) {
  room(ctx);
  const jobs = [["🌐", "Ứng dụng, web"], ["📱", "Di động, game"], ["🤖", "Trí tuệ nhân tạo"], ["🖥", "Quản trị hệ thống"]];
  const boards = jobs.map((j, i) => chip(ctx, 2.2, 1.75, i % 2 ? 1.18 : -1.18, i < 2 ? 3.7 : 1.7, 0, null));
  const me = person(ctx.mat, { shirt: "#ffcf3d", style: "spike", hair: "#2b2f55" });
  me.group.position.set(0, -0.06, 0.9);
  me.group.scale.setScalar(0.62);
  ctx.group.add(me.group);
  ctx.tick((dt, t) => me.tick(t, dt, ctx.reduce));
  return {
    box: [-2.4, -0.4, -0.2, 2.4, 4.7, 0.9], view: { yaw: 0.04, pitch: 0.1 },
    set(v) {
      me.mood("happy");
      boards.forEach((p, i) => {
        p.redraw((g, W, H) => {
          card(g, W, H, i === v ? "#ffcf5c" : "#e9eefc", [], "#14243f");
          g.fillStyle = "#14243f"; g.textAlign = "center"; g.textBaseline = "middle";
          g.font = `${H * 0.38}px ${F}`; g.fillText(jobs[i][0], W / 2, H * 0.36);
          g.font = `900 ${H * 0.16}px ${F}`; g.fillText(jobs[i][1], W / 2, H * 0.76, W - 26);
        });
        p.scale.setScalar(i === v ? 1.08 : 0.94);
      });
    },
  };
}

export function tocScene(ctx) {
  room(ctx);
  const cells = [], plates = [];
  for (let i = 0; i < 4; i++) {
    const x = i % 2 ? 1.2 : -1.2, y = i < 2 ? 3.3 : 1.1;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.95), new THREE.MeshBasicMaterial({ color: 0x174a9c }));
    m.position.set(x, y, 0);
    ctx.group.add(m);
    plates.push(m);
    cells.push({ at: [x, y, 0.04], w: 2.2, h: 1.95 });
  }
  let lit = new Set();
  const off = new THREE.Color("#174a9c"), on = new THREE.Color("#fff0c8");
  ctx.tick((dt) => plates.forEach((m, i) => m.material.color.lerp(lit.has(i) ? on : off, ctx.reduce ? 1 : Math.min(1, dt * 7))));
  return { box: [-2.4, -0.4, -0.1, 2.4, 4.4, 0.3], view: { yaw: 0, pitch: 0.06 }, cells, light(l) { lit = new Set(l); } };
}
