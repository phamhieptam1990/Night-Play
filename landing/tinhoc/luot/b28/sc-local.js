/* Cảnh 1: gọi f thì phòng kính dựng lên, n và b nằm trong phòng; return thì phòng đóng, n và b biến mất. */
import { scopeScene } from "./scene-kit.js";

export function localScene(env) {
  const s = scopeScene(env, [{ k: "ret", text: "return: đóng phòng", on: () => s.go() }], "Đóng phòng");
  s.set = () => {
    s.reset(0);
    s.world.put("out", "t", 10);
  };
  s.run = async (p, res, me) => {
    s.set();
    const done = await s.play(env.src(), me, async (st) => {
      if (st.act.name !== "return") return true;
      env.say("Trong phòng có n và b. Bấm return!");
      env.refit();
      await s.pause(0);
      return env.live(me);
    });
    if (!done) return null;
    return { ok: true, cap: "Hàm xong: n và b biến mất, t còn." };
  };
  return s;
}
