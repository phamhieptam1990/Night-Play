/* Cảnh 1: thả củ cải vào giỏ x (chạm hoặc kéo), cái mới đẩy cái cũ ra. Cảnh 2: tính vế phải trước rồi mới cất. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "../b19/sc-base.js";
import { makeBasket, makeRadish, mesh, tag } from "./world.js";
import { CROPS } from "./levels.js";

const SHELF = [-1.05, 0, 1.05];

export function varScene(env) {
  const s = base(env, { seed: 41, area: [-1.75, -1.45, 1.75, 1.45], robot: 0.8 }), { mat, sfx } = env;
  const basket = s.add(makeBasket(s.group, mat, 0, -0.75, { name: "x", r: 0.56, size: 0.4 }));
  const seat = [0, 0.42, -0.75], rest = (i) => [SHELF[i], 0.04, 0.95];
  s.group.add(mesh(mat, (b) => { for (const x of SHELF) b.cyl(x, -0.29, 0.95, 0.36, 0.38, 0.08, "#d9b074", { seg: 18 }); }));
  const crops = CROPS.map((v, i) => {
    const r = s.add(makeRadish(s.group, mat, env.reduce, { value: v }));
    r.put(...rest(i));
    return r;
  });
  s.home(-0.9, -0.55);
  s.box = [-1.55, -0.55, -1.2, 1.55, 1.3, 1.3];
  s.view = { yaw: 0.03, pitch: 0.78 };
  let held = -1;
  const used = new Set();
  const pick = (i) => { env.change("v", CROPS[i]); };
  let x0 = null, y0 = 0;
  s.hots.push(...CROPS.map((v, i) => ({
    key: "crop" + i, label: `Củ cải số ${v}, chạm hoặc kéo vào giỏ x`, at: () => crops[i].group.position.toArray(), size: 0.8, hint: i === 0,
    tap: () => pick(i),
    drag: (e) => {
      if (held === i) return;
      if (x0 === null) { x0 = e.clientX; y0 = e.clientY; return; }
      const u = env.unit(...rest(i)), [x, y, z] = rest(i);
      crops[i].put(x + (e.clientX - x0) / u, y - (e.clientY - y0) / u, z);
    },
    drop: (e, cancel) => {
      const up = x0 !== null && y0 - e.clientY > 30;
      x0 = null;
      if (held === i) return;
      if (up && !cancel) pick(i);
      else crops[i].fly(...rest(i), { arc: 0.2, dur: 0.25 });
    },
  })));
  s.set = () => {};
  s.enter = () => {
    held = -1;
    crops.forEach((c, i) => c.put(...rest(i)));
  };
  s.run = async (p, res, me) => {
    const i = CROPS.indexOf(p.v), old = held;
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.act?.name === "print") { sfx.yes(); s.robot.cheer(); return 300; }
      if (old === i) return 250;
      held = i;
      if (old >= 0) {
        sfx.swap();
        crops[old].fly(...rest(old), { arc: 1.3, spin: 1, dur: 0.7 });
      }
      crops[i].fly(...seat, { arc: 0.9, dur: 0.55 });
      await env.wait(520);
      if (!env.live(me)) return 0;
      sfx.roll(i);
      return 250;
    });
    if (!ok) return null;
    used.add(p.v);
    const two = used.size > 1;
    return { ok: two, cap: old >= 0 && old !== i ? `Củ ${CROPS[old]} văng ra. x chỉ giữ ${p.v}.` : `x = ${p.v}. Thử thả củ khác!` };
  };
  return s;
}

export function calcScene(env) {
  const s = base(env, { seed: 43, area: [-1.9, -1.45, 1.9, 1.2], robot: 0.72 }), { mat, sfx } = env;
  const X = [-1.0, 0.35], Y = [1.0, 0.35], M = [0, -0.85];
  s.add(makeBasket(s.group, mat, X[0], X[1], { name: "x" }));
  s.add(makeBasket(s.group, mat, Y[0], Y[1], { name: "y" }));
  s.group.add(mesh(mat, (b) => {
    b.box(M[0], 0.05, M[1], 1.25, 0.72, 0.6, "#39b6e8", { r: 0.12, glow: 0.2 });
    b.box(M[0], 0.45, M[1], 0.7, 0.1, 0.42, "#1f6f94", { r: 0.03 });
    for (const x of [-0.45, 0.45]) b.ball(M[0] + x, 0.28, M[1] + 0.31, 0.07, "#ffd23f", { glow: 0.8, seg: 8, seg2: 6 });
  }));
  const sum = tag(s.group, 0.42).move(M[0], 0.08, M[1] + 0.4);
  const xr = s.add(makeRadish(s.group, mat, env.reduce)), yr = s.add(makeRadish(s.group, mat, env.reduce)), tmp = s.add(makeRadish(s.group, mat, env.reduce));
  const atX = [X[0], 0.42, X[1]], atY = [Y[0], 0.42, Y[1]], atM = [M[0], 0.82, M[1]];
  s.home(-1.1, -0.75);
  s.box = [-1.6, -0.55, -1.2, 1.6, 1.45, 0.95];
  s.view = { yaw: 0.02, pitch: 0.55 };
  const reset = () => { xr.set(null); yr.set(null); tmp.set(null); sum.set("máy tính"); };
  s.set = reset;
  s.run = async (p, res, me) => {
    reset();
    /* lấy (một bản) giá trị của x vào máy, tính, rồi mang kết quả tới giỏ đích */
    const compute = async (op, n, target, at, take) => {
      const old = xr.value;
      tmp.set(old).put(...atX);
      if (take) xr.set(null);
      sfx.roll(1);
      await tmp.fly(...atM, { arc: 0.7 });
      if (!env.live(me)) return;
      const v = op === "*" ? old * n : old + n;
      sum.set(`${old} ${op === "*" ? "×" : "+"} ${n}`);
      sfx.meter(v % 12);
      await env.wait(520);
      if (!env.live(me)) return;
      tmp.set(v);
      sfx.yes();
      await env.wait(260);
      await tmp.fly(...at, { arc: 0.8 });
      if (!env.live(me)) return;
      tmp.set(null);
      target.set(v).put(...at);
    };
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.line === 0) { xr.set(p.v).put(X[0], 1.6, X[1]); sfx.roll(0); await xr.fly(...atX, { arc: 0.1 }); return 250; }
      if (st.line === 1) { s.robot.go(X[0] + 0.55, -0.25, { arc: 0.4 }); await compute("+", 1, yr, atY, false); return 250; }
      if (st.line === 2) { s.robot.go(0.3, -0.1, { arc: 0.4 }); await compute(p.op, p.n, xr, atX, true); return 250; }
      sfx.coin();
      return 300;
    });
    if (!ok) return null;
    s.robot.home();
    sum.set("xong");
    const x = p.op === "*" ? p.v * p.n : p.v + p.n;
    return { ok: true, cap: x === p.v ? `x vẫn ${x}: vế phải tính trước.` : `x cũ ${p.v}, x mới ${x}. y vẫn ${p.v + 1}.` };
  };
  return s;
}
