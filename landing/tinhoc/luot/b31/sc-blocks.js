/* Ráp mã: bốn khối xáo vào bốn ô; chạy thật bằng py.js trên đống gạch: sai thì máy kẹt, chạy mãi hoặc giao sai. */
import { chips } from "../core/fn-room.js";
import { buddy } from "../core/order-kit.js";
import { run } from "../core/py.js";
import { yard, ticket, truck } from "./yard.js";
import { brickPile } from "./bricks.js";
import { BLOCKS, SHUFFLED, blockLines } from "./levels.js";

export function blockScene(env) {
  const s = yard(env, { w: 4.3 }), { mat, sfx } = env;
  const pile = brickPile(s, mat);
  const tk = ticket(s, mat, { y: 2.55, w: 3.5, h: 0.72 });
  const who = buddy(mat, { body: "#8a7cf6", hat: "#e0245e" });
  who.group.position.set(-1.78, 0, 0.85);
  who.group.scale.setScalar(0.72);
  s.group.add(who.group);
  const car = truck(s, mat, { x: 1.6, z: 0.95, k: 0.6 });
  s.box = [-2.0, -0.3, -0.8, 2.0, 2.95, 1.2];
  s.view = { yaw: -0.06, pitch: 0.24 };
  const put = (id) => () => {
    const l = env.p().l;
    if (l.includes(id) || l.length >= 4) return;
    sfx.clack(1);
    env.change("l", l + id);
  };
  const c = chips([
    ...SHUFFLED.map((id) => ({ k: "b-" + id, text: BLOCKS[id], cls: "mono", on: put(id) })),
    { k: "b-x", text: "Gỡ hết", on: () => env.change("l", "") },
  ], "Khối mã đã xáo");
  s.tools = c.el;
  s.set = (p) => {
    pile.set(100);
    car.home();
    who.mood("");
    tk.set([["ĐƠN 1 · máy tự tách"], [p.l.length < 4 ? `còn ${4 - p.l.length} ô trống` : "bấm ▶ để chạy", "#0c5c46", 1.2]]);
    c.btns.forEach((b, i) => { if (i < 4) b.disabled = p.l.includes(SHUFFLED[i]); });
  };
  s.run = async (p, res, me) => {
    s.set(p);
    if (p.l.length < 4) return { ok: false, out: "", cap: "Còn ô trống: chạm thêm khối." };
    const r = run(blockLines(p.l).join("\n"), { host: {}, maxSteps: 120 });
    const fail = (head, cap, out) => {
      who.mood("bad");
      sfx.off();
      tk.set([[head, "#a80f35"], ["khách chưa nhận", "#a80f35"]]);
      return { ok: false, cap, out };
    };
    if (r.error) {
      await env.wait(300);
      if (!env.live(me)) return null;
      if (r.error.startsWith("GioiHan")) {
        for (let i = 0; i < 6 && env.live(me); i++) { await pile.split(2 + (i % 2), 220); env.line(1 + (i % 3)); }
        if (!env.live(me)) return null;
        pile.set(100);
        return fail("✗ MÁY CHẠY MÃI", "Máy quay mãi không dừng. Gỡ ra ráp lại!", "chạy mãi không dừng");
      }
      return fail("✗ MÁY KẸT", "Máy kẹt: dòng đặt sai chỗ. Gỡ ra ráp lại!", `<span class="err">${r.error.split(":")[0]}</span>`);
    }
    const got = r.output.trim();
    if (got !== "[2, 2, 5, 5]") return fail("✗ GIAO SAI", `Máy giao ${got}, đơn cần [2, 2, 5, 5].`, "in ra: " + got);
    let m = 100;
    const nt = [];
    for (const k of [2, 2, 5, 5]) {
      env.line(2);
      await pile.split(k, 300);
      if (!env.live(me)) return null;
      env.line(3);
      nt.push(k);
      await pile.keep(k, 280);
      if (!env.live(me)) return null;
      m /= k;
      tk.set([["ĐƠN 1 · máy tự tách"], [`100 = ${nt.join(" x ")}${m > 1 ? " x …" : ""}`, "#0c5c46", 1.3]]);
      sfx.clack(1);
    }
    env.line(7);
    who.mood("ok");
    await car.go(env);
    if (!env.live(me)) return null;
    env.line(-1);
    return { ok: true, out: "in ra: " + got, cap: "Máy chạy đúng: in ra [2, 2, 5, 5]." };
  };
  return s;
}
