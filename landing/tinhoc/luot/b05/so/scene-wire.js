/* Cảnh mạch cổng: công tắc đầu vào ở dưới, khối cổng ở giữa, đèn trên cùng. Dùng cho "Biểu thức" và "Gặp trong đề 1". */
import { chip } from "../gates.js";
import { OPS } from "../logic.js";
import { P, TAG, room, bigKnife, bigLamp, pets } from "./room.js";

const calc = (op, a, b) => (op === "NOT" ? 1 - a : OPS[op](a, b));

/* spec: inputs [{id, x}], gates [{id, op, from:[..], at:[x,y]}] (theo thứ tự tính), lamp [x,y] */
function gateScene(ctx, spec) {
  room(ctx, { wall: spec.wall, floor: "#9a7a86", trim: "#474a86", seed: spec.seed });
  const IY = 1.8, pos = {}, val = {};
  spec.inputs.forEach((n) => (pos[n.id] = [n.x, IY + 0.4]));
  spec.gates.forEach((g) => (pos[g.id] = g.at));
  const edge = (from, to, dx = 0) => {
    const [x0, y0] = pos[from], [x1, y1] = to, mid = y1 - 0.55;
    return { from, w: ctx.wire([[P(x0, y0), P(x0, mid), P(x1 + dx, mid), P(x1 + dx, y1)]], { count: 9, speed: 2 }) };
  };
  const edges = [];
  spec.gates.forEach((g) => g.from.forEach((f, k) => edges.push(edge(f, g.at, g.from.length > 1 ? (k ? 0.25 : -0.25) : 0))));
  const last = spec.gates[spec.gates.length - 1];
  const [lx, ly] = spec.lamp;
  edges.push({ from: last.id, w: ctx.wire([[P(...last.at), P(lx, ly - 0.2)]], { count: 7, speed: 2 }) });
  const sws = spec.inputs.map((n) => bigKnife(ctx, n.x, IY, { span: 0.5, k: 1.0 }));
  spec.inputs.forEach((n) => ctx.label(n.id, n.x, IY - 0.66, -2.1, TAG));
  const chips = spec.gates.map((g) => {
    const c = chip({ group: ctx.group, mat: ctx.mat, actors: ctx.actors }, [g.at[0], g.at[1], -2.2], 1.15, 0.75);
    c.set(g.op);
    return c;
  });
  ctx.tick((dt) => chips.forEach((c) => c.tick(dt, 0)));
  const lamp = bigLamp(ctx, lx, ly, -1.9, { k: 1.6 });
  const cheer = pets(ctx, { bit: [-1.75, 0, -0.6], cat: [1.65, 0, -0.8], k: 0.68 });
  let job = 0, lit = 0;
  const paint = () => edges.forEach((e) => {
    e.w.flow([], !!val[e.from]);
    e.w.meshes[0].mat.color.setHex(val[e.from] ? 0xffb84a : 0x3d4682);
  });
  /* tính từ dưới lên, mỗi cổng một tiếng; đổi giữa chừng thì bỏ lượt cũ */
  function solve(input, instant, done) {
    const me = ++job;
    spec.inputs.forEach((n, i) => { val[n.id] = input[i]; sws[i].set(input[i], instant); });
    spec.gates.forEach((g) => delete val[g.id]);
    paint();
    const step = (i) => {
      const g = spec.gates[i];
      val[g.id] = calc(g.op, ...g.from.map((f) => val[f]));
      paint();
    };
    const finish = () => {
      const out = val[last.id];
      lamp.set(out);
      if (!instant) {
        if (out) { ctx.sound.ding(); cheer(); } else if (lit) ctx.sound.fade();
      }
      lit = out;
      done?.();
    };
    if (instant) { spec.gates.forEach((g, i) => step(i)); return finish(); }
    spec.gates.forEach((g, i) => ctx.later(220 + i * 330, () => { if (me === job) { step(i); ctx.sound.gate(i, val[g.id]); } }));
    ctx.later(260 + spec.gates.length * 330, () => me === job && finish());
    return undefined;
  }
  return { solve, val, box: [-2.1, 0.15, -2.4, 2.1, spec.top, -1.4], view: { yaw: 0.06, pitch: 0.18 } };
}

export function exprScene(ctx) {
  const s = gateScene(ctx, {
    wall: "#5f6db0", seed: 7, top: 5.75, lamp: [0.45, 5.15],
    inputs: [{ id: "A", x: -1.45 }, { id: "B", x: 0 }, { id: "C", x: 1.45 }],
    gates: [{ id: "G1", op: "AND", from: ["A", "B"], at: [-0.72, 3.25] }, { id: "G2", op: "OR", from: ["G1", "C"], at: [0.45, 4.25] }],
  });
  let st = [1, 0, 0];
  return {
    box: s.box, view: s.view,
    spots: [-1.45, 0, 1.45].map((x, k) => ({ key: "abc"[k], v: k, at: [x, 1.8, -2.1], size: 1.15, hint: k === 1, label: `Công tắc ${"ABC"[k]}. Chạm để gạt` })),
    set(v) { st = [...v]; s.solve(st, true); },
    tap(k) {
      st[k] ^= 1;
      ctx.sound.clack(st[k]);
      s.solve(st, false);
      const [a, b, c] = st, g = a & b;
      return `A AND B = ${g}, rồi ${g} OR ${c} = ${g | c}.`;
    },
    why() {},
  };
}

export function exam1Scene(ctx) {
  const s = gateScene(ctx, {
    wall: "#6f62a8", seed: 8, top: 5.75, lamp: [0, 5.15],
    inputs: [{ id: "p", x: -1.15 }, { id: "q", x: 1.15 }],
    gates: [{ id: "OR", op: "OR", from: ["p", "q"], at: [-0.95, 3.25] }, { id: "NOT", op: "NOT", from: ["q"], at: [1.15, 3.25] },
      { id: "AND", op: "AND", from: ["OR", "NOT"], at: [0, 4.25] }],
  });
  const rest = () => {
    ctx.stopTimers();
    s.solve([1, 0], true);
  };
  return { box: s.box, view: s.view, spots: [], set: rest, run: (done) => { ctx.sound.current(0.5); s.solve([1, 0], false, done); } };
}
