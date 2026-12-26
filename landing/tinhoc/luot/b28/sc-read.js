/* Cảnh 3: hàm không gán t nên đọc t ngoài sân qua kính. Em chạm hộp t ngoài để nhìn. */
import { scopeScene } from "./scene-kit.js";
import { OUT_AT } from "../core/scope-world.js";

export function readScene(env) {
  let waiting = false;
  const look = () => {
    if (waiting) return s.go();
    env.say("Gọi g trước đã, rồi chạm hộp t.");
  };
  const s = scopeScene(env, [{ k: "look", text: "nhìn hộp t ngoài", on: look }], "Đọc qua kính");
  const spot = { key: "outer", label: "Hộp t ngoài sân", at: [OUT_AT[0][0], 0.45, OUT_AT[0][2] + 0.25], size: 1.0, tap: look };
  s.hots.push(spot);
  s.set = () => {
    waiting = false;
    s.reset();
    s.chips.btns[0].disabled = false;
    s.chips.btns[0].classList.remove("go");
    s.world.put("out", "t", 10);
  };
  s.run = async (p, res, me) => {
    s.set();
    const done = await s.play(env.src(), me, async (st) => {
      if (st.act.name !== "enter") return true;
      env.say("Phòng không có t. Chạm hộp t ngoài!");
      s.world.ghost("không có t");
      waiting = true;
      await s.pause(0);
      waiting = false;
      if (!env.live(me)) return false;
      env.line(2);
      env.say("Nhìn qua kính thấy t = 10!");
      await s.world.look("t", `t + ${p.k} = ${10 + p.k}`);
      await env.wait(900);
      s.world.ghost("");
      return env.live(me);
    });
    if (!done) return null;
    s.chips.btns[0].disabled = false;
    return { ok: true, cap: `Đọc qua kính: ra ${10 + p.k}, t vẫn 10.` };
  };
  return s;
}
