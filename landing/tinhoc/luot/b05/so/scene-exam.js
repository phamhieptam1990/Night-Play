/* Cảnh "Gặp trong đề 2": mạch (A AND B) OR C bằng cầu dao. */
import { P, TAG, room, bigKnife, bigLamp, source, circuit, pets } from "./room.js";

export function examScene(ctx) {
  room(ctx, { wall: "#b7a0d6", floor: "#b9896a", trim: "#55508c", spots: [[0, -1.9, 2.4, 0.7]], seed: 5 });
  source(ctx, -2.1, 2.6);
  const tail = [P(1.75, 2.6), P(2.1, 2.6), P(2.1, 5.3), P(0, 5.3, -1.7)];
  const top = ctx.wire([
    [P(-2.0, 2.6), P(-1.8, 2.6), P(-1.8, 3.3), P(-1.5, 3.3)],
    [P(-0.4, 3.3), P(0.4, 3.3)],
    [P(1.5, 3.3), P(1.75, 3.3), ...tail],
  ], { count: 36 });
  const bot = ctx.wire([[P(-2.0, 2.6), P(-1.8, 2.6), P(-1.8, 1.8), P(-0.55, 1.8)], [P(0.55, 1.8), P(1.75, 1.8), ...tail]], { count: 30 });
  const A = bigKnife(ctx, -0.95, 3.3, { span: 0.65, k: 1.1 });
  const B = bigKnife(ctx, 0.95, 3.3, { span: 0.65, k: 1.1 });
  const C = bigKnife(ctx, 0, 1.8, { span: 0.7, k: 1.1 });
  const lamp = bigLamp(ctx, 0, 4.45, -1.4, { k: 1.7 });
  ctx.label("A", -0.95, 2.66, -2.1, TAG);
  ctx.label("B", 0.95, 2.66, -2.1, TAG);
  ctx.label("C", 0, 1.14, -2.1, TAG);
  pets(ctx, { bit: [-1.85, 0, -0.6], cat: [1.6, 0, -0.9], k: 0.8 });
  const run = circuit(ctx, lamp);
  function rest() {
    ctx.stopTimers();
    A.set(1, true);
    B.set(0, true);
    C.set(0, true);
    top.flow([1, 0], false);
    bot.flow([0], false);
    run(false, true);
  }
  return {
    box: [-2.15, 0.2, -2.4, 2.15, 5.3, -0.9],
    view: { yaw: -0.1, pitch: 0.2 },
    spots: [],
    set: rest,
    /* chạy thử: điện tới chỗ B hở thì dồn lại, nhánh C cũng kẹt, đèn không sáng */
    run(done) {
      rest();
      ctx.sound.current(0.7);
      top.flow([1, 0]);
      ctx.later(750, () => { ctx.sound.clack(0); bot.flow([0]); });
      ctx.later(1600, () => { ctx.sound.fade(); done(); });
    },
  };
}
