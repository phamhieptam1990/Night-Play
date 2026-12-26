/* Cảnh 1: sáu máy bán sẵn trên hai kệ. Chạm máy: dữ liệu rơi vào, đồ ra khác. */
import { base, mesh, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly, wait } from "../core/kit-nha-may.js";
import { BUILTINS } from "./levels.js";

const SAY = {
  abs: (a, o) => `abs(${a}) ra ${o}: bỏ dấu âm.`, len: (a, o) => `len ra ${o}: đếm số phần tử.`,
  int: (a, o) => `int(${a}) ra ${o}: thành số nguyên.`, round: (a, o) => `round(${a}) ra ${o}: làm tròn.`,
  ord: (a, o) => `ord(${a}) ra ${o}: mã của kí tự.`, chr: (a, o) => `chr(${a}) ra ${o}: kí tự của mã.`,
};

export function builtinScene(env) {
  const s = base(env, { w: 4.7, z0: -1.25, z1: 1.15, wall: 3.5 }), { mat, sfx } = env;
  s.group.add(mesh(mat, (b) => {
    b.box(0, 1.68, -0.8, 4.5, 0.14, 0.75, "#2f8f86", { r: 0.05 });
    for (const x of [-2.1, 2.1]) b.box(x, 0.82, -0.8, 0.14, 1.6, 0.6, "#246f68", { r: 0.04 });
  }));
  const used = new Set();
  const list = Object.entries(BUILTINS).map(([name, def], i) => {
    const x = (i % 3 - 1) * 1.5, back = i < 3;
    const m = s.machine(fnMachine(mat, { name, params: [""], color: def.color, w: 1.5, pipe: false }), x, back ? 1.75 : 0, back ? -0.8 : 0.45, 0.86);
    m.title(name + "()");
    m.mark(0);
    s.hots.push({ key: "m-" + name, label: `Máy ${name}`, at: m.at([0, 0.95, 0.5]), size: 1.25, hint: !i, tap: () => {
      if (env.p().f === name) return env.play();
      env.change("f", name);
    } });
    return m;
  });
  const keys = Object.keys(BUILTINS);
  const big = fnTag(s.group, 0.36, "#7a2f00").move(0, 4.0, -0.6);
  s.box = [-2.3, -0.2, -0.9, 2.3, 4.2, 0.95];
  s.view = { yaw: 0.04, pitch: 0.24 };
  s.set = (p) => {
    s.bin.clear();
    big.set("");
    list.forEach((m, i) => { m.note(keys[i] === p.f ? p[p.f] : ""); m.lamp(keys[i] === p.f ? "run" : ""); });
  };
  s.run = async (p, res, me) => {
    const i = keys.indexOf(p.f), m = list[i], arg = p[p.f], out = res.output.trim(), dz = 0.05;
    s.bin.clear();
    const at = m.at(m.funnel(0));
    const t = s.bin.make(arg, [at[0], at[1] + 0.8, at[2] + dz], { color: "#ffe08a", h: 0.42 });
    env.line(0);
    await fly(t, m.at(m.mouth(0)), 420, 0.1);
    if (!env.live(me)) return null;
    s.bin.drop(t);
    sfx.clack(1);
    m.shake();
    await wait(300);
    if (!env.live(me)) return null;
    const r = s.bin.make(out, m.at([0, 0.5, 0.45]), { color: "#b9f6c9", h: 0.46 });
    await fly(r, m.at([0, 2.0, 0.35]), 440, 0.15);
    if (!env.live(me)) return null;
    env.line(-1);
    m.lamp("ok");
    used.add(p.f);
    big.set(`${p.f}(${arg}) → ${out}`);
    const ok = used.size >= 3;
    return { ok, cap: ok ? "Máy có sẵn: gọi tên là chạy!" : SAY[p.f](arg, out) };
  };
  return s;
}
