/* Cảnh 5: cắm thẻ global t thì không mọc hộp mới, tay robot luồn ra sửa hộp t ngoài sân. */
import { scopeScene } from "./scene-kit.js";

export function globalScene(env) {
  const s = scopeScene(env, [
    { k: "card", text: "cắm thẻ global t", on: () => { env.change("g", env.p().g ? 0 : 1); env.code.render(); } },
    { k: "ret", text: "return: đóng phòng", on: () => s.go() },
  ], "Thẻ global");
  s.set = (p) => {
    s.reset(1);
    s.chips.btns[0].textContent = p.g ? "rút thẻ global t" : "cắm thẻ global t";
    s.chips.press((i) => i === 0 && p.g);
    s.world.put("out", "t", 10);
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const done = await s.play(env.src(), me, async (st) => {
      if (st.act.name !== "return") return true;
      env.say(p.g ? "Tay với ra: hộp t ngoài thành 3." : "Hộp t mới mọc trong phòng.");
      await s.pause(1);
      return env.live(me);
    });
    if (!done) return null;
    return p.g ? { ok: true, cap: "Có global: in 3 3, t ngoài đổi." } : { ok: false, cap: "In 3 10. Cắm thẻ global t thử!" };
  };
  return s;
}
