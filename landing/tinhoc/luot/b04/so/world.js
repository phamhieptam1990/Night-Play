/* Cảnh chung của sổ bài 4: kho bi tràn màn, kệ lọ kéo gần lại. */
import { built } from "../../core/kit-nha-may.js";
import { room, lanterns, light } from "../world.js";

export function shop(ctx, { floor = 0 } = {}) {
  light(ctx.mat);
  room(ctx.b, 1, 48, floor, 4.6);
  lanterns(ctx.group, ctx.b, floor);
  return built;
}
/* tiếng của sổ: viên bi, dao, máy */
const fx = (ctx, name, gap, make) => ctx.sound.fx(name, gap, make, 0.4);
const marble = (tone, hiss, t, f, v = 0.09) => { tone(f, t, 0.1, "triangle", v, f * 0.86); hiss(t, 0.02, v * 0.6, "bandpass", f * 2.6, 0, 8); };
export const sfx = {
  marble: (ctx, k = 0) => fx(ctx, "marble", 50, ({ tone, hiss }) => marble(tone, hiss, 0, 900 + (k % 6) * 110, 0.11)),
  pour: (ctx, n = 6) => fx(ctx, "pour", 150, ({ tone, hiss }) => { for (let i = 0; i < Math.min(10, n); i++) marble(tone, hiss, i * 0.055, 850 + ((i * 263) % 700), 0.07); }),
  chop: (ctx) => fx(ctx, "chop", 120, ({ tone, hiss }) => { hiss(0, 0.16, 0.16, "bandpass", 3200, 600, 1.4); tone(150, 0.14, 0.12, "sine", 0.13, 60); }),
  burst: (ctx) => fx(ctx, "burst", 120, ({ tone, hiss }) => { hiss(0, 0.14, 0.13, "bandpass", 1800, 4200); tone(330, 0, 0.18, "triangle", 0.1, 880); }),
  over: (ctx) => fx(ctx, "over", 300, ({ tone, hiss }) => { tone(260, 0, 0.7, "sine", 0.09, 1500); hiss(0, 0.7, 0.09, "bandpass", 500, 3500, 2); }),
  done: (ctx) => fx(ctx, "done", 200, ({ tone }) => [784, 988, 1175].forEach((f, i) => tone(f, i * 0.08, 0.4, "sine", 0.07))),
};
