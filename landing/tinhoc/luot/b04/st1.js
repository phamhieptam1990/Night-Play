/* Trạm 1: lật đĩa, đúng số bi ấy trong ống rơi xuống cân. Mỗi vị trí một giá trị. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, wait } from "../core/kit-nha-may.js";
import { beads, disc, screen, tube, GOLD, TEAL, PINK, BLUE } from "./parts.js";

const W = [1, 2, 4, 8], COLORS = [GOLD, TEAL, PINK, BLUE], X = [1.74, 0.58, -0.58, -1.74], R = 0.11;

export function station1(ctx) {
  const { mat, group, snd, say } = ctx;
  const discs = W.map((w, i) => { const d = disc(mat, w, 0.48); d.group.position.set(X[i], 2.55, 0.2); group.add(d.group); return d; });
  const tubes = W.map((w, i) => {
    const t = tube(0.17, w * 0.23 + 0.12);
    t.position.set(X[i], 3.3 + (w * 0.23 + 0.12) / 2, 0.2);
    group.add(t);
    return t;
  });
  const balls = W.map((w, i) => beads(group, mat, w, R, COLORS[i]));
  const pan = built(mat, (b) => {
    b.box(0, 0, 0.3, 3.9, 0.16, 1.0, "#e9d3b0", { r: 0.07 });
    for (const x of [-1.95, 1.95]) b.box(x, 0.18, 0.3, 0.14, 0.42, 1.0, "#d9a35a", { r: 0.05 });
    b.cyl(0, -0.22, 0.3, 0.2, 0.42, 0.3, "#b9854a", { seg: 18 });
  });
  group.add(pan);
  const out = screen(3.6, 0.95);
  group.add(out);
  let tall = true, tried = new Set(), told = false;
  const P = () => (tall ? [0, 0.45] : [4.6, 1.95]);
  const total = () => discs.reduce((s, d) => s + d.v * d.weight, 0);
  const home = (i, k) => [X[i], 3.45 + k * 0.23, 0.2];
  /* chỗ nằm trên cân: hàng 8 viên, chồng lên nhau theo thứ tự bit từ phải */
  function settle(instant, moved) {
    const [px, py] = P();
    let n = 0;
    discs.forEach((d, i) => {
      for (let k = 0; k < d.weight; k++) {
        const to = d.v ? [px - 1.52 + (n % 8) * 0.435, py + 0.2 + Math.floor(n / 8) * 0.34, 0.45] : home(i, k);
        if (d.v) n++;
        if (instant) balls[i].set(k, ...to);
        else if (i === moved) balls[i].to(k, ...to, { delay: k * 55, ms: 430, up: 0.35, done: () => snd(d.v ? "drop" : "tick", k) });
        else balls[i].to(k, ...to, { ms: 260, up: 0 });
      }
    });
  }
  function paint() {
    const on = discs.filter((d) => d.v).map((d) => d.weight);
    out.show([on.length ? on.join(" + ") + " = " + total() : "0 viên"]);
    out.pop();
    hots.forEach((h, i) => h.el.setAttribute("aria-pressed", String(!!discs[i].v)));
  }
  function visible() {
    const all = told;
    [2, 3].forEach((i) => {
      discs[i].group.visible = tubes[i].visible = all;
      balls[i].mesh.visible = all;
      hots[i].el.hidden = !all;
    });
  }
  async function flip(i) {
    if (!discs[i].group.visible) return;
    ctx.hint(false);
    discs[i].set(!discs[i].v);
    snd(discs[i].v ? "flip" : "unflip", i);
    settle(false, i);
    paint();
    tried.add(i);
    if (!told && tried.has(0) && tried.has(1)) {
      told = true;
      const alive = ctx.token();
      await wait(900);
      if (!alive()) return;
      visible();
      snd("grow");
      discs[2].bump(); discs[3].bump();
      say("Thêm đĩa mới: mỗi cái gấp đôi!");
      hots[2].el.classList.add("hint");
      return;
    }
    if (discs[i].v && i >= 2) {
      say(`Một đĩa này đáng ${W[i]} viên.`);
      ctx.done();
    } else if (!told) say(discs[i].v ? `Rơi ${W[i]} viên. Lật đĩa kia đi.` : "Lật về 0: bi quay lại ống.");
    else say(total() ? `Trên cân có ${total()} viên.` : "Cả bốn đĩa là 0: cân trống.");
  }
  const hots = W.map((w, i) => ctx.hot({ label: `Đĩa giá trị ${w}: chạm để lật`, key: "d" + w, at: [X[i], 2.5, 0.3], w: 1.05, h: 1.5, tap: () => flip(i) }));
  return {
    title: "Đĩa lật, bi rơi", intro: "Chạm một đĩa. Xem mấy viên rơi!",
    box: (t) => (t ? [-2.35, 0, 0.3, 2.35, 5.95, 0.3] : [-2.35, 1.4, 0.3, 6.7, 5.5, 0.3]),
    hots,
    layout(t) {
      tall = t;
      const [px, py] = P();
      pan.position.set(px, py, 0);
      out.position.set(t ? 0 : 4.6, t ? 5.5 : 4.3, t ? -0.2 : 0.2);
      settle(true);
    },
    enter() {
      tried = new Set(); told = false;
      discs.forEach((d) => d.set(0, true));
      visible();
      settle(true);
      paint();
      hots[0].el.classList.add("hint");
    },
    demo: { flip },
    get state() { return { n: total(), all: told }; },
  };
}
