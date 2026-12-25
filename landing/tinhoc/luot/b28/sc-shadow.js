/* Cảnh 2: gán t trong phòng làm mọc hộp t mới; hộp t ngoài sân không đổi. */
import { scopeScene } from "./scene-kit.js";

export function shadowScene(env) {
  const s = scopeScene(env, [{ k: "ret", text: "return: đóng phòng", on: () => s.go() }], "Đóng phòng");
  s.set = () => {
    s.reset(0);
    s.world.put("out", "t", 10);
  };
  s.run = async (p, res, me) => {
    s.set();
    const done = await s.play(env.src(), me, async (st) => {
      if (st.act.name !== "return") return true;
      env.say(`Hai hộp t: trong ${p.n + 1}, ngoài vẫn 10.`);
      await s.pause(0);
      return env.live(me);
    });
    if (!done) return null;
    return { ok: true, cap: `In ${p.n + 1} 10: t ngoài không đổi.` };
  };
  return s;
}
