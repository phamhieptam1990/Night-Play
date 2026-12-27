/* Cảnh 5: một lần dùng máy: bật, chơi, cất, tắt. Chạm hình theo thứ tự, hình nhảy lên toa tàu; đủ bốn toa thì tàu chạy. */
import { shape, group } from "../core/world.js";
import { table } from "../core/models-things.js";
import { flat } from "../core/models-more.js";
import { powerIcon, star, drawing } from "../core/draw2d.js";

const card = (bg, paint) => (g, W, H) => {
  g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, W, H, W * 0.18); g.fill();
  paint(g, W, H);
};
const VIEC = [
  ["bat", "Bật máy", card("#c9f5d4", (g, W, H) => powerIcon(g, W, H, "#12a84e"))],
  ["choi", "Chơi", card("#ffe9a8", (g, W, H) => {
    star(g, W * 0.5, H * 0.52, W * 0.36, "#ff7a3d");
    g.fillStyle = "#17305c";
    for (const x of [0.42, 0.58]) { g.beginPath(); g.arc(W * x, H * 0.5, W * 0.035, 0, 7); g.fill(); }
    g.strokeStyle = "#17305c"; g.lineWidth = W * 0.035; g.beginPath(); g.arc(W * 0.5, H * 0.56, W * 0.08, 0.2, 2.9); g.stroke();
  })],
  ["catbai", "Cất bài", card("#d9ccff", (g, W, H) => {
    g.save(); g.translate(W * 0.28, H * 0.12); drawing(g, W * 0.44, H * 0.36, 1); g.restore();
    g.fillStyle = "#6a45d8"; g.fillRect(W * 0.18, H * 0.54, W * 0.64, H * 0.32);
    g.fillStyle = "#fff"; g.fillRect(W * 0.38, H * 0.62, W * 0.24, H * 0.09);
  })],
  ["tatmay", "Tắt máy", card("#2f3a6e", (g, W, H) => {
    g.fillStyle = "#ffe9a8"; g.beginPath(); g.arc(W * 0.46, H * 0.52, W * 0.26, 0, 7); g.fill();
    g.fillStyle = "#2f3a6e"; g.beginPath(); g.arc(W * 0.58, H * 0.43, W * 0.23, 0, 7); g.fill();
    star(g, W * 0.74, H * 0.24, W * 0.08, "#fff"); star(g, W * 0.82, H * 0.6, W * 0.05, "#fff");
  })],
];
const wagon = (c, engine) => group(shape((b) => {
  if (engine) {
    b.box(0, 0.36, 0, 0.62, 0.36, 0.55, c, { r: 0.12 });
    b.box(-0.14, 0.66, 0, 0.3, 0.34, 0.5, c, { r: 0.07 });
    b.cyl(0.17, 0.64, 0, 0.09, 0.07, 0.24, "#35436e");
    b.ball(0.32, 0.38, 0, 0.1, "#ffd23f", { glow: 0.7 });
  } else b.box(0, 0.33, 0, 0.66, 0.24, 0.55, c, { r: 0.08 });
  for (const x of [-0.2, 0.2]) b.cyl(x, 0.13, 0.27, 0.13, 0.13, 0.08, "#35436e", { rx: Math.PI / 2 });
  b.box(0.4, 0.26, 0, 0.14, 0.06, 0.08, "#35436e", { r: 0.02 });
}));

export function s5(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.9, -0.8, 1.75, 4.8, 1.6] : [-2.6, -0.5, -0.8, 2.6, 2.4, 1.4], { yaw: 0, pitch: tall ? 0.2 : 0.3, lift: tall ? 0.08 : 0.22 }, true);
  ctx.add(table(tall ? 3.8 : 5.4, 1.7), 0, 0, 0.3);
  const st = ctx.mem("s5", () => ({ n: 0, ran: false }));
  const train = ctx.add(group(), 0, 0, 0.75);
  train.add(shape((b) => { for (const z of [-0.22, 0.22]) b.box(0, 0.015, z, tall ? 3.7 : 5.2, 0.03, 0.05, "#8a93b5", { r: 0.01 }); }));
  const step = tall ? 0.72 : 0.95, x0 = -2 * step;
  const X = (i) => x0 + i * step;
  for (let i = 0; i < 5; i++) {
    const w = wagon(["#4cb2fa", "#3ec46d", "#ffc53d", "#a98bff", "#ff6f7f"][i], i === 4);
    w.position.x = X(i);
    w.scale.x = tall ? 0.9 : 1;
    train.add(w);
  }
  ctx.touch.add({ key: "doantau", obj: train, r: 1.2, box: [X(4) - X(0) + 0.6, 0.8], off: [0, 0.35, 0], label: "Đoàn tàu", bob: false, under: true,
    tap() { ctx.sfx.clack(false); ctx.squash(train, 0.12); } });
  const size = tall ? 1.0 : 0.8;
  /* bốn hình nằm lộn xộn */
  const AT = tall ? [[0.85, 4.0], [-0.85, 2.3], [-0.85, 4.0], [0.85, 2.3]] : [[0.65, 1.7], [-1.95, 1.7], [1.95, 1.7], [-0.65, 1.7]];
  const cards = VIEC.map(([key, label, draw], i) => {
    const c = group(flat(size, size, draw));
    ctx.add(c, AT[i][0], AT[i][1], 0.1);
    return { key, label, c };
  });
  const sit = (i) => [X(i), tall ? 0.8 : 0.45 + size * 0.5, 0.82];
  const small = tall ? 0.62 : 0.95;
  const go = async () => {
    ctx.say("tau");
    ctx.sfx.win();
    const all = [train, ...cards.map((c) => c.c)], from = all.map((o) => o.position.x);
    await ctx.tween(1500, (k) => all.forEach((o, i) => (o.position.x = from[i] + 6 * k)), (k) => k * k);
    if (!ctx.alive()) return;
    await ctx.tween(1200, (k) => all.forEach((o, i) => (o.position.x = from[i] - 6 * (1 - k))), ctx.ease.out);
    if (!ctx.alive()) return;
    st.ran = true;
    await ctx.voiceDone();
    ctx.done();
  };
  cards.forEach(({ key, label, c }, i) => {
    if (i < st.n) { c.position.set(...sit(i)); c.scale.setScalar(small); return; }
    ctx.touch.add({
      key, obj: c, r: size * 0.55, label,
      async tap() {
        if (i !== st.n) {
          ctx.say("chuaden");
          ctx.sfx.off();
          return ctx.tween(600, (k, raw) => (c.rotation.z = Math.sin(raw * Math.PI * 4) * (1 - raw) * 0.3), (k) => k);
        }
        st.n++;
        ctx.touch.off(key);
        ctx.say(key);
        ctx.sfx.clack(true);
        ctx.bit.mood("happy", 900);
        const last = st.n === 4;
        ctx.tween(500, (k) => c.scale.setScalar(1 - (1 - small) * k));
        await ctx.fly(c, sit(i), 500, 0.5);
        if (!last || !ctx.alive()) return;
        await ctx.voiceDone();
        go();
      },
    });
  });
  ctx.say("s5");
  if (st.n === 4 && !st.ran) ctx.later(300, go);
  ctx.touch.hint(() => st.n < 4 && [VIEC[st.n][0]]);
}
