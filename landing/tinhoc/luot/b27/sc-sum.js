/* Cảnh 5: f_sum với công tắc b: viên số chạy qua máy, số bị loại rơi ra ngoài. */
import { base, chips, mesh, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly, wait } from "../core/kit-nha-may.js";

const A = [1, -2, 3, -4];

export function sumScene(env) {
  const s = base(env, { w: 4.4, z0: -1.1, z1: 1.6, wall: 3 }), { mat, sfx } = env;
  const m = s.machine(fnMachine(mat, { name: "f_sum", params: ["A", "b"], color: "#b08cff", w: 2.3, pipe: false }), 0, 0.02, -0.5);
  s.group.add(mesh(mat, (bd) => bd.box(-0.55, 0.03, 0.72, 2.7, 0.08, 0.62, "#31535c", { r: 0.04 })));
  s.group.add(mesh(mat, (bd) => bd.box(1.55, 0.03, 0.8, 1.0, 0.08, 0.9, "#c3cdd2", { r: 0.04 })));
  const total = fnTag(s.group, 0.42, "#4c23a8").move(0, 2.85, -0.4);
  const skip = fnTag(s.group, 0.28, "#5a6670").move(1.55, 0.02, 1.45);
  const c = chips([0, 1].map((b) => ({ k: "b" + b, text: b ? "b = 1: số dương" : "b = 0: tất cả", on: () => env.change("b", b) })), "Công tắc b");
  s.tools = c.el;
  s.box = [-2.05, -0.15, -0.9, 2.15, 3.05, 1.55];
  s.view = { yaw: 0, pitch: 0.46 };
  const seen = new Set();
  let balls = [];
  s.set = (p) => {
    s.bin.clear();
    total.set("s = 0");
    skip.set("bỏ qua");
    m.note(`b = ${p.b}`);
    m.lamp();
    balls = A.map((v, i) => s.bin.make(v, [-1.57 + i * 0.66, 0.34, 0.72], { color: v < 0 ? "#ffb3c1" : "#ffe08a", w: 0.56 }));
    s.bin.make(p.b, m.at(m.funnel(1)), { color: "#b9e4ff" });
    c.press((i) => i === +p.b);
  };
  s.run = async (p, res, me) => {
    s.set(p);
    let i = 0, sum = 0, out = 0, prev = null;
    for (const st of res.trace) {
      if (!env.live(me)) return null;
      if (st.line !== 3) { if (st.line === 4) prev = st; continue; }
      env.line(3);
      const x = st.vars.x, keep = +p.b === 0 || x > 0, ball = balls[i++];
      m.lamp("run");
      if (keep) {
        await fly(ball, m.at(m.mouth(0)), 420, 0.8);
        s.bin.drop(ball);
        sum += x;
        env.line(4);
        m.note(`s = ${sum}`);
        total.set(`s = ${sum}`);
        m.shake();
        sfx.tick();
      } else {
        await fly(ball, [1.25 + (out++) * 0.55, 0.34, 0.8], 520, 0.9);
        sfx.off();
      }
      await wait(280);
    }
    if (!env.live(me)) return null;
    env.line(-1);
    m.lamp("ok");
    const r = res.output.trim();
    total.set(`trả về ${r}`);
    seen.add(+p.b);
    const ok = seen.size === 2;
    return { ok, cap: +p.b ? `b = 1 bỏ số âm: ra ${r}.` : `b = 0 cộng hết: ra ${r}.${ok ? "" : " Gạt b = 1!"}` };
  };
  return s;
}
