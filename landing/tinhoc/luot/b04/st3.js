/* Trạm 3: giữ nút đỏ bật cả tám (255); thêm một viên thì cả dãy đổ về 0, viên nhớ bay ra ngoài. */
import { built, wait, puffs, tween } from "../core/kit-nha-may.js";
import { beads, disc, screen, dome, bin, GOLD } from "./parts.js";

export function station3(ctx) {
  const { mat, group, snd, say } = ctx;
  const discs = Array.from({ length: 8 }, (_, bit) => { const d = disc(mat, 1 << bit, 0.44); group.add(d.group); return d; });
  const out = screen(3.9, 1.15);
  group.add(out);
  const all = dome(mat, "Giữ", "#ff5d6c"), one = dome(mat, "+1 viên", "#5fe0c8");
  group.add(all.group, one.group);
  const ball = beads(group, mat, 1, 0.24, GOLD);
  const boom = puffs(group, "#ffd08a", 30);
  let tall = true, busy = false, holding = 0, full = false, over = false;
  const spot = (bit) => (tall ? [(1.5 - (bit % 4)) * 1.13, bit > 3 ? 4.0 : 2.45] : [(3.5 - bit) * 1.06, 2.65]);
  const total = () => discs.reduce((s, d) => s + d.v * d.weight, 0);

  function paint() {
    const n = total();
    out.show([String(n), [bin(n, 8), "#8a3f00"]]);
    hots.forEach((h, i) => i < 8 && h.el.setAttribute("aria-pressed", String(!!discs[i].v)));
  }
  function flip(bit, v = !discs[bit].v) {
    discs[bit].set(v);
    discs[bit].bump();
    paint();
  }
  async function reach() {
    if (total() !== 255 || full) return;
    full = true;
    snd("good");
    out.pop();
    boom(0, tall ? 4.4 : 3.2, 0.6);
    say("255: lớn nhất của 8 bit. Giờ +1!");
    hots[9].el.classList.add("hint");
  }
  function tapDisc(bit) {
    if (busy) return;
    ctx.hint(false);
    flip(bit);
    snd(discs[bit].v ? "flip" : "unflip", bit);
    if (total() < 255) say(`Đang là ${total()}.`);
    reach();
  }
  /* giữ: mỗi nhịp bật một đĩa còn tắt, từ phải sang; thả tay thì dừng */
  async function hold(oneShot) {
    if (busy) return;
    const me = ++holding, alive = ctx.token();
    ctx.hint(false);
    all.down(true);
    for (let bit = 0; bit < 8; bit++) {
      if (discs[bit].v) continue;
      flip(bit, 1);
      snd("rise", bit);
      await wait(190);
      if (!alive() || (!oneShot && me !== holding)) break;
    }
    all.down(false);
    reach();
  }
  async function plus() {
    if (busy) return;
    busy = true;
    ctx.hint(false);
    one.press();
    const alive = ctx.token(), before = total();
    const [x0, y0] = spot(0);
    ball.set(0, x0, y0 + 2.2, 0.7);
    ball.to(0, x0, y0, 0.7, { ms: 380, up: 0 });
    snd("drop", 3);
    await wait(400);
    let bit = 0;
    for (; bit < 8 && alive(); bit++) {
      const was = discs[bit].v;
      flip(bit, !was);
      snd(was ? "carry" : "flip", bit);
      if (!was) break;
      const [x, y] = bit < 7 ? spot(bit + 1) : [spot(7)[0] - 1.1, spot(7)[1] + 0.4];
      ball.to(0, x, y, 0.7, { ms: 210, up: 0.5 });
      await wait(230);
    }
    if (!alive()) return (busy = false);
    if (before === 255) {
      snd("over");
      over = true;
      ball.to(0, -4.5, 7.6, 1.2, { ms: 900, up: 1.0, done: () => ball.hide(0) });
      say("Tràn! Viên nhớ bay mất, còn 0.");
      ctx.done();
      full = false;
      await wait(2300);
      if (alive()) say("8 bit chỉ chứa từ 0 đến 255.");
    } else {
      ball.hide(0);
      say(`${before} + 1 = ${total()}.`);
      reach();
    }
    busy = false;
  }
  const hots = discs.map((d, bit) => ctx.hot({ label: `Đĩa giá trị ${1 << bit}`, key: "d" + (1 << bit), at: [0, 0, 0.3], w: 0.98, h: 1.3, tap: () => tapDisc(bit) }));
  hots.push(ctx.hot({ label: "Giữ để bật cả tám đĩa", key: "all", at: [-1.2, 0.5, 0.6], w: 1.5, h: 1.25, tap: (e) => !e.detail && hold(true) }));
  hots.push(ctx.hot({ label: "Thêm một viên", key: "plus", at: [1.2, 0.5, 0.6], w: 1.5, h: 1.25, tap: plus }));
  const h8 = hots[8].el;
  h8.addEventListener("pointerdown", (e) => { h8.setPointerCapture(e.pointerId); hold(false); });
  for (const ev of ["pointerup", "pointercancel"]) h8.addEventListener(ev, () => { holding++; all.down(false); });
  return {
    title: "Tám đĩa, 255 viên", intro: "Giữ nút đỏ. Xem lên tới mấy!",
    box: (t) => (t ? [-2.35, 0, 0.3, 2.35, 6.3, 0.3] : [-4.3, 0.1, 0.3, 4.3, 5.1, 0.3]),
    hots,
    layout(t) {
      tall = t;
      discs.forEach((d, bit) => {
        const [x, y] = spot(bit);
        d.group.position.set(x, y, 0.2);
        hots[bit].at.splice(0, 3, x, y - 0.14, 0.3);
      });
      out.position.set(0, t ? 5.6 : 4.35, 0);
      all.group.position.set(-1.2, t ? 0.7 : 0.85, 0.5);
      one.group.position.set(1.2, t ? 0.7 : 0.85, 0.5);
      hots[8].at[1] = hots[9].at[1] = t ? 0.55 : 0.7;
    },
    enter() {
      busy = false; full = false; over = false; holding++;
      discs.forEach((d) => d.set(0, true));
      ball.hide(0);
      paint();
      hots[8].el.classList.add("hint");
    },
    leave() { holding++; },
    demo: { flip: tapDisc, all: () => hold(true), plus },
    get state() { return { n: total(), over, busy }; },
  };
}
