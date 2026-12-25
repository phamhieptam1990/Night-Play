/* Cảnh 4: đối số là phép tính: nồi tính trên phễu ra một số rồi mới thả xuống. */
import { base, mesh, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly, squash, wait } from "../core/kit-nha-may.js";

export function exprScene(env) {
  const s = base(env, { w: 3.75, x: -0.1, z0: -1, z1: 1.3, wall: 3.2 }), { mat, sfx } = env;
  const m = s.machine(fnMachine(mat, { name: "gap", params: ["n"], color: "#ff85b3", w: 2.1 }), -0.35, 0, -0.1);
  const pot = mesh(mat, (b) => {
    b.torus(0, 0.3, 0, 0.6, 0.07, "#e9f4f2", { rx: Math.PI / 2 });
    b.cyl(0, 0.04, 0, 0.56, 0.4, 0.5, "#31a39a", { seg: 24 });
    b.cyl(0.95, 0.04, -0.1, 0.05, 0.05, 1.2, "#31535c", { rz: Math.PI / 2 });
  });
  pot.position.set(-0.35, 2.55, -0.1);
  s.group.add(pot);
  const label = fnTag(s.group, 0.28, "#0b5d57").move(0.95, 2.95, 0);
  const box = fnTag(s.group, 0.32, "#7a2f00").move(-1.55, 0.2, 0.95);
  s.hots.push({ key: "pot", label: "Gạt cần", at: [-0.35, 2.55, 0.4], size: 1.1, tap: () => env.play() });
  s.box = [-1.95, -0.2, -0.7, 1.75, 3.3, 0.9];
  s.view = { yaw: 0.08, pitch: 0.28 };
  let t = null;
  s.set = (p) => {
    s.bin.clear();
    label.set("tính trước");
    box.set(`x = ${p.x}`);
    m.note("chờ đối số");
    m.lamp();
    t = s.bin.make(p.e, [-0.35, 3.0, 0.1], { color: "#ffe08a" });
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const x = +p.x, val = p.e === "x + 1" ? x + 1 : p.e === "x * 3" ? x * 3 : 7;
    env.line(3);
    await fly(t, [-0.35, 2.85, 0.15], 300, 0.1);
    if (!env.live(me)) return null;
    sfx.tick();
    await squash(pot, 0.2, 480);
    if (!env.live(me)) return null;
    s.bin.drop(t);
    const v = s.bin.make(val, [-0.35, 2.85, 0.15], { color: "#ffd23f" });
    label.set(p.e === "7" ? "đã là số" : `${p.e} = ${val}`);
    sfx.clack(1);
    await wait(650);
    await fly(v, m.at(m.mouth(0)), 420, 0.1);
    if (!env.live(me)) return null;
    s.bin.drop(v);
    env.line(2);
    m.note(`n = ${val}`);
    m.lamp("run");
    m.shake();
    await env.wait(560);
    if (!env.live(me)) return null;
    const out = s.bin.make(res.output.trim(), m.at([m.W / 2, 0.7, 0.1]), { color: "#b9f6c9" });
    await fly(out, m.at(m.out), 440, 0.45);
    if (!env.live(me)) return null;
    env.line(-1);
    m.lamp("ok");
    return { ok: true, cap: p.e === "7" ? `Số 7 vào thẳng n: ra ${res.output.trim()}.` : `Tính ${p.e} = ${val} trước, rồi n = ${val}.` };
  };
  return s;
}
