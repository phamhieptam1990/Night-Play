/* Cân vũ trụ: chạm một hành tinh, ô cùng chỉ số i của hai dãy ten và g cùng sáng, cân hiện P = P0 · g / 9,8. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { chips, mesh } from "../core/fn-room.js";
import { panel, round, fit, tween } from "../core/kit-nha-may.js";
import { board } from "../core/order-kit.js";
import { hall } from "./hall.js";
import { PLANETS } from "./levels.js";

const G = [1.62, 3.711, 8.87, 24.79];
const X = [-1.38, -0.46, 0.46, 1.38];
const COL = ["#d7dbe6", "#ff7a45", "#ffd27a", "#c99a6b"];

export function weighScene(env) {
  const s = hall(env), { mat, sfx } = env;
  const rows = panel(3.9, 0.98, null, { px: 180 });
  rows.position.set(0, 2.1, -0.4);
  s.group.add(rows);
  const balls = X.map((x, i) => {
    const g = new THREE.Group();
    g.add(mesh(mat, (b) => {
      b.ball(0, 0, 0, [0.2, 0.25, 0.31, 0.39][i], COL[i]);
      if (i === 0) for (const [dx, dy] of [[-0.07, 0.06], [0.08, -0.04]]) b.ball(dx, dy, 0.17, 0.045, "#aab1c2");
      if (i === 3) for (const y of [-0.13, 0.08]) b.torus(0, y, 0, 0.37, 0.028, "#a66b45", { rx: Math.PI / 2 });
    }));
    g.position.set(x, 1.22, -0.1);
    s.group.add(g);
    s.hots.push({ key: "p" + i, label: PLANETS[i], at: [x, 1.22, 0], size: 0.92, hint: i === 0, tap: () => env.change("i", i) });
    return g;
  });
  s.group.add(mesh(mat, (b) => {
    b.cyl(0, 0.12, 0.5, 0.62, 0.74, 0.22, "#2fb5a8");
    b.cyl(0, 0.27, 0.5, 0.72, 0.72, 0.08, "#fff3c4");
  }));
  const weight = new THREE.Group();
  weight.add(mesh(mat, (b) => { b.box(0, 0.19, 0, 0.5, 0.36, 0.4, "#31535c", { r: 0.08 }); b.torus(0, 0.42, 0, 0.11, 0.03, "#31535c"); }));
  weight.position.set(0, 0.31, 0.5);
  s.group.add(weight);
  const dial = board(mat, 1.9, 0.56, { frame: "#ffd23f", bg: "#102a38", ink: "#8dffc4", mono: true });
  dial.group.position.set(0, 0.2, 1.22);
  s.group.add(dial.group);
  const c = chips([{ k: "shift", text: "g lệch một ô", on: () => env.change("s", env.p().s ? 0 : 1) }], "Thử làm lệch hai dãy");
  s.tools = c.el;
  s.box = [-2.0, -0.2, -0.6, 2.0, 2.65, 1.3];
  s.view = { yaw: 0, pitch: 0.28 };
  const seen = new Set();
  const table = (p, lit) => rows.redraw((g, W, H) => {
    const cw = (W - 8) / 4, list = p.s ? [...G.slice(1), G[0]] : G;
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * cw, on = lit && i === p.i;
      round(g, x + 4, 2, cw - 8, H * 0.47, 18, on ? "#ffd23f" : "#ffffff");
      round(g, x + 4, H * 0.51, cw - 8, H * 0.47, 18, on ? "#ffd23f" : "#e6e0ff");
      fit(g, ["Trăng", "Hỏa", "Kim", "Mộc"][i], x + cw / 2, H * 0.24, cw * 0.82, H * 0.27, "#21164f");
      fit(g, String(list[i]), x + cw / 2, H * 0.75, cw * 0.82, H * 0.27, "#21164f", 900, true);
      if (on) { g.strokeStyle = "#21164f"; g.lineWidth = 7; g.strokeRect(x + 6, 4, cw - 12, H - 8); }
    }
  });
  s.set = (p) => {
    table(p, false);
    c.press(() => !!p.s);
    c.btns[0].textContent = p.s ? "✓ xếp g thẳng lại" : "g lệch một ô";
    dial.set([["cân: ? N"]]);
    balls.forEach((b, i) => b.scale.setScalar(i === p.i ? 1.12 : 1));
    weight.scale.set(1, 1, 1);
  };
  s.run = async (p, res, me) => {
    s.set(p);
    env.line(3);
    sfx.tick();
    table(p, true);
    env.line(4);
    const P = res.output.trim().split(" ").pop(); /* giữ đúng chữ Python in: 81.0 */
    const push = Math.min(0.5, P / 2600);
    await tween(480, (k) => {
      weight.scale.set(1 + push * k, 1 - push * k, 1 + push * k);
      dial.set([[`${(P * k).toFixed(1)} N`]]);
    });
    if (!env.live(me)) return null;
    dial.set([[`${P} N`]]);
    env.line(-1);
    const out = "in ra: " + res.output.trim();
    if (p.s) {
      sfx.off();
      return { ok: false, out, cap: `✗ ${PLANETS[p.i]} mà ${P} N? g lệch ô: hai dãy phải cùng chỉ số.` };
    }
    seen.add(p.i);
    sfx.clack(1);
    const left = 4 - seen.size;
    return { ok: !left, out, cap: `✓ i = ${p.i}: ${PLANETS[p.i]}, cân ${P} N.` + (left && left < 4 ? ` Còn ${left} nơi.` : "") };
  };
  return s;
}
