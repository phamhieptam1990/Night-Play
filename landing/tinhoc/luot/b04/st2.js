/* Trạm 2: đơn hàng 19 viên. Lật đĩa cho tới khi đòn cân nằm ngang. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, tween, wait, puffs, fly } from "../core/kit-nha-may.js";
import { beads, disc, screen, bin, GOLD, TEAL } from "./parts.js";

const W = [1, 2, 4, 8, 16], X = [1.9, 0.95, 0, -0.95, -1.9], ORDERS = [19, 26, 11, 30, 7];
const ARM = 1.45, PIVOT = 4.0, DROP = 1.55;

export function station2(ctx) {
  const { mat, group, snd, say } = ctx;
  const discs = W.map((w, i) => { const d = disc(mat, w, 0.4); d.group.position.set(X[i], 1.15, 0.5); group.add(d.group); return d; });
  group.add(built(mat, (b) => {
    b.cyl(0, PIVOT / 2 + 0.9, -0.3, 0.1, 0.16, PIVOT - 1.8, "#b9854a");
    b.box(0, 1.8, -0.3, 1.2, 0.18, 0.7, "#8a4a62", { r: 0.07 });
  }));
  const beam = built(mat, (b) => {
    b.box(0, 0, 0, ARM * 2 + 0.2, 0.14, 0.18, "#e9d3b0", { r: 0.06 });
    b.ball(0, 0, 0.12, 0.17, GOLD);
    for (const x of [-ARM, ARM]) b.ball(x, 0, 0, 0.11, "#d9a35a");
  });
  beam.position.set(0, PIVOT, -0.1);
  group.add(beam);
  const pans = [0, 1].map((k) => {
    const g = built(mat, (b) => {
      b.box(0, -DROP, 0, 1.95, 0.14, 0.8, k ? "#e9d3b0" : "#5fb8a8", { r: 0.06 });
      for (const x of [-0.93, 0.93]) b.cyl(x * 0.5, -DROP / 2, -0.2, 0.025, 0.025, DROP + 0.2, "#d9a35a", { rz: (x > 0 ? 1 : -1) * 0.29, seg: 6 });
    });
    group.add(g);
    return g;
  });
  const order = beads(group, mat, 30, 0.115, TEAL), mine = W.map((w) => beads(group, mat, w, 0.115, GOLD));
  const out = screen(3.7, 1.0);
  group.add(out);
  const spark = puffs(group, "#ffe27a", 26);
  let at = 0, angle = 0, goal = 0, solved = false;
  const need = () => ORDERS[at];
  const total = () => discs.reduce((s, d) => s + d.v * d.weight, 0);
  const end = (k) => [(k ? 1 : -1) * ARM * Math.cos(angle), PIVOT + (k ? 1 : -1) * ARM * Math.sin(angle)];
  /* chỗ viên thứ n trên đĩa cân: hàng 8 viên */
  const slot = (k, n) => { const [x, y] = end(k); return [x - 0.82 + (n % 8) * 0.234, y - DROP + 0.18 + Math.floor(n / 8) * 0.21, 0.15]; };
  function lay() {
    pans.forEach((p, k) => { const [x, y] = end(k); p.position.set(x, y, 0); });
    beam.rotation.z = angle;
    for (let n = 0; n < 30; n++) n < need() ? order.set(n, ...slot(0, n)) : order.hide(n);
    let n = 0;
    discs.forEach((d, i) => { for (let k = 0; k < d.weight; k++) d.v ? mine[i].set(k, ...slot(1, n++)) : mine[i].hide(k); });
  }
  function paint() {
    if (solved) out.show([[bin(total()) + " = " + total(), "#2a1030"], [`đơn ${need()} viên: đủ!`, "#0f6b55"]]);
    else out.show([`Đơn: ${need()}`, [`Cân: ${total()}`, "#8a3f00"]]);
    out.pop();
    hots.forEach((h, i) => h.el.setAttribute("aria-pressed", String(!!discs[i].v)));
  }
  function aim() { goal = Math.max(-0.2, Math.min(0.2, ((need() - total()) / need()) * 0.34)); }
  async function flip(i) {
    ctx.hint(false);
    discs[i].set(!discs[i].v);
    snd(discs[i].v ? "flip" : "unflip", i);
    if (discs[i].v) snd("pour", W[i]);
    solved = total() === need();
    aim();
    paint();
    const alive = ctx.token();
    if (solved) {
      say(`Cân bằng! ${need()} viên viết là ${bin(need())}.`);
      await wait(650);
      if (!alive() || !solved) return;
      snd("good");
      spark(0, PIVOT + 0.3, 0.6);
      ctx.done();
      ctx.actions([{ key: "order", text: "Đơn khác", fn: next }]);
    } else {
      ctx.actions([]);
      const d = total() - need();
      say(d > 0 ? `Bên phải nặng hơn ${d} viên.` : `Còn thiếu ${-d} viên.`);
    }
  }
  function next() {
    at = (at + 1) % ORDERS.length;
    solved = false;
    discs.forEach((d) => d.set(0, true));
    ctx.actions([]);
    snd("belt");
    aim();
    paint();
    say(`Đơn mới: ${need()} viên. Gói đi!`);
  }
  const hots = W.map((w, i) => ctx.hot({ label: `Đĩa giá trị ${w}: chạm để lật`, key: "d" + w, at: [X[i], 1.05, 0.6], w: 0.92, h: 1.3, tap: () => flip(i) }));
  return {
    title: "Đơn hàng 19 viên", intro: "Đơn 19 viên. Lật đĩa cho cân thăng bằng!",
    box: (t) => (t ? [-2.5, 0.25, 0.3, 2.5, 5.55, 0.3] : [-2.5, 0.25, 0.3, 6.3, 4.6, 0.3]),
    hots,
    layout(t) {
      out.position.set(t ? 0 : 4.45, t ? 4.95 : 2.6, t ? 0 : 0.2);
    },
    enter() {
      at = 0; solved = false;
      discs.forEach((d) => d.set(0, true));
      aim();
      angle = goal;
      lay();
      paint();
      hots[4].el.classList.add("hint");
    },
    tick(dt) {
      angle += (goal - angle) * Math.min(1, dt * 3.5);
      lay();
    },
    demo: { flip, next, set: (n) => W.forEach((w, i) => { if (!!(n & w) !== !!discs[i].v) flip(i); }) },
    get state() { return { n: total(), need: need(), solved }; },
  };
}
