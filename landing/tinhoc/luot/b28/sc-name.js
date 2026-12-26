/* Cảnh 4: phòng đóng rồi, thò tay tìm a, b ở ngoài thì trống trơn (NameError). y giữ được giá trị hàm trả về. */
import { scopeScene } from "./scene-kit.js";

export function nameScene(env) {
  const pick = (v) => () => env.change("v", v);
  const s = scopeScene(env, [{ k: "v-b", text: "tìm b", on: pick("b") }, { k: "v-a", text: "tìm a", on: pick("a") }, { k: "v-y", text: "in y", on: pick("y") }], "In biến nào");
  s.set = (p) => {
    s.reset();
    s.chips.press((i) => i === ["b", "a", "y"].indexOf(p.v));
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const done = await s.play(env.src(), me);
    if (!done) return null;
    if (!done.error) return { ok: false, cap: "y ở ngoài nên in được 6. Thử tìm b!" };
    env.line(4);
    await s.world.grope(p.v);
    env.sfx.off();
    return env.live(me) ? { ok: true, cap: `NameError: ngoài sân không có ${p.v}.` } : null;
  };
  return s;
}
