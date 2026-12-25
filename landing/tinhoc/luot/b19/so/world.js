/* Thế giới chung của sổ bài 19: đảo trạm tưới ban ngày, robot, tiếng riêng, và nhịp chạy mã (py.js). */
import { run } from "../../core/py.js";
import { makeRobot } from "../../core/garden-robot.js";
import { ground } from "../world.js";
import { HOST } from "../levels.js";

export function island(ctx, area, seed = 3) {
  ctx.mat.uniforms.uAmb.value.setRGB(0.74, 0.76, 0.78);
  ctx.mat.uniforms.uSun.value.setRGB(0.46, 0.43, 0.32);
  ground(ctx.group, ctx.mat, area, seed);
}
export function add(ctx, thing) { ctx.tick((dt, t) => thing.tick(dt, t)); return thing; }
export function robotIn(ctx, x, y, z, s = 0.86) {
  const r = makeRobot(ctx.group, ctx.mat, ctx.reduce);
  r.group.scale.setScalar(s);
  r.setHome(x, z);
  r.group.position.set(x, y, z);
  ctx.tick((dt) => r.tick(dt));
  return r;
}
/* chạy đúng mã đang hiện: on(bước, tức thì) trả số ms chờ trước bước kế; done({vars, out}) */
export function player(ctx) {
  let job = 0;
  return {
    stop: () => job++,
    go(src, on, done, instant) {
      const me = ++job, res = run(src, { host: HOST });
      let i = 0;
      const end = () => done?.({ vars: res.vars, out: res.output.trim(), error: res.error });
      if (instant) { res.trace.forEach((s) => on(s, true)); return end(); }
      const next = () => {
        if (me !== job) return;
        const s = res.trace[i++];
        if (!s) return end();
        ctx.later(on(s, false) ?? 200, next);
      };
      ctx.later(240, next);
    },
  };
}
const fx = (ctx, name, gap, make) => ctx.sound.fx(name, gap, make, 0.4);
export const sfx = {
  yes: (ctx) => fx(ctx, "yes", 70, ({ tone }) => { tone(988, 0, 0.2, "sine", 0.1); tone(1480, 0.05, 0.28, "sine", 0.05); }),
  no: (ctx) => fx(ctx, "no", 70, ({ tone }) => tone(330, 0, 0.2, "sine", 0.09, 220)),
  water: (ctx) => fx(ctx, "water", 70, ({ tone, hiss }) => { hiss(0, 0.24, 0.09, "bandpass", 2400, 900, 3); tone(1100, 0.06, 0.08, "sine", 0.04, 1600); }),
  roll: (ctx, k = 0) => fx(ctx, "roll", 60, ({ tone, hiss }) => { tone(240 + k * 50, 0, 0.14, "triangle", 0.07, 380 + k * 50); hiss(0, 0.1, 0.05, "bandpass", 800, 1200, 4); }),
  flag: (ctx) => fx(ctx, "flag", 70, ({ tone }) => { tone(523, 0, 0.12, "triangle", 0.09); tone(784, 0.07, 0.12, "triangle", 0.07); }),
  coin: (ctx, k = 0) => fx(ctx, "coin", 45, ({ tone }) => tone(1200 + k * 60, 0, 0.1, "square", 0.035)),
  pop: (ctx, k = 0) => fx(ctx, "pop", 45, ({ tone }) => tone(420 + k * 30, 0, 0.12, "sine", 0.11, 200 + k * 20)),
  leap: (ctx) => fx(ctx, "leap", 120, ({ tone }) => [784, 988, 1175].forEach((f, i) => tone(f, i * 0.08, 0.35, "triangle", 0.07))),
  done: (ctx) => fx(ctx, "done", 200, ({ tone }) => [784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.4, "sine", 0.07))),
};
