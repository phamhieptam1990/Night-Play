/* Cảnh 1: ba phễu dán nhãn a, b, c. Viên thả vào theo thứ tự: nhãn là tham số, viên là đối số. */
import { base, chips, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly } from "../core/kit-nha-may.js";
import { BALLS } from "./levels.js";

export function nameScene(env) {
  const s = base(env, { w: 3.75, x: -0.1, z0: -1, z1: 1.3, wall: 3 }), { mat, sfx } = env;
  const m = s.machine(fnMachine(mat, { name: "tong", params: ["a", "b", "c"], color: "#5ac8fa", w: 2.8 }), -0.42, 0, -0.1);
  const top = fnTag(s.group, 0.3, "#04507a").move(-0.42, 2.95, 0), bot = fnTag(s.group, 0.3, "#7a2f00").move(-0.42, 2.55, 0.1);
  const said = fnTag(s.group, 0.32, "#123c34").move(0, -0.05, 1.45);
  const c = chips([...BALLS.map((v) => ({ k: "ball" + v, text: "viên " + v, on: () => {
    const list = env.p().q ? env.p().q.split(", ") : [];
    sfx.clack(1);
    env.change("q", [...(list.length < 3 ? list : []), v].join(", "));
    if (env.p().q.split(", ").length === 3) env.play();
  } })), { k: "ball-x", text: "Gỡ", on: () => env.change("q", "") }], "Viên thả vào phễu");
  s.tools = c.el;
  s.box = [-1.95, -0.2, -0.7, 1.75, 3.15, 0.9];
  s.view = { yaw: 0.06, pitch: 0.3 };
  let balls = [], count = 0;
  s.set = (p) => {
    const list = p.q ? p.q.split(", ") : [];
    s.bin.clear();
    said.set("");
    top.set(list.length ? "viên = đối số" : "");
    bot.set("");
    m.note("chờ đủ 3 viên");
    m.lamp();
    balls = list.map((v, i) => {
      const at = m.at(m.funnel(i)), t = s.bin.make(v, at, { color: "#ffe08a" });
      if (i === list.length - 1 && list.length !== count) { t.position.y += 0.7; fly(t, at, 340, 0.1); }
      return t;
    });
    count = list.length;
  };
  s.run = async (p, res, me) => {
    const list = p.q ? p.q.split(", ") : [];
    if (list.length < 3) return { ok: false, cap: "Thả đủ 3 viên đã." };
    s.set(p);
    await env.wait(500);
    if (!env.live(me)) return null;
    env.line(2);
    for (let i = 0; i < 3; i++) {
      await fly(balls[i], m.at(m.mouth(i)), 300, 0.1);
      if (!env.live(me)) return null;
      s.bin.drop(balls[i]);
      sfx.tick();
      m.note("abc".slice(0, i + 1).split("").map((n, k) => `${n}=${list[k]}`).join(" "));
    }
    top.set("a, b, c là tham số");
    bot.set(`${list.join(", ")} là đối số`);
    env.line(1);
    m.shake();
    m.lamp("run");
    await env.wait(560);
    if (!env.live(me)) return null;
    const out = s.bin.make(res.output.trim(), m.at([m.W / 2, 0.7, 0.1]), { color: "#b9f6c9" });
    await fly(out, m.at(m.out), 460, 0.45);
    if (!env.live(me)) return null;
    env.line(-1);
    m.lamp("ok");
    return { ok: true, cap: `Viên vào phễu theo thứ tự: ra ${res.output.trim()}.` };
  };
  return s;
}
