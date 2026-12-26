/* Cảnh 6: máy riêng của em: đặt tên, chọn ruột, cho số vào. Link đố: bạn thả số đoán công thức. */
import { base, chips, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly } from "../core/kit-nha-may.js";
import { BODIES } from "./levels.js";

export function ownScene(env) {
  const s = base(env, { w: 3.75, x: -0.1, z0: -1, z1: 1.3, wall: 2.8 }), { mat, sfx } = env;
  const m = s.machine(fnMachine(mat, { name: "f", params: ["x"], color: "#ff85b3", w: 2.3 }), -0.35, 0, -0.1);
  const said = fnTag(s.group, 0.34, "#7a2f00").move(0, 2.95, 0);
  const dare = env.dare;
  let solved = false, log = [];
  if (dare) {
    const c = chips(BODIES.map((b, i) => ({ k: "guess" + i, text: b, cls: "mono", on: () => {
      const ok = b === env.p().b;
      sfx[ok ? "win" : "off"]();
      m.lamp(ok ? "ok" : "bad");
      m.shake(!ok);
      c.press((k) => k === i);
      if (ok) { solved = true; m.note("x → " + b); env.say(`Trúng phóc: return ${b}!`); env.done(); }
      else env.say(`Chưa phải ${b}. Thả thêm số khác.`);
    } })), "Em đoán ruột máy");
    s.tools = c.el;
  }
  s.box = [-1.75, -0.2, -0.7, 1.75, 3.0, 0.9];
  s.view = { yaw: 0.1, pitch: 0.3 };
  s.set = (p) => {
    s.bin.clear();
    said.set(log.slice(-3).join("   "));
    m.title(`${p.t}(x)`);
    m.note(dare && !solved ? "ruột: ???" : `return ${p.b}`);
    m.lamp();
    const to = m.at(m.funnel(0));
    const t = s.bin.make(p.n, [to[0], to[1], to[2]], { color: "#ffe08a" });
    t.userData.in = true;
    s.ball = t;
  };
  s.run = async (p, res, me) => {
    s.set(p);
    env.line(2);
    await fly(s.ball, m.at(m.mouth(0)), 380, 0.2);
    if (!env.live(me)) return null;
    s.bin.drop(s.ball);
    m.lamp("run");
    m.shake();
    sfx.clack(1);
    env.line(1);
    await env.wait(520);
    if (!env.live(me)) return null;
    const out = res.output.trim();
    const t = s.bin.make(out, m.at([m.W / 2, 0.7, 0.1]), { color: "#b9f6c9" });
    await fly(t, m.at(m.out), 460, 0.45);
    if (!env.live(me)) return null;
    env.line(-1);
    m.lamp("ok");
    if (!log.includes(`${p.n}→${out}`)) log.push(`${p.n}→${out}`);
    if (!dare) log = [`${p.n}→${out}`];
    said.set(log.slice(-3).join("   "));
    if (dare && !solved) return { ok: false, cap: `${p.n} vào, ${out} ra. Ruột máy là gì?` };
    return { ok: true, share: !dare, cap: `${p.t}(${p.n}) trả về ${out}.` };
  };
  return s;
}
