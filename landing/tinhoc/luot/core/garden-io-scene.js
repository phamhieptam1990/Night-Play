/* Khung một cảnh bài 16, 18: bãi cỏ + robot (của bài 19) + bảng lớn phía sau. Máy dọc cao thì bảng cao lên để lấp trời. */
import { base } from "../b19/sc-base.js";
import { makeBoard } from "./garden-io-board.js";

export { walk } from "../b19/sc-base.js";
export { makeBed, tag, mesh } from "../b19/world.js";

/* o: { seed, half (nửa bề rộng), front (mép trước), back, board: { y, h, w }, yaw, pitch, robot } */
export function scene(env, o = {}) {
  const half = o.half || 1.8, front = o.front || 1.35, back = o.back || -1.15;
  const s = base(env, { seed: o.seed, area: [-half, back, half, front], robot: o.robot || 0.8 });
  const b = o.board || {}, y = b.y ?? 0.78, h = b.h || 1.3;
  const board = makeBoard(s.group, env.mat, { w: b.w || half * 2 - 0.3, y, h, z: back + 0.2 });
  s.board = board;
  s.box = [-half, -0.55, back, half, board.top, front - 0.1];
  s.view = { yaw: o.yaw ?? 0.03, pitch: o.pitch ?? 0.42, lift: 0.14 };
  s.layout = (area) => {
    /* phần cao dư (so với khung ngang) dồn cho bảng: chữ to hơn, trời bớt trống */
    const extra = Math.max(0, Math.min(1, area.h / area.w - 0.78));
    board.size(h + extra * 1.15, y + extra * 0.25);
    s.box[4] = board.top;
  };
  return s;
}
