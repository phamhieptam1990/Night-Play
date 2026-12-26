/* Cảnh chung của sổ bài 6: xưởng ảnh tràn màn. */
import { built } from "../../core/kit-nha-may.js";
import { room, lamps, light } from "../world.js";

export function shop(ctx, { floor = 0 } = {}) {
  light(ctx.mat);
  room(ctx.b, 1, 48, floor);
  lamps(ctx.group, ctx.b, floor);
  return built;
}
const fx = (ctx, name, gap, make) => ctx.sound.fx(name, gap, make, 0.4);
export const sfx = {
  snap: (ctx) => fx(ctx, "snap", 80, ({ hiss }) => { hiss(0, 0.05, 0.14, "bandpass", 3000, 0, 2); hiss(0.09, 0.05, 0.11, "bandpass", 1400, 0, 2); }),
  press: (ctx) => fx(ctx, "press", 150, ({ tone, hiss }) => { tone(120, 0, 0.4, "sawtooth", 0.05, 60); hiss(0.25, 0.2, 0.14, "bandpass", 600, 200, 1); }),
  done: (ctx) => fx(ctx, "done", 200, ({ tone }) => [784, 988, 1175].forEach((f, i) => tone(f, i * 0.08, 0.4, "sine", 0.07))),
};
