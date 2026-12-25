/* Trạm 3: vứt bốn điểm vào cối xay, ra một thông tin. Ba bước: tiếp nhận, xử lí, đưa ra. */
import { fly, wait, machine, textCrate, puffs } from "../core/kit-nha-may.js";
import { screen } from "../b04/parts.js";
import { SCORES, avg, num, stepsLamp } from "./kit.js";

const X = [-1.68, -0.56, 0.56, 1.68];

export function station3(ctx) {
  const { mat, group, snd, say } = ctx;
  const m = machine(mat, { color: "#2f8a72", ico: "plus", w: 2.3, h: 1.7, screen: false });
  group.add(m.group);
  const crates = SCORES.map((v) => { const c = textCrate(mat, String(v), { w: 0.85, h: 0.85, color: "#ffe2b0" }); group.add(c); return c; });
  const out = screen(4.2, 1.15), steps = stepsLamp(4.5);
  group.add(out, steps);
  const spark = puffs(group, "#ffe27a", 30);
  let inside = [], busy = false, solved = false, at = { x: 0, y: 1.0 }, crateY = 3.55;
  async function drop(i) {
    if (inside.includes(i) || solved) return;
    inside.push(i);
    ctx.hint(false);
    hots[i].el.hidden = true;
    const c = crates[i], alive = ctx.token();
    snd("drop", i);
    await fly(c, [at.x, at.y + 2.1, 0], 460, 0.6);
    await fly(c, [at.x, at.y + 1.6, 0], 180, 0);
    if (!alive()) return;
    c.visible = false;
    m.shake();
    steps.show(1);
    out.show([inside.map((k) => SCORES[k]).join(", "), [`đã nhận ${inside.length}/4 điểm`, "#8a3f00"]]);
    say(inside.length < 4 ? "Máy nhận dữ liệu. Thả tiếp đi." : "Đủ bốn điểm. Máy đang xay…");
    if (inside.length < 4) return;
    busy = true;
    steps.show(2);
    snd("grind");
    m.shake();
    await wait(850);
    if (!alive()) return;
    m.shake();
    steps.show(3);
    solved = true;
    busy = false;
    out.show(["7,5 · học khá", ["(7 + 9 + 6 + 8) : 4", "#8a3f00"]]);
    out.pop();
    spark(at.x, at.y + 2.2, 0.6);
    snd("good");
    say("Số rời thành thông tin: em học khá!");
    ctx.done();
  }
  const hots = SCORES.map((v, i) => ctx.hot({ label: `Thả điểm ${v} vào máy`, key: "s" + i, at: [X[i], 3.55, 0.3], w: 1.05, h: 1.1, tap: () => drop(i) }));
  function reset() {
    inside = []; busy = false; solved = false;
    crates.forEach((c, i) => { c.visible = true; c.position.set(X[i], crateY, 0.1); hots[i].el.hidden = false; hots[i].at = [X[i], crateY, 0.3]; });
    steps.show(0);
    out.show(["Bốn điểm số", ["chạm để thả vào máy", "#8a3f00"]]);
  }
  return {
    title: "Cối xay điểm số", intro: "Thả bốn điểm vào máy. Ra cái gì?",
    box: (t) => (t ? [-2.35, 0, 0.3, 2.35, 6.0, 0.3] : [-2.35, 0, 0.3, 6.9, 4.4, 0.3]),
    hots,
    layout(t) {
      crateY = t ? 3.45 : 3.35;
      m.group.position.set(0, 0.32, 0);
      at = { x: 0, y: 0.32 };
      crates.forEach((c, i) => { if (!inside.includes(i)) c.position.set(X[i], crateY, 0.1); hots[i].at = [X[i], crateY, 0.3]; });
      out.position.set(t ? 0 : 4.7, t ? 4.75 : 2.7, 0);
      steps.position.set(t ? 0 : 4.7, t ? 5.7 : 1.55, 0);
    },
    enter() { reset(); hots[0].el.classList.add("hint"); },
    demo: { drop, reset },
    get state() { return { inside: inside.map((k) => SCORES[k]), solved, busy, avg: avg(SCORES), text: num(avg(SCORES)) }; },
  };
}
