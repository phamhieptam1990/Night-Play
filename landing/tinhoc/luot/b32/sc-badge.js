/* Huy hiệu tốt nghiệp: gắn hai máy cũ (tách tên, cân Hỏa tinh) rồi in. Link đố: bạn đoán cân nặng trên Hỏa tinh. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { chips } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly, tween } from "../core/kit-nha-may.js";
import { board } from "../core/order-kit.js";
import { hall } from "./hall.js";
import { run } from "../core/py.js";
import { BADGE, BADGE_P0 } from "./levels.js";

/* đúng con số Python in ra (làm tròn kiểu Python), không tính lại bằng Math.round */
export const mars = (P0) => run(BADGE.join("\n").replace("{t}", "A").replace("{P0}", P0), { host: {} }).output.trim().split(" ").at(-2);

export function badgeScene(env) {
  const s = hall(env), { mat, sfx } = env;
  const make = (name, params, color, x) => s.machine(fnMachine(mat, { name, params, color, w: 1.95, pipe: false }), x, 0, -0.3, 0.82);
  const ms = [make("tach_ten", ["ho_ten"], "#ff7eb0", -0.95), make("can", ["P0"], "#22b8a6", 0.95)];
  const badge = board(mat, 3.2, 1.0, { frame: "#ffd23f", bg: "#fffaf0", ink: "#21164f" });
  badge.group.position.set(0, 2.45, -0.3);
  s.group.add(badge.group);
  const dare = env.dare, on = [false, false];
  let solved = false;
  const press = () => {};
  let paintChips = press;
  if (dare) {
    const P0 = dare.params.P0, list = BADGE_P0.map(mars);
    const c = chips(list.map((v, i) => ({ k: "guess" + i, text: v + " N", cls: "mono", on: () => {
      const ok = v === mars(env.p().P0);
      sfx[ok ? "win" : "off"]();
      c.press((j) => j === i);
      if (ok) { solved = true; badge.set([["✓ ĐOÁN TRÚNG"], [`${v} N trên Hỏa tinh`, "#0c6b3a", 1.2]]); env.say(`✓ Trúng phóc: ${v} N!`); env.done(); }
      else env.say(`✗ Chưa phải ${v} N. Nhẩm ${P0} × 3.711 / 9.8 xem.`);
    } })), "Em đoán cân nặng");
    s.tools = c.el;
  } else {
    const c = chips(["máy tách tên", "máy cân"].map((t, i) => ({ k: "part" + i, text: t, on: () => {
      on[i] = !on[i];
      sfx.clack(1);
      paintChips();
      ms[i].lamp(on[i] ? "ok" : "");
      ms[i].note(on[i] ? "✓ đã gắn" : "chưa gắn");
      if (on[i]) tween(360, (k, raw) => (ms[i].group.position.y = Math.sin(raw * Math.PI) * 0.3), (k) => k);
      env.say(on[0] && on[1] ? "✓ Đủ hai máy. Bấm ▶ in huy hiệu!" : on[0] || on[1] ? "Còn một máy nữa." : "Gắn hai máy đã.");
    } })), "Gắn máy vào dây chuyền");
    s.tools = c.el;
    paintChips = () => { c.press((i) => on[i]); c.btns.forEach((b, i) => (b.textContent = (on[i] ? "✓ " : "+ ") + ["máy tách tên", "máy cân"][i])); };
    paintChips();
  }
  s.box = [-1.95, -0.3, -0.7, 1.95, 3.0, 1.0];
  s.view = { yaw: 0, pitch: 0.26 };
  s.set = (p) => {
    s.bin.clear();
    ms.forEach((m, i) => {
      const fixed = !!dare || on[i];
      m.note(fixed ? "✓ đã gắn" : "chưa gắn");
      m.lamp(fixed ? "ok" : "");
    });
    badge.set([["HUY HIỆU TỐT NGHIỆP"], [dare && !solved ? "? N trên Hỏa tinh" : `${p.t} · P0 = ${p.P0} N`, "#5a48bd", 0.9]]);
  };
  s.run = async (p, res, me) => {
    s.set(p);
    if (!dare && !(on[0] && on[1])) {
      sfx.off();
      const i = on[0] ? 1 : 0;
      ms[i].shake(true);
      ms[i].lamp("bad");
      return { ok: false, out: "", cap: `✗ Thiếu ${i ? "máy cân" : "máy tách tên"}. Gắn vào đã.` };
    }
    const a = s.bin.make(p.t, ms[0].at([0, 2.3, 0.1]), { color: "#ffe08a" }), b = s.bin.make(p.P0, ms[1].at([0, 2.3, 0.1]), { color: "#ffe08a" });
    env.line(1);
    await Promise.all([fly(a, ms[0].at(ms[0].mouth(0)), 380, 0.2), fly(b, ms[1].at(ms[1].mouth(0)), 380, 0.2)]);
    if (!env.live(me)) return null;
    s.bin.drop(a);
    s.bin.drop(b);
    ms.forEach((m) => { m.shake(); m.lamp("run"); });
    sfx.clack(1);
    env.line(2);
    await env.wait(480);
    if (!env.live(me)) return null;
    ms.forEach((m) => m.lamp("ok"));
    env.line(3);
    const words = res.output.trim().split(" "), P = words.at(-2), ten = p.t.split(" ").at(-1);
    const hide = dare && !solved;
    const t = s.bin.make(hide ? "?" : ten, [0, 0.9, 0.5], { color: "#b9f6c9" });
    await fly(t, [0, 1.75, 0.1], 420, 0.3);
    if (!env.live(me)) return null;
    s.bin.drop(t);
    env.line(-1);
    if (hide) return { ok: false, out: "in ra: ???", cap: "Máy in xong. Em đoán cân trên Hỏa tinh?" };
    badge.set([[`★ ${ten}`, "#a80f35", 1.2], [`trên Hỏa tinh: ${P} N`, "#21164f"], ["Tốt nghiệp xưởng Python", "#5a48bd", 0.7]]);
    sfx.win();
    return { ok: true, share: !dare, out: "in ra: " + res.output.trim(), cap: `✓ Huy hiệu của ${ten}: ${P} N trên Hỏa tinh.` };
  };
  return s;
}
