/* Trạm 5: gõ phím khổng lồ, tám viên bi nhả ra: máy giữ mọi thứ bằng bit. */
import { panel, round, fit, squash, built } from "../core/kit-nha-may.js";
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { beads, dome, screen, INK } from "../b04/parts.js";
import { bits } from "./kit.js";

const KEYS = ["h", "i", "A"], R = 0.24, bx = (k) => (k - 3.5) * 0.57;

export function station5(ctx) {
  const { mat, group, snd, say } = ctx;
  const one = beads(group, mat, 8, R, "#ffd65a"), zero = beads(group, mat, 8, R, "#8a6a66");
  group.add(built(mat, (b) => {
    b.box(0, 2.25, 0.05, 4.8, 0.16, 0.9, "#c99a4e", { r: 0.06 });
    b.box(0, 3.9, -0.25, 1.5, 0.7, 0.7, "#2f8a72", { r: 0.2 });
  }));
  const marks = Array.from({ length: 8 }, (_, k) => { const p = panel(0.5, 0.55); p.position.set(bx(k), 1.82, 0.4); group.add(p); return p; });
  const keys = KEYS.map((ch) => { const d = dome(mat, ch, "#fff0d6", 0.62); group.add(d.group); return d; });
  const out = screen(4.2, 1.2);
  group.add(out);
  let typed = [], solved = false;
  const mark = (k, v) => marks[k].redraw((g, W, H) => {
    round(g, 0, 0, W, H, H * 0.3, v === "1" ? "#ffd65a" : "#2b1613");
    if (v !== undefined) fit(g, v, W / 2, H / 2 + 2, W * 0.8, H * 0.8, v === "1" ? INK : "#ffe6c8");
  });
  function press(i) {
    const ch = KEYS[i], code = bits(ch);
    ctx.hint(false);
    keys[i].press();
    snd("key");
    typed.push(ch);
    out.show([`phím "${ch}"`, [code, "#8a3f00"]]);
    out.pop();
    for (let k = 0; k < 8; k++) {
      const v = code[k], mine = v === "1" ? one : zero, other = v === "1" ? zero : one;
      other.hide(k);
      mine.set(k, 0, 3.85, 0.3, 0.4);
      mine.to(k, bx(k), 2.57, 0.25, { delay: k * 70, ms: 380, up: 0.3, k: 1, done: () => { mark(k, v); snd("bit", +v); squash(marks[k], 0.2); } });
      mark(k, undefined);
    }
    say(`Chữ ${ch} thành 8 bit: ${code}.`);
    if (!solved && new Set(typed).size >= 2) { solved = true; say("Mỗi kí tự là một dãy 8 bit!"); ctx.done(); }
  }
  const hots = KEYS.map((ch, i) => ctx.hot({ label: `Phím ${ch}`, key: "k" + i, at: [(i - 1) * 1.55, 0.6, 0.5], w: 1.4, h: 1.2, tap: () => press(i) }));
  return {
    title: "Phím gõ ra bit", intro: "Gõ một phím. Máy giữ lại cái gì?",
    box: (t) => (t ? [-2.45, 0, 0.3, 2.45, 5.95, 0.3] : [-2.45, 0, 0.3, 6.9, 4.3, 0.3]),
    hots,
    layout(t) {
      keys.forEach((d, i) => d.group.position.set((i - 1) * 1.55, 0.55, 0.4));
      out.position.set(t ? 0 : 4.7, t ? 5.25 : 2.4, 0);
    },
    enter() {
      typed = []; solved = false;
      for (let k = 0; k < 8; k++) { one.hide(k); zero.hide(k); mark(k, undefined); }
      out.show(["Bàn phím", ["chạm một phím", "#8a3f00"]]);
      hots[0].el.classList.add("hint");
    },
    demo: { press },
    get state() { return { typed: [...typed], solved }; },
  };
}
