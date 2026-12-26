/* Cảnh bảng chân trị: bốn ô cửa = bốn cách gạt p, q; bốn khối cổng để so AND, OR, XOR, NOT. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { drawWindow, WIN_W, WIN_H } from "../windows.js";
import { chip } from "../gates.js";
import { OPS } from "../logic.js";
import { room } from "./room.js";

const NAMES = ["AND", "OR", "XOR", "NOT"];
const ROWS = [[0, 0], [0, 1], [1, 0], [1, 1]];
const AT = [[-1.09, 5.25], [1.09, 5.25], [-1.09, 3.3], [1.09, 3.3]];
/* bốn khối cổng xếp 2 x 2 cho to, dễ chạm */
const CHIP = [[-1.05, 1.65], [1.05, 1.65], [-1.05, 0.55], [1.05, 0.55]];
const value = (op, a, b) => (op === "NOT" ? 1 - a : OPS[op](a, b));

export function tableScene(ctx) {
  room(ctx, { wall: "#3b3a78", floor: "#8a6a5c", trim: "#2c2758", seed: 11 });
  const wins = AT.map(([x, y]) => {
    const cv = document.createElement("canvas");
    cv.width = WIN_W; cv.height = WIN_H;
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.08, (2.08 * WIN_H) / WIN_W), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    mesh.position.set(x, y, -2.4);
    ctx.group.add(mesh);
    return { g: cv.getContext("2d"), tex, v: null };
  });
  const chips = NAMES.map((n, i) => {
    const c = chip({ group: ctx.group, mat: ctx.mat, actors: ctx.actors }, [...CHIP[i], -1.7], 1.85, 0.88);
    c.set(n);
    c.color("#4550a0");
    return c;
  });
  const paint = (w, i) => {
    const [a, b] = ROWS[i];
    drawWindow(w.g, { a, b, v: w.v, open: 1, sway: 0 });
    w.tex.needsUpdate = true;
  };
  let sel = null;
  ctx.tick((dt) => chips.forEach((c, i) => c.tick(dt, sel === NAMES[i] ? 0.22 : 0)));
  return {
    box: [-2.15, 0.05, -2.4, 2.15, 6.15, -1.7],
    view: { yaw: 0.03, pitch: 0.12 },
    spots: NAMES.map((n, i) => ({ key: n, v: n, at: [...CHIP[i], -1.5], size: 1.3, hint: !i, label: `Cổng ${n}` })),
    set(id) {
      sel = id;
      ctx.stopTimers();
      chips.forEach((c, i) => c.color(id === NAMES[i] ? "#ff9d2e" : "#4550a0"));
      wins.forEach((w, i) => { w.v = null; paint(w, i); });
      if (!id) return;
      let lit = 0;
      /* từng ô mở rèm, ô sáng đèn kêu một nốt cao dần, ô tối kêu thấp */
      ROWS.forEach(([a, b], i) => ctx.later(140 + i * 190, () => {
        const v = value(id, a, b);
        wins[i].v = v;
        paint(wins[i], i);
        if (v) ctx.sound.note(3 + lit++);
        else ctx.sound.bit(0);
      }));
    },
    why() {},
  };
}
