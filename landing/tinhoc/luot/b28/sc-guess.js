/* Cảnh 6: cắm cờ lên hộp t mà em đoán sẽ đổi, rồi chạy xem. Đoán trật thì thấy hộp khác đổi, cờ đứng trơ. */
import { scopeScene } from "./scene-kit.js";
import { OUT_AT, IN_AT } from "../core/scope-world.js";
import { GUESS } from "./levels.js";

export function guessScene(env) {
  const plant = (c) => () => env.change("c", c);
  const s = scopeScene(env, [
    { k: "c-out", text: "cờ: t ngoài", on: plant("out") },
    { k: "c-in", text: "cờ: t trong", on: plant("in") },
    { k: "next", text: "đề khác", on: () => { const p = env.p(); p.c = ""; env.change("r", (p.r + 1) % 3); env.say(`Đề ${p.r + 1}: hộp t nào sẽ đổi?`); } },
    { k: "ret", text: "return: đóng phòng", on: () => s.go() },
  ], "Cắm cờ");
  for (const [key, at, label] of [["flag-out", OUT_AT[0], "Cắm cờ hộp t ngoài"], ["flag-in", IN_AT[0], "Cắm cờ chỗ hộp t trong phòng"]])
    s.hots.push({ key, label, at: [at[0], at[1] + 0.45, at[2] + 0.25], size: 1.0, tap: plant(key === "flag-out" ? "out" : "in") });
  const show = (running) => {
    const [out, inn, next, close] = s.chips.btns;
    out.hidden = inn.hidden = next.hidden = running;
    close.hidden = !running;
  };
  s.set = (p) => {
    s.reset(3);
    show(false);
    s.chips.press((i) => (i === 0 && p.c === "out") || (i === 1 && p.c === "in"));
    s.world.put("out", "t", 10);
    s.world.ghost("t trong?");
    s.world.flag(p.c);
  };
  s.run = async (p, res, me) => {
    s.set(p);
    if (!p.c) return { ok: false, cap: "Cắm cờ đã: chạm một hộp t." };
    const { hit } = GUESS[p.r], right = p.c === hit;
    const done = await s.play(env.src(), me, async (st) => {
      if (st.act.name !== "return") return true;
      s.world.ghost("");
      env.say(hit === "out" ? "Tay với ra sửa hộp t ngoài!" : "Hộp t trong phòng đổi!");
      show(true);
      env.refit();
      await s.pause(3);
      return env.live(me);
    });
    if (!done) return null;
    show(false);
    const out = done.output.trim();
    const cap = right ? `Trúng cờ! Máy in ${out}.` : hit === "out" ? `Lệch cờ: t ngoài đổi, in ${out}.` : `Lệch cờ: chỉ t trong đổi, in ${out}.`;
    return { ok: right, cap, share: true };
  };
  return s;
}
