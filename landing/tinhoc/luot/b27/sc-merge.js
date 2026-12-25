/* Cảnh 6: gộp hai xâu xen kẽ: chữ của hai tên lần lượt chui qua máy thành "tên lai". */
import { base, mesh, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly, wait } from "../core/kit-nha-may.js";

export function mergeScene(env) {
  const s = base(env, { w: 4.6, z0: -1.1, z1: 1.7, wall: 3 }), { mat, sfx } = env;
  const m = s.machine(fnMachine(mat, { name: "tron", params: ["s1", "s2"], color: "#ff9f43", w: 2.3, pipe: false }), 0, 0.55, -0.6);
  s.group.add(mesh(mat, (b) => {
    b.box(0, 0.28, -0.6, 2.7, 0.56, 0.85, "#2f8f86", { r: 0.08 });
    b.box(0, 0.03, 0.9, 4.4, 0.08, 0.66, "#31535c", { r: 0.04 });
  }));
  const said = fnTag(s.group, 0.36, "#7a2f00").move(0, 0.1, 1.55);
  s.box = [-2.2, -0.15, -0.9, 2.2, 3.1, 1.6];
  s.view = { yaw: 0, pitch: 0.34 };
  let rows = [[], []];
  const COL = ["#ffd0dc", "#cfe8ff"];
  s.set = (p) => {
    s.bin.clear();
    said.set("");
    m.note("chờ hai xâu");
    m.lamp();
    rows = [p.u, p.v].map((name, r) => {
      const list = [...name], w = Math.min(0.36, 1.9 / list.length);
      return list.map((ch, i) => s.bin.make(ch, [(r ? 0.18 : -0.18 - w * list.length) + i * (w + 0.03) + w / 2, 2.85, -0.1], { color: COL[r], w, h: 0.44 }));
    });
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const out = [...res.output.trim()], n = Math.min(rows[0].length, rows[1].length), order = [];
    for (let i = 0; i < n; i++) order.push(rows[0][i], rows[1][i]);
    order.push(...rows[0].slice(n), ...rows[1].slice(n));
    const w = Math.min(0.42, 4.1 / out.length);
    env.line(6);
    for (let k = 0; k < order.length; k++) {
      const t = order[k];
      await fly(t, m.at(m.mouth(k % 2)), 190, 0.1);
      if (!env.live(me)) return null;
      env.line(k < n * 2 ? 4 : 5);
      m.shake();
      m.lamp("run");
      sfx.tick();
      await fly(t, [(k - (out.length - 1) / 2) * w, 0.32, 0.9], 260, 0.5);
      t.scale.x = Math.min(1, (w - 0.02) / Math.min(0.36, 1.9 / Math.max(p.u.length, p.v.length)));
      if (!env.live(me)) return null;
    }
    await wait(200);
    if (!env.live(me)) return null;
    env.line(-1);
    m.lamp("ok");
    m.note(res.output.trim());
    said.set(`tên lai: ${res.output.trim()}`);
    return { ok: true, share: true, cap: `${p.u} + ${p.v} = ${res.output.trim()}` };
  };
  return s;
}
