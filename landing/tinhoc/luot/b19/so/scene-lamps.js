/* Sổ: ngã ba đường (rẽ nhánh), hai đèn so sánh (True/False), ba đèn and/or/not và câu đề 1. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { makeBed, makeLamp, makeSky, mesh, tag } from "../world.js";
import { island, add, robotIn, player, sfx } from "./world.js";
import { SRC, QUIZ, source } from "./code.js";

/* ngã ba: hỏi "mưa?" rồi đi đúng một đường */
export function forkScene(ctx) {
  island(ctx, [-2, -2.4, 2, 2], 3);
  ctx.group.add(mesh(ctx.mat, (b) => {
    const road = (x, z, len, a) => b.box(x, -0.3, z, 0.5, 0.04, len, "#e8c995", { ry: a, r: 0.01 });
    road(0, 1.05, 1.5, 0); road(-0.6, -0.34, 1.85, 0.72); road(0.6, -0.34, 1.85, -0.72);
    /* mái hiên nghỉ mưa bên trái */
    for (const x of [-1.65, -0.85]) b.cyl(x, 0.05, -1.45, 0.05, 0.05, 0.75, "#8a5238", { seg: 6 });
    b.box(-1.25, 0.48, -1.45, 1.12, 0.1, 0.7, "#8a5cf6", { r: 0.04, glow: 0.2 });
    /* biển hỏi hình thoi ở ngã ba */
    b.cyl(0, 0.1, 0.2, 0.04, 0.05, 0.85, "#3c5a63", { seg: 6 });
    b.box(0, 0.78, 0.2, 0.62, 0.62, 0.08, "#ffd23f", { rz: Math.PI / 4, r: 0.06, glow: 0.35 });
  }));
  add(ctx, makeBed(ctx.group, ctx.mat, 1.25, -1.45, { dat: 30, w: 0.86 }));
  const sky = add(ctx, makeSky(ctx.group, ctx.mat, { y: 2.45, z: -1.6, s: 0.9 }));
  const ask = tag(ctx.group, 0.34).move(0, 1.55, 0.25);
  const yes = tag(ctx.group, 0.3).move(-1.2, 0.02, 0.05), no = tag(ctx.group, 0.3).move(1.2, 0.02, 0.05);
  yes.set("True"); no.set("False");
  const robot = robotIn(ctx, 0, 0.06, 1.55);
  const POS = { start: [0, 1.55], ask: [0, 0.75], yes: [-1.25, -0.9], no: [0.7, -0.95] };
  return {
    box: [-1.95, -0.5, -1.9, 1.95, 3.05, 1.8], view: { yaw: 0.05, pitch: 0.6 },
    set({ sky: w, at }, o) {
      sky.set(w);
      ask.set(at === "start" ? "mưa?" : at === "ask" ? "mưa?" : at === "yes" ? "mưa: True" : "mưa: False");
      const [x, z] = POS[at];
      if (o?.instant) { robot.put(x + 0.34, z - 0.26); return; }
      robot.go(x + 0.34, z - 0.26, { arc: 0.5, dur: 0.6 });
      if (at === "yes") sfx.yes(ctx); else if (at === "no") sfx.no(ctx); else sfx.roll(ctx);
    },
  };
}

/* hai đèn trả lời hai câu hỏi về số a */
export function boolScene(ctx) {
  island(ctx, [-2, -0.9, 2, 1.1], 7);
  const l = add(ctx, makeLamp(ctx.group, ctx.mat, -0.9, 0, { h: 1.35, r: 0.4, size: 0.34 }));
  const r = add(ctx, makeLamp(ctx.group, ctx.mat, 0.9, 0, { h: 1.35, r: 0.4, size: 0.34 }));
  r.name("a chẵn?");
  robotIn(ctx, 0, 0.06, 0.45);
  const play = player(ctx);
  return {
    box: [-1.6, -0.5, -0.6, 1.6, 3.15, 0.8], view: { yaw: 0.05, pitch: 0.22 },
    set(v, io) {
      l.name(`a ${v.op} 5?`);
      l.set(null); r.set(null);
      let n = 0;
      play.go(source(SRC.bool(), v), (s, instant) => {
        io.mark(s.line);
        if (s.act?.name === "print") {
          const t = s.act.text === "True";
          (n++ ? r : l).set(t);
          if (!instant) sfx[t ? "yes" : "no"](ctx);
          return 380;
        }
        return 150;
      }, ({ out }) => { io.mark(-1); io.out(`in ra <b>${out.replace("\n", "</b> và <b>")}</b>`); }, io.instant);
    },
  };
}

/* and, or, not trên hai đèn p, q và một đèn kết quả ở giữa */
export function logicScene(ctx) {
  island(ctx, [-2, -1, 2, 1.3], 11);
  const p = add(ctx, makeLamp(ctx.group, ctx.mat, -1.15, 0.2, { h: 0.55, r: 0.33, size: 0.34 }));
  const q = add(ctx, makeLamp(ctx.group, ctx.mat, 1.15, 0.2, { h: 0.55, r: 0.33, size: 0.34 }));
  const out = add(ctx, makeLamp(ctx.group, ctx.mat, 0, -0.45, { h: 1.75, r: 0.45, size: 0.36 }));
  p.name("5 > 3"); q.name("2 > 4");
  robotIn(ctx, 0, 0.06, 0.8, 0.8);
  let v = [true, false], op = "and";
  const calc = () => (op === "and" ? v[0] && v[1] : op === "or" ? v[0] || v[1] : !v[1]);
  const paint = (quiet) => {
    p.set(v[0]); q.set(v[1]);
    p.group.visible = op !== "not";
    out.name(op === "not" ? "not q" : `p ${op} q`);
    out.set(calc());
    if (!quiet) sfx[calc() ? "yes" : "no"](ctx);
  };
  const said = () => (op === "not" ? `not ${cap(v[1])} là ${cap(!v[1])}.` : `${cap(v[0])} ${op} ${cap(v[1])} là ${cap(calc())}.`);
  const cap = (b) => (b ? "True" : "False");
  let say = null;
  return {
    box: [-1.75, -0.5, -0.8, 1.75, 3.45, 1.1], view: { yaw: 0.05, pitch: 0.25 },
    spots: [
      { key: "p", v: "p", at: p.at, size: 0.9, label: "Đèn p, chạm để đổi True False", hint: true },
      { key: "q", v: "q", at: q.at, size: 0.9, label: "Đèn q, chạm để đổi True False" },
    ],
    set(id, o) {
      op = id || "and";
      say = o?.say || say;
      paint(o?.instant);
      if (id) say?.(said());
    },
    tap(k) {
      const i = k === "p" ? 0 : 1;
      if (op === "not" && !i) return null;
      v[i] = !v[i];
      paint();
      return said();
    },
  };
}

export function quizBool(ctx) {
  island(ctx, [-2, -0.9, 2, 1.1], 19);
  const l = add(ctx, makeLamp(ctx.group, ctx.mat, -0.9, 0, { h: 1.35, r: 0.4, size: 0.34 }));
  const r = add(ctx, makeLamp(ctx.group, ctx.mat, 0.9, 0, { h: 1.35, r: 0.4, size: 0.34 }));
  l.name("dòng 1"); r.name("dòng 2");
  robotIn(ctx, 0, 0.06, 0.45);
  const play = player(ctx);
  return {
    box: [-1.6, -0.5, -0.6, 1.6, 3.15, 0.8], view: { yaw: -0.08, pitch: 0.22 },
    set() { play.stop(); ctx.stopTimers(); l.set(null); r.set(null); },
    run(done) {
      l.set(null); r.set(null);
      let n = 0;
      play.go(QUIZ.quiz1.join("\n"), (s) => {
        if (s.act?.name !== "print") return 200;
        const t = s.act.text === "True";
        (n++ ? r : l).set(t);
        sfx[t ? "yes" : "no"](ctx);
        return 800;
      }, () => { sfx.done(ctx); done(); });
    },
  };
}
