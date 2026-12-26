/* Thế giới chung của sổ bài 20: vườn ban ngày tràn màn, trình chạy mã (py.js) theo nhịp, và các tiếng riêng. */
import { run } from "../../core/py.js";
import { makeRobot } from "../../core/garden-robot.js";

export const AMB = [0.7, 0.72, 0.76], SUN = [0.45, 0.42, 0.34];

export function daylight(ctx) {
  ctx.mat.uniforms.uAmb.value.setRGB(...AMB);
  ctx.mat.uniforms.uSun.value.setRGB(...SUN);
}
/* bãi cỏ rộng có sọc, bụi cây, hoa dại, hàng rào xa: vật trang trí luôn nằm ngoài vùng |x| < keep */
export function lawn(ctx, { y = 0, keep = 3.1, back = -3.6, seed = 3 } = {}) {
  daylight(ctx);
  const b = ctx.b;
  b.grid(60, 60, 60, 60, "#86cf63", (u, v) => [u, y - 0.02, v, 0, 1, 0],
    (u) => 1 - 0.07 * (Math.floor((u + 40) / 1.1) % 2));
  let s = seed * 977 + 13;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) {
    const x = (rnd() - 0.5) * 30, z = (rnd() - 0.5) * 24;
    if (Math.abs(x) < keep && z > back) continue;
    /* cảnh dựng đứng: cây xa phía sau chỉ để hai bên cho vật chính đứng riêng */
    if (back < -6 && Math.abs(x) < keep) continue;
    if (i % 3 === 0) {
      b.cyl(x, y + 0.4, z, 0.1, 0.13, 0.8, "#8a5a3c", { seg: 6 });
      b.ball(x, y + 1.1, z, 0.55 + rnd() * 0.25, i % 2 ? "#3f9e55" : "#55b565", { seg: 9, seg2: 7 });
    } else if (i % 3 === 1) b.ball(x, y + 0.1, z, 0.32 + rnd() * 0.2, "#4fae57", { ky: 0.7, seg: 8, seg2: 6 });
    else for (let k = 0; k < 4; k++)
      b.ball(x + rnd() - 0.5, y + 0.08, z + rnd() - 0.5, 0.09, ["#ff5d8f", "#ffd23f", "#ffffff", "#8a5cf6"][(i + k) % 4], { glow: 0.3, seg: 6, seg2: 4 });
  }
  /* cỏ lún phún ngay quanh vật chính cho đỡ trống */
  for (let i = 0; i < 90; i++) {
    const x = (rnd() - 0.5) * 9, z = (rnd() - 0.5) * 11;
    b.cone(x, y + 0.05, z, 0.05, 0.14, "#5fb84a", { seg: 5 });
  }
}
/* chạy đúng mã đang hiện: on(bước, biến, chữ in ra, tức thì) trả số ms chờ trước bước kế */
export function player(ctx) {
  let job = 0;
  return {
    stop: () => job++,
    go(src, on, done, instant) {
      const me = ++job, res = run(src), vars = {};
      let i = 0, out = "";
      const step = () => {
        const s = res.trace[i++];
        if (!s) return null;
        Object.assign(vars, s.vars);
        const a = s.act;
        if (a?.name === "print") out += a.text + (a.end === "\n" ? " " : a.end);
        return on(s, vars, out, !!instant) ?? 90;
      };
      const end = () => done?.({ vars, out: out.trim(), error: res.error });
      if (instant) { while (step() !== null); return end(); }
      const next = () => {
        if (me !== job) return;
        const ms = step();
        if (ms === null) return end();
        ctx.later(ms, next);
      };
      ctx.later(260, next);
    },
  };
}
export function robotIn(ctx, parent = ctx.group, scale = 0.86) {
  const r = makeRobot(parent, ctx.mat, ctx.reduce);
  r.group.scale.setScalar(scale);
  ctx.tick((dt) => r.tick(dt));
  return r;
}

/* tiếng của vườn: mỗi trang một chất liệu riêng */
const fx = (ctx, name, gap, make) => ctx.sound.fx(name, gap, make, 0.4);
export const sfx = {
  hop: (ctx, k = 0) => fx(ctx, "hop", 60, ({ tone }) => tone(260 + k * 24, 0, 0.11, "triangle", 0.07, 520 + k * 40)),
  water: (ctx, k = 1) => fx(ctx, "water", 70, ({ tone, hiss }) => {
    hiss(0, 0.22, 0.09, "bandpass", 2400, 900, 3);
    for (let i = 0; i < 3; i++) tone(900 + k * 90 + i * 210, 0.04 + i * 0.05, 0.07, "sine", 0.035, 1500 + i * 200);
  }),
  stone: (ctx, k) => fx(ctx, "stone", 60, ({ tone, hiss }) => { tone(300 + k * 45, 0, 0.12, "sine", 0.11, 200 + k * 30); hiss(0, 0.04, 0.1, "highpass", 3000); }),
  rung: (ctx, k) => fx(ctx, "rung", 60, ({ tone }) => { tone(392 * 2 ** (k / 12), 0, 0.3, "sine", 0.09); tone(1568 * 2 ** (k / 12), 0, 0.09, "sine", 0.02); }),
  bird: (ctx, k = 0) => fx(ctx, "bird", 90, ({ tone }) => { const f = 1300 * 2 ** (k / 6); tone(f, 0, 0.1, "sine", 0.08, f * 1.5); tone(f * 1.33, 0.11, 0.16, "sine", 0.07, f); }),
  plop: (ctx, k) => fx(ctx, "plop", 55, ({ tone }) => tone(420 + k * 34, 0, 0.13, "sine", 0.12, 170 + k * 16)),
  wood: (ctx, k) => fx(ctx, "wood", 45, ({ tone, hiss }) => { tone(170 + k * 14, 0, 0.08, "square", 0.05, 120); hiss(0, 0.03, 0.09, "bandpass", 1700); }),
  bloom: (ctx, k) => fx(ctx, "bloom", 70, ({ tone }) => [0, 4, 7].forEach((n, i) => tone(523 * 2 ** ((n + k) / 12), i * 0.035, 0.28, "triangle", 0.045))),
  clink: (ctx, k) => fx(ctx, "clink", 90, ({ tone }) => { tone(1500 + k * 90, 0, 0.18, "triangle", 0.05); tone(2250 + k * 120, 0.02, 0.12, "sine", 0.025); }),
  blip: (ctx, k) => fx(ctx, "blip", 60, ({ tone }) => tone([659, 494, 880][k], 0, 0.14, "square", 0.035)),
  done: (ctx) => fx(ctx, "done", 200, ({ tone }) => [784, 988, 1175].forEach((f, i) => tone(f, i * 0.08, 0.4, "sine", 0.07))),
};
