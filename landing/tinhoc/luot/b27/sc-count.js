/* Cảnh 3: thiếu viên thì phễu đỏ, thừa viên thì văng ra; máy khựng với TypeError. */
import { base, chips, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly } from "../core/kit-nha-may.js";
import { CALLS } from "./levels.js";

export function countScene(env) {
  const s = base(env, { w: 3.75, x: -0.1, z0: -1, z1: 1.3, wall: 3 }), { mat, sfx } = env;
  const m = s.machine(fnMachine(mat, { name: "tong", params: ["a", "b", "c"], color: "#7ad66b", w: 2.8 }), -0.42, 0, -0.1);
  const said = fnTag(s.group, 0.34, "#a80f35").move(-0.42, 2.8, 0);
  const c = chips(["đủ 3", "thiếu 1", "thiếu 2", "thừa 1"].map((text, i) => ({ k: "call" + i, text, on: () => env.change("q", CALLS[i]) })), "Số viên thả vào");
  s.tools = c.el;
  s.box = [-1.95, -0.2, -0.7, 1.75, 3.0, 1.35];
  s.view = { yaw: 0.06, pitch: 0.34 };
  const seen = new Set();
  let balls = [];
  s.set = (p) => {
    const list = p.q.split(", ");
    s.bin.clear();
    said.set("");
    m.note("chờ lời gọi");
    m.lamp();
    [0, 1, 2].forEach((i) => m.mark(i));
    balls = list.map((v, i) => s.bin.make(v, i < 3 ? m.at(m.funnel(i)) : [1.35, 2.3, 0.2], { color: "#ffe08a" }));
    c.press((i) => CALLS[i] === p.q);
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const n = p.q.split(", ").length;
    env.line(2);
    await env.wait(300);
    if (!env.live(me)) return null;
    if (res.error) {
      sfx.off();
      m.note("TypeError", true);
      m.lamp("bad");
      m.shake(true);
      if (n < 3) {
        for (let i = n; i < 3; i++) m.mark(i, "bad");
        said.set(`phễu ${"abc".slice(n).split("").join(", ")} trống`);
      } else {
        said.set("thừa một viên");
        fly(balls[3], [1.3, 0.25, 1.15], 650, 0.5);
      }
    } else {
      for (let i = 0; i < 3; i++) {
        fly(balls[i], m.at(m.mouth(i)), 320, 0.15).then(() => s.bin.drop(balls[i]));
      }
      sfx.clack(1);
      m.shake();
      await env.wait(520);
      if (!env.live(me)) return null;
      env.line(1);
      const out = s.bin.make(res.output.trim(), m.at([m.W / 2, 0.7, 0.1]), { color: "#b9f6c9" });
      await fly(out, m.at(m.out), 440, 0.45);
      m.note("return 18");
      m.lamp("ok");
    }
    if (!env.live(me)) return null;
    env.line(-1);
    seen.add(n < 3 ? "less" : n > 3 ? "more" : "ok");
    const ok = seen.has("less") && seen.has("more");
    const cap = n < 3 ? "Thiếu đối số: TypeError." : n > 3 ? "Thừa đối số cũng TypeError." : "Đủ 3 đối số cho 3 tham số: ra 18.";
    return { ok, cap, out: res.error ? undefined : "in ra: " + res.output.trim() };
  };
  return s;
}
