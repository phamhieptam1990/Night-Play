/* Trạm 5: cộng hai hàng bi 1011 và 110, từng cột từ phải sang trái. */
import { wait } from "../core/kit-nha-may.js";
import { adder, cx, Y, COLS, GX } from "./adder.js";
import { screen } from "./parts.js";

export function station5(ctx) {
  const { mat, group, snd, say } = ctx;
  const sum = adder(group, mat, "1011", "110");
  const out = screen(3.9, 0.95);
  group.add(out);
  const paint = () => {
    out.show(sum.done ? [["1011 + 110 = " + sum.result(), "#2a1030"], ["11 + 6 = 17", "#0f6b55"]]
      : ["1011 + 110", [`= ${sum.result() ? "…" + sum.result() : "?"}`, "#8a3f00"]]);
    out.pop();
  };
  async function tap(bit) {
    ctx.hint(false);
    if (sum.busy) return;
    if (sum.done) return void say("Xong rồi: 10001 là 17.");
    if (bit !== sum.at) {
      snd("tick");
      hots[sum.at].el.classList.add("hint");
      return void say("Cộng từ cột phải trước.");
    }
    const alive = ctx.token(), r = await sum.step(snd, alive);
    if (!r || !alive()) return;
    paint();
    if (sum.done) {
      snd("good");
      say("1011 + 110 = 10001. Tức 11 + 6 = 17.");
      ctx.done();
      ctx.actions([{ key: "again", text: "Cộng lại", fn: again }]);
      return;
    }
    say(r.total > 1 ? "Hai viên thành một, nhảy sang trái!" : `Cột này ra ${r.out}. Tiếp bên trái.`);
    await wait(100);
    if (alive()) hots[sum.at].el.classList.add("hint");
  }
  function again() {
    sum.reset();
    ctx.actions([]);
    paint();
    snd("pour", 6);
    say("Cộng lại: chạm cột sáng.");
    hots[0].el.classList.add("hint");
  }
  const hots = Array.from({ length: COLS }, (_, bit) => ctx.hot({ label: `Cột giá trị ${1 << bit}`, key: "col" + bit,
    at: [cx(bit), 2.6, 0.2], w: GX * 0.98, h: 3.9, tap: () => tap(bit) }));
  return {
    title: "Cộng bi", intro: "Cộng hai hàng bi. Chạm cột sáng bên phải.",
    box: (t) => (t ? [-2.55, 0.15, 0.1, 2.55, 6.05, 0.1] : [-2.6, 0.15, 0.1, 6.6, 5.0, 0.1]),
    hots,
    layout(t) {
      out.position.set(t ? 0 : 4.6, t ? 5.5 : 2.8, t ? 0 : 0.2);
    },
    enter() {
      sum.reset();
      paint();
      hots[0].el.classList.add("hint");
    },
    demo: { tap, next: () => tap(sum.at) },
    get state() { return { at: sum.at, done: sum.done, busy: sum.busy, result: sum.result() }; },
  };
}
