/* Tách họ tên: các chữ đứng trên sàn mang chỉ số; chạy mã thì ba chữ Họ, Đệm, Tên bay vào ba ngăn đúng như mã lấy. */
import { chips } from "../core/fn-room.js";
import { fly, textCrate } from "../core/kit-nha-may.js";
import { board, buddy } from "../core/order-kit.js";
import { hall } from "./hall.js";
import { GUESTS } from "./levels.js";

const SLOT = [["Họ", -1.3], ["Đệm", 0], ["Tên", 1.3]];

export function splitScene(env) {
  const s = hall(env), { mat, sfx } = env;
  const shown = SLOT.map(([name, x]) => {
    const t = board(mat, 1.22, 0.62, { frame: "#ffd23f" });
    t.group.position.set(x, 2.02, -0.35);
    s.group.add(t.group);
    return (value, state = "") => t.set([[(state === "ok" ? "✓ " : state === "bad" ? "✗ " : "") + name, state === "bad" ? "#a80f35" : "#0f766e", 0.8], [value || "?", "#123c34"]]);
  });
  const full = board(mat, 3.3, 0.46, { frame: "#6f5bd6" });
  full.group.position.set(0, 2.78, -0.5);
  s.group.add(full.group);
  const idx = board(mat, 3.6, 0.34, { frame: "#5a48bd", bg: "#2b2160", ink: "#ffffff", mono: true });
  idx.group.position.set(0, 0.16, 0.9);
  s.group.add(idx.group);
  const who = buddy(mat, { body: "#e0476c", hat: "#ffd23f" });
  who.group.position.set(1.72, 0, 0.25);
  who.group.scale.setScalar(0.62);
  s.group.add(who.group);
  const c = chips([{ k: "guest", text: "khách khác ▸", on: () => env.change("g", (env.p().g + 1) % GUESTS.length) }], "Đổi khách");
  s.tools = c.el;
  s.box = [-2.05, -0.3, -0.7, 2.05, 3.1, 1.1];
  s.view = { yaw: 0, pitch: 0.24 };
  let words = [], crates = [], at = [];
  s.set = (p) => {
    c.btns[0].textContent = `khách ${p.g + 1}/${GUESTS.length} ▸`;
    s.bin.clear();
    crates.forEach((t) => s.group.remove(t));
    words = GUESTS[p.g].split(" ");
    const w = Math.min(0.86, 3.5 / words.length - 0.06);
    at = words.map((_, i) => (i - (words.length - 1) / 2) * (w + 0.08));
    crates = words.map((t, i) => {
      const m = textCrate(mat, t, { w, h: 0.48, color: "#ffe08a" });
      m.position.set(at[i], 0.72, 0.35);
      s.group.add(m);
      return m;
    });
    full.set([[`ho_ten = "${GUESTS[p.g]}"`, "#2b2160"]]);
    idx.set([[words.map((_, i) => `t[${i}]`).join("   ")]]);
    shown.forEach((f) => f(""));
    who.mood("");
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const lines = res.output.trim().split("\n"), got = [null, null, null];
    for (let k = 0; k < 3; k++) {
      env.line([1, 3, 4][k]);
      await env.wait(120);
      if (!env.live(me)) return null;
      if (lines[k] === undefined) break;
      const text = lines[k].replace(/^[^:]+:\s?/, ""), list = text ? text.split(" ") : [];
      got[k] = text;
      list.forEach((word, j) => {
        const from = words.indexOf(word), t = s.bin.make(word, [at[from], 0.72, 0.36], { color: "#b9f6c9", w: 0.6, h: 0.34 });
        fly(t, [SLOT[k][1] + (j - (list.length - 1) / 2) * 0.5, 1.45 - (j % 2) * 0.12, 0], 420, 0.35);
      });
      sfx.tick();
      await env.wait(440);
      if (!env.live(me)) return null;
      shown[k](text || "(trống)");
    }
    const want = [words[0], words.slice(1, -1).join(" "), words.at(-1)];
    const wrong = [0, 1, 2].filter((k) => got[k] !== want[k]);
    for (let k = 0; k < 3; k++) if (got[k] !== null) shown[k](got[k] || "(trống)", got[k] === want[k] ? "ok" : "bad");
    env.line(-1);
    const out = res.error ? `<span class="err">${res.error.split(":")[0]}</span>` : "in ra: " + lines.join(" · ");
    if (wrong.length) {
      who.mood("bad");
      sfx.off();
      const name = SLOT[wrong[0]][0];
      return { ok: false, out, cap: res.error ? "Chỉ số vượt ra ngoài danh sách: IndexError." : `✗ Khách lắc đầu: ${name} chưa đúng.` };
    }
    who.mood("ok");
    sfx.win();
    const ok = words.length > 2;
    return { ok, out, cap: ok ? "✓ Đúng tên! Tên là phần tử cuối: t[-1]." : "✓ Đúng! Thử khách tên dài xem." };
  };
  return s;
}
