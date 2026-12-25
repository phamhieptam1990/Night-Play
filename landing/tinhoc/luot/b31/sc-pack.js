/* Đóng gói: chọn một máy vừa ráp, cho số vào, xe chở đi. Link đố: bạn đoán máy trả về gì. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { chips } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly } from "../core/kit-nha-may.js";
import { board } from "../core/order-kit.js";
import { run } from "../core/py.js";
import { yard, truck } from "./yard.js";
import { MACHINES, TACH, UCLN, PACK_N } from "./levels.js";

export const answer = (m, n) => run((m === "tach" ? TACH : UCLN).join("\n").replace("{n}", n), { host: {} }).output.trim();
/* ba lựa chọn cho bạn đoán: đáp án thật và hai đáp án của số khác */
export function guesses(m, n) {
  const all = [...new Set([answer(m, n), ...PACK_N.map((x) => answer(m, x)), m === "tach" ? "[4, 4, 3]" : "2"])];
  const list = all.slice(0, 3), turn = (n + m.length) % 3;
  return [...list.slice(turn), ...list.slice(0, turn)];
}

export function packScene(env) {
  const s = yard(env, { w: 4.3 }), { mat, sfx } = env;
  const tk = board(mat, 3.4, 0.58, { frame: "#c2410c", bg: "#fffaf0", ink: "#5a2406" });
  tk.group.position.set(0, 2.78, -0.7);
  s.group.add(tk.group);
  const make = (name, params, color) => s.machine(fnMachine(mat, { name, params, color, w: 2.2 }), -0.65, 0, -0.15);
  const ms = { tach: make("tach", ["n"], "#ff9f43"), ucln: make("ucln", ["a", "b"], "#5ac8fa") };
  const car = truck(s, mat, { x: 1.45, z: 0.8, k: 0.75 });
  const dare = env.dare;
  let solved = false;
  if (dare) {
    const g = guesses(dare.params.m, dare.params.n);
    const c = chips(g.map((t, i) => ({ k: "guess" + i, text: t, cls: "mono", on: () => {
      const ok = t === answer(env.p().m, env.p().n);
      sfx[ok ? "win" : "off"]();
      c.press((k) => k === i);
      if (ok) { solved = true; ms[env.p().m].note("✓ " + t); env.say(`✓ Trúng phóc: máy trả về ${t}!`); env.done(); }
      else env.say(`✗ Chưa phải ${t}. Dò lại vòng while nhé.`);
    } })), "Em đoán kết quả");
    s.tools = c.el;
  } else {
    const c = chips(Object.entries(MACHINES).map(([k, v]) => ({ k: "m-" + k, text: "máy " + v, on: () => env.change("m", k) })), "Chọn máy");
    s.tools = c.el;
    s.press = (m) => c.press((i) => Object.keys(MACHINES)[i] === m);
  }
  s.box = [-2.0, -0.3, -0.8, 2.05, 3.1, 1.15];
  s.view = { yaw: 0.08, pitch: 0.28 };
  s.set = (p) => {
    s.bin.clear();
    /* kiện hàng lượt trước đang nằm trên xe (không còn thuộc s.group) thì gỡ */
    if (s.cargo) car.group.remove(s.cargo);
    s.cargo = null;
    car.home();
    s.press?.(p.m);
    for (const [k, m] of Object.entries(ms)) m.group.visible = k === p.m;
    const m = ms[p.m];
    m.note(dare && !solved ? "trả về ???" : "chờ hàng");
    m.lamp();
    tk.set([[`ĐƠN CỦA EM · ${MACHINES[p.m]}`]]);
    const vals = p.m === "tach" ? [p.n] : [p.n, 18];
    s.balls = vals.map((v, i) => s.bin.make(v, m.at(m.funnel(i)), { color: "#ffe08a" }));
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const m = ms[p.m];
    env.line(p.m === "tach" ? 9 : 4);
    await Promise.all(s.balls.map((t, i) => fly(t, m.at(m.mouth(i)), 380, 0.2)));
    if (!env.live(me)) return null;
    s.balls.forEach((t) => s.bin.drop(t));
    m.lamp("run");
    m.shake();
    sfx.clack(1);
    for (const i of p.m === "tach" ? [2, 3, 4, 5, 8] : [1, 2, 3]) {
      env.line(i);
      await env.wait(230);
      if (!env.live(me)) return null;
    }
    const out = res.output.trim();
    const hide = dare && !solved;
    const t = s.bin.make(hide ? "?" : out, m.at([m.W / 2, 0.7, 0.1]), { color: "#b9f6c9" });
    await fly(t, [car.group.position.x - 0.15, 0.62, car.group.position.z], 520, 0.6);
    if (!env.live(me)) return null;
    env.line(-1);
    m.lamp("ok");
    if (hide) return { ok: false, out: "kết quả: ???", cap: "Hàng đã đóng hộp. Em đoán máy trả về gì?" };
    m.note("✓ đã đóng gói");
    car.group.add((s.cargo = t));
    t.position.set(-0.3, 1.02, 0.12);
    await car.go(env);
    if (!env.live(me)) return null;
    return { ok: true, share: !dare, out: "in ra: " + out, cap: p.m === "tach" ? `tach(${p.n}) trả về ${out}.` : `ucln(${p.n}, 18) = ${out}. Gửi hàng!` };
  };
  return s;
}
