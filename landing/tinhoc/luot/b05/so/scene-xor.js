/* Cảnh trang XOR: đèn cầu thang, công tắc chân và đầu thang. */
import { makeBit, makeCat } from "../actors.js";
import { P, TAG, room, bigKnife, bigLamp, circuit, xray } from "./room.js";

export function xorScene(ctx) {
  room(ctx, { wall: "#e0a98c", floor: "#8f6e78", trim: "#6d4a70", spots: [[0.4, -1.8, 2.2, 0.8]], seed: 4 });
  const b = ctx.b;
  for (let i = 0; i < 9; i++) {
    const h = (i + 1) * 0.27, x = -0.95 + i * 0.3;
    b.box(x, h / 2, -1.95, 0.32, h, 0.9, "#c9925c", { r: 0.03 });
    b.box(x, h + 0.02, -1.95, 0.34, 0.06, 0.97, "#f0cfa0", { r: 0.02 });
  }
  b.box(2.35, 1.23, -1.95, 1.4, 2.45, 0.9, "#c9925c", { r: 0.05 });
  /* hai dây giữa bắt chéo như mạch thật */
  const A = [-1.3, 2.35], B = [1.3, 3.75], S = 0.55, K = 1.25 * 1.14, W = 0.3 * K, ax = A[0] + (S / 2) * K, bx = B[0] - (S / 2) * K;
  const lead = [P(-2.6, 0.6), P(-2.6, A[1]), P(A[0] - (S / 2) * K, A[1])];
  const tail = [P(B[0] + (S / 2) * K, B[1]), P(2.15, B[1]), P(2.15, 5.55), P(0, 5.55, -1.6)];
  const wires = [[1, 0], [0, 1]].map(([au, bu], k) =>
    ctx.wire([[...lead, P(ax, A[1] + (au ? W : -W)), P(bx, B[1] + (bu ? W : -W)), P(B[0] + (S / 2) * K, B[1])], tail], { count: 30 - k }));
  const sws = [bigKnife(ctx, ...A, { span: S, k: 1.25, two: true, angles: [-0.38, 0.38] }),
    bigKnife(ctx, ...B, { span: S, k: 1.25, two: true, dir: -1, angles: [-0.38, 0.38] })];
  const lamp = bigLamp(ctx, -0.25, 4.7, -1.6, { shade: "#e0607a", color: "#ffd9a0", k: 1.7 });
  ctx.label("p", A[0], 3.25, -2.2, TAG);
  ctx.label("q", B[0], 4.65, -2.2, TAG);
  const bit = makeBit(ctx, -1.8, 0, -0.55, 0.9);
  const cat = makeCat(ctx, 0.25, 1.36, -1.7, 0.75);
  const run = circuit(ctx, lamp, () => { bit.cheer(); ctx.sound.meow(); cat.go(0.25, 1.36, -1.7, { dur: 0.4, arc: 0.5 }); });
  const inside = xray(ctx, wires);
  let st = [0, 0];
  function set(v, { instant } = {}) {
    v.forEach((x, k) => {
      sws[k].set(x, instant);
      if (instant || x === st[k]) return;
      ctx.sound.clack(x);
      /* bước chân lên (xuống) thang: ba nốt */
      [0, 1, 2].forEach((i) => ctx.later(90 + i * 110, () => ctx.sound.note(k ? 2 + i * 2 : 6 - i * 2)));
      cat.go(k ? 0.85 : -0.35, k ? 1.9 : 0.82, -1.7, { dur: 0.5, arc: 0.5 });
    });
    st = [...v];
    const [a, c] = st, on = a ^ c, path = a ? 0 : 1;
    wires.forEach((w, k) => w.flow([c === k], k === path));
    wires[1 - path].meshes[1].mat.color.setHex(on ? 0xd99a3d : 0x4b5585);
    run(!!on, instant);
  }
  return {
    box: [-2.2, 0, -2.4, 2.2, 5.45, -0.8],
    view: { yaw: 0.08, pitch: 0.22 },
    spots: [A, B].map(([x, y], k) => ({ key: "pq"[k], v: k, at: [x, y, -2.1], size: 1.5, hint: !k, label: `Công tắc ${"pq"[k]}. Chạm để gạt` })),
    set,
    why: inside,
  };
}
