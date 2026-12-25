/* Trạm 4: rút bớt điểm khỏi máy: máy vẫn ra số, nhưng khác. Thiếu dữ liệu thì thông tin có thể sai. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { fly, machine, textCrate, built, squash } from "../core/kit-nha-may.js";
import { glow } from "../core/fx.js";
import { screen } from "../b04/parts.js";
import { SCORES, avg, num } from "./kit.js";

const X = [-1.68, -0.56, 0.56, 1.68];

export function station4(ctx) {
  const { mat, group, snd, say } = ctx;
  const m = machine(mat, { color: "#2f8a72", ico: "plus", w: 2.0, h: 1.3, screen: false });
  m.group.position.set(0, 0.2, -0.4);
  group.add(m.group);
  const crates = SCORES.map((v) => { const c = textCrate(mat, String(v), { w: 0.85, h: 0.85, color: "#ffe2b0" }); group.add(c); return c; });
  group.add(built(mat, (b) => b.box(0, 2.0, 0.1, 4.7, 0.14, 0.8, "#c99a4e", { r: 0.06 })));
  const lamp = new THREE.Group();
  lamp.add(built(mat, (b) => b.ball(0, 0, 0, 0.3, "#fff1c4", { glow: 1 })));
  const halo = glow(0xffd65a, 2.2, 0.8);
  lamp.add(halo);
  group.add(lamp);
  const out = screen(4.2, 1.2);
  group.add(out);
  let out2 = new Set(), solved = false, shake = 0;
  const left = () => SCORES.filter((v, i) => !out2.has(i));
  const Y = 2.55, AWAY = 0.55;
  function paint() {
    const l = left(), a = avg(l);
    if (a === null) out.show(["? ? ?", ["không xác định được", "#b3261e"]]);
    else out.show([`trung bình ${num(a)}`, [out2.size ? `thiếu ${out2.size} điểm: ${l.join(", ")}` : "đủ bốn điểm: học khá", out2.size ? "#b3261e" : "#0f6b55"]]);
    out.pop();
  }
  function toggle(i) {
    ctx.hint(false);
    const c = crates[i], was = out2.has(i);
    if (was) out2.delete(i); else out2.add(i);
    snd(was ? "drop" : "pull", i);
    fly(c, was ? [X[i], Y, 0.1] : [X[i], Y + AWAY + 0.35, 0.5], 380, 0.3);
    hots[i].el.setAttribute("aria-pressed", String(!was));
    squash(m.group, 0.08);
    paint();
    const a = avg(left());
    say(a === null ? "Không còn điểm nào: chẳng kết luận được." : !out2.size ? "Đủ điểm lại: 7,5." : `Máy vẫn ra ${num(a)}. Nhưng đâu phải cả sự thật!`);
    if (!solved && out2.size) { solved = true; ctx.done(); }
  }
  const hots = SCORES.map((v, i) => ctx.hot({ label: `Điểm ${v}: rút ra hoặc trả lại`, key: "r" + i, at: [X[i], 2.7, 0.3], w: 1.05, h: 1.4, tap: () => toggle(i) }));
  return {
    title: "Rút bớt dữ liệu", intro: "Rút một điểm ra khỏi máy thử.",
    box: (t) => (t ? [-2.45, 0, 0.3, 2.45, 5.9, 0.3] : [-2.45, 0, 0.3, 6.9, 4.4, 0.3]),
    hots,
    layout(t) {
      out.position.set(t ? 0 : 4.7, t ? 5.2 : 2.2, 0);
      lamp.position.set(t ? 0 : 4.7, t ? 4.15 : 3.6, 0);
    },
    tick(dt, t) {
      /* đèn lung lay khi dữ liệu thiếu */
      shake = out2.size && !ctx.reduce ? Math.sin(t * 9) * 0.5 + Math.sin(t * 23) * 0.3 : 0;
      halo.material.opacity = out2.size ? 0.35 + shake * 0.3 : 0.8;
      lamp.rotation.z = shake * 0.25;
    },
    enter() {
      out2 = new Set(); solved = false;
      crates.forEach((c, i) => { c.position.set(X[i], Y, 0.1); hots[i].el.setAttribute("aria-pressed", "false"); });
      paint();
      hots[1].el.classList.add("hint");
    },
    demo: { toggle },
    get state() { return { out: [...out2], avg: avg(left()), solved }; },
  };
}
