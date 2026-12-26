/* Cảnh 3: thả viên vào phễu x, gạt cần: x nhận giá trị, thân chạy, viên mới chui ra ống. Sai số lượng thì máy khựng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, chips, mesh, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly, tween } from "../core/kit-nha-may.js";

export function callScene(env) {
  const s = base(env, { w: 3.75, x: -0.1, z0: -1, z1: 1.3, wall: 2.7 }), { mat, sfx } = env;
  const m = s.machine(fnMachine(mat, { name: "f", params: ["x"], color: "#ff9f43", w: 2.1 }), -0.35, 0, -0.1);
  const lever = new THREE.Group();
  lever.add(mesh(mat, (b) => { b.cyl(0, 0.35, 0, 0.05, 0.05, 0.7, "#31535c"); b.ball(0, 0.75, 0, 0.17, "#e0245e"); }));
  lever.position.set(-1.7, 0.6, 0.1);
  s.group.add(lever);
  s.group.add(mesh(mat, (b) => b.box(-1.7, 0.3, 0.1, 0.3, 0.6, 0.4, "#2f8f86", { r: 0.08 })));
  s.hots.push({ key: "lever", label: "Gạt cần", at: [-1.7, 1.25, 0.1], size: 0.9, hint: true, tap: () => env.play() });
  const said = fnTag(s.group, 0.34, "#7a2f00").move(0, 2.85, 0);
  const c = chips(["5", "3", "8", "", "5, 3"].map((v) => ({
    k: "a-" + (v || "0").replace(", ", ""), text: v === "" ? "không thả" : v === "5, 3" ? "hai viên" : "viên " + v, on: () => env.change("a", v),
  })), "Viên thả vào phễu");
  s.tools = c.el;
  s.box = [-1.95, -0.2, -0.7, 1.75, 2.9, 0.9];
  s.view = { yaw: 0.1, pitch: 0.3 };
  let balls = [];
  s.set = (p) => {
    s.bin.clear();
    said.set("");
    lever.rotation.x = 0;
    m.note("chờ lời gọi");
    m.lamp();
    const list = p.a ? p.a.split(", ") : [], to = m.at(m.funnel(0));
    balls = list.map((v, i) => {
      const at = [to[0] + (list.length > 1 ? (i ? 0.33 : -0.33) : 0), to[1] + 0.02, to[2]];
      const t = s.bin.make(v, [at[0], at[1] + 0.7, at[2]], { color: "#ffe08a" });
      fly(t, at, 360, 0.1);
      return t;
    });
    const i = ["5", "3", "8", "", "5, 3"].indexOf(p.a);
    c.press((k) => k === i);
  };
  s.run = async (p, res, me) => {
    s.set(p);
    await env.wait(420);
    if (!env.live(me)) return null;
    sfx.clack(1);
    await tween(280, (k) => (lever.rotation.x = k * 0.9));
    tween(400, (k) => (lever.rotation.x = 0.9 * (1 - k)));
    if (!env.live(me)) return null;
    env.line(2);
    if (res.error) {
      m.note("TypeError", true);
      m.lamp("bad");
      m.mark(0, "bad");
      m.shake(true);
      sfx.off();
      balls.forEach((t, i) => fly(t, [(i ? 0.9 : -0.4) + 0.1, 0.25, 1.0], 620, 0.9));
      await env.wait(700);
      m.mark(0);
      return env.live(me) ? { ok: false, cap: p.a ? "Máy khựng: chỉ có một phễu x." : "Máy khựng: thiếu đối số cho x." } : null;
    }
    const t = balls[0];
    await fly(t, m.at(m.mouth(0)), 340, 0.1);
    if (!env.live(me)) return null;
    s.bin.drop(t);
    m.lamp("run");
    m.note(`x = ${p.a}`);
    env.line(0);
    await env.wait(560);
    if (!env.live(me)) return null;
    env.line(1);
    m.shake();
    m.note(`return ${p.a * 2}`);
    await env.wait(560);
    if (!env.live(me)) return null;
    env.line(2);
    const out = s.bin.make(res.output.trim(), m.at([m.W / 2, 0.7, 0.1]), { color: "#b9f6c9" });
    await fly(out, m.at(m.out), 460, 0.45);
    if (!env.live(me)) return null;
    env.line(-1);
    m.lamp("ok");
    said.set(`y = ${res.output.trim()}`);
    return { ok: true, cap: `Gọi f(${p.a}): x = ${p.a}, nhận về ${res.output.trim()}.` };
  };
  return s;
}
