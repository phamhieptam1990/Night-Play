/* Cảnh chung của sổ bài 1: trạm tin tràn màn. */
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
  flip: (ctx) => fx(ctx, "flip", 120, ({ tone, hiss }) => { hiss(0, 0.3, 0.12, "bandpass", 500, 2600, 1); tone(180, 0.28, 0.1, "sine", 0.1, 90); }),
  done: (ctx) => fx(ctx, "done", 200, ({ tone }) => [784, 988, 1175].forEach((f, i) => tone(f, i * 0.08, 0.4, "sine", 0.07))),
};
