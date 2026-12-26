/* Trạm 1: cùng hai khối "2", hai máy cho hai đáp án. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { machine, textCrate, built, panel, fit, round, blob, fly, squash, tween, wait, ease, puffs } from "../core/kit-nha-may.js";

const BASE = 0.85;
export function station1(ctx) {
  const { mat, group, snd, say } = ctx;
  const M = [
    machine(mat, { color: "#ff9f43", ico: "plus", w: 1.85, h: 1.5 }),
    machine(mat, { color: "#4d94ff", ico: "aa", w: 1.85, h: 1.5 }),
  ];
  M[0].group.position.set(-1.2, BASE, -0.4);
  M[1].group.position.set(1.2, BASE, -0.4);
  group.add(built(mat, (b) => { for (const x of [-1.2, 1.2]) b.box(x, BASE / 2, -0.4, 2.1, BASE, 1.25, "#e9c58b", { r: 0.1 }); }));
  group.add(M[0].group, M[1].group);
  group.add(built(mat, (b) => {
    b.box(0, 0.12, 1.25, 2.3, 0.24, 0.8, "#2b4d56", { r: 0.12 });
    for (let i = -4; i <= 4; i++) b.box(i * 0.24, 0.25, 1.25, 0.05, 0.02, 0.7, "#8fb3b8");
  }));
  const signs = ["Số", "Chữ"].map((t, i) => {
    const s = panel(1.1, 0.34, (g, W, H) => { round(g, 0, 0, W, H, H / 2, "#fff6df"); fit(g, t, W / 2, H / 2, W * 0.9, H * 0.72, "#10323a"); });
    s.position.set(M[i].group.position.x, BASE + 3.02, 0);
    s.visible = false;
    group.add(s);
    return s;
  });
  const boom = puffs(group, "#ffe08a");
  let blocks = [], outs = [], busy = false, next = null, tried = [0, 0];
  const hots = M.map((m, i) => ctx.hot({
    label: i ? "Máy có chữ Aa: cho hai khối vào" : "Máy có dấu cộng: cho hai khối vào", key: "m" + i,
    at: [m.group.position.x, BASE + 1.0, 0.2], w: 1.85, h: 1.75, tap: () => feedIn(i),
  }));

  function drop() {
    blocks.forEach((b) => group.remove(b));
    blocks = [-1, 1].map((s, k) => {
      const c = textCrate(mat, "2", { w: 0.78, h: 0.78 });
      c.position.set(s * 0.52, 4.6 + k, 1.25);
      group.add(c);
      tween(460 + k * 160, (v) => (c.position.y = 4.6 + k - (3.97 + k) * v), (x) => x * x).then(() => { squash(c); snd("thud"); });
      return c;
    });
  }
  async function feedIn(i) {
    if (busy) return void (next = i); /* chạm sớm thì nhớ lại, làm ngay sau lượt này */
    busy = true;
    const alive = ctx.token(), m = M[i], x = m.group.position.x;
    ctx.hint(false);
    snd("belt");
    await Promise.all(blocks.map((b, k) => wait(k * 110).then(() => fly(b, [x, BASE + 2.0, -0.4], 480, 0.9))));
    if (!alive()) return;
    blocks.forEach((b) => (b.visible = false));
    m.shake();
    snd(i ? "vb" : "so");
    await wait(380);
    if (!alive()) return;
    m.print(i ? '"2"+"2" = "22"' : "2 + 2 = 4");
    boom(x, BASE + 2.0, 0.2);
    if (outs[i]) group.remove(outs[i]);
    const out = outs[i] = textCrate(mat, i ? "22" : "4", { w: 0.86, h: 0.7, color: i ? "#cfe2ff" : "#ffe0bd" });
    out.position.set(x, BASE + 0.8, 0.3);
    group.add(out);
    fly(out, [i ? 1.75 : -1.75, 0.37, 1.25], 420, 0.5).then(() => { squash(out); snd("pop"); });
    tried[i] = 1;
    signs[i].visible = true;
    if (tried[0] && tried[1]) {
      say("Cùng là 2, khác máy, khác đáp án!");
      await wait(2200);
      if (!alive()) return;
      say("Máy coi nó là gì: đó là KIỂU.");
      ctx.done();
    } else say(i ? "Máy chữ chỉ dán lại: ra 22!" : "Máy số cộng thật: 4.");
    await wait(500);
    if (!alive()) return;
    drop();
    await wait(600);
    busy = false;
    if (next !== null) { const k = next; next = null; return feedIn(k); }
    if (!tried[1 - i]) hots[1 - i].el.classList.add("hint");
  }
  return {
    title: "2 với 2 ra mấy?", intro: "2 với 2… ra mấy? Chạm một máy.",
    box: (tall) => (tall ? [-2.2, 0, -0.5, 2.2, BASE + 3.2, 1.6] : [-2.3, -0.1, 0.5, 2.3, 3.65, 0.5]),
    hots,
    /* màn ngang: nhãn Số/Chữ đeo ngay trên thân máy, khỏi chiếm thêm một tầng phía trên */
    layout(tall) {
      signs.forEach((s, i) => s.position.set(M[i].group.position.x, tall ? BASE + 3.02 : BASE + 0.45, tall ? 0 : 0.3));
    },
    enter() {
      busy = false;
      next = null;
      tried = [0, 0];
      outs.forEach((o) => o && group.remove(o));
      outs = [];
      M.forEach((m) => m.clear());
      signs.forEach((s) => (s.visible = false));
      hots.forEach((h, i) => h.el.classList.toggle("hint", i === 1));
      drop();
    },
    demo: { run: (i) => feedIn(i), show: (i, text) => { M[i].print(text); M[i].shake(); signs[i].visible = true; } },
  };
}
