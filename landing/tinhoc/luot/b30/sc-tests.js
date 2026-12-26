/* Cảnh 1: ném điểm 5, 9, 10 vào máy xếp loại có lỗi. Ba đèn xanh mà con bọ vẫn nhảy cười. */
import { base, mesh, chips } from "../core/fn-room.js";
import { fly, squash } from "../core/kit-nha-may.js";
import { benchScreen, benchBox } from "../core/bench-screen.js";
import { benchRow } from "../core/bench-row.js";
import { benchBug } from "../core/bench-bug.js";
import { run } from "../core/py.js";
import { SHORT, callOf, want } from "./levels.js";

const PICK = ["5", "9", "10"];

export function testsScene(env) {
  const s = base(env, { w: 4.4, z0: -1.2, z1: 1.4, wall: 4.2 }), { mat, sfx } = env;
  const screen = benchScreen(s.group, mat, { y: 3.5, z: -0.9, w: 3.2, h: 1 });
  s.group.add(mesh(mat, (b) => {
    b.box(-0.75, 0.55, -0.45, 1.9, 1.0, 0.7, "#5ac8fa", { r: 0.18 });
    b.cyl(-0.75, 1.18, -0.45, 0.5, 0.28, 0.3, "#e9f4f2", { seg: 18 });
    b.box(-0.75, 0.55, -0.08, 1.3, 0.55, 0.05, "#12353d", { r: 0.08 });
  }));
  const row = benchRow(s.group, PICK.map(Number), { cols: 3, cw: 1.1, ch: 1.2, y: 1.62, z: -0.5, label: (v) => "điểm " + v });
  const bug = benchBug(mat);
  bug.group.position.set(1.25, 0, 0.6);
  s.group.add(bug.group);
  s.add({ tick: (dt) => bug.tick(dt) });
  const seen = new Set();
  const c = chips(PICK.map((v) => ({ k: "nem" + v, text: "ném " + v, on: () => env.change("d", v) })), "Ném điểm vào máy");
  s.tools = c.el;
  benchBox(s, [-1.9, -0.15, -0.7, 1.9, 4.1, 0.9]);
  s.view = { yaw: 0.04, pitch: 0.24 };
  s.set = (p) => {
    document.getElementById("code").classList.remove("err");
    s.bin.clear();
    screen.show(`vào ${p.d}\nmong: ${want(+p.d)}`, { title: "thẻ test" });
    c.press((i) => PICK[i] === p.d);
    PICK.forEach((v, i) => { row.set(i, seen.has(v) ? "ok" : "off"); row.pick(i, v === p.d); });
    if (seen.size === 3) bug.laugh(); else bug.calm();
  };
  s.run = async (p, _, me) => {
    s.set(p);
    const res = run(callOf(SHORT, p.d), { host: {} });
    const ball = s.bin.make(p.d, [-0.75, 2.2, -0.3], { color: "#ffe08a" });
    await fly(ball, [-0.75, 1.2, -0.45], 380, 0.3);
    if (!env.live(me)) return null;
    s.bin.drop(ball);
    for (const st of res.trace) {
      env.line(st.line);
      await env.wait(220);
      if (!env.live(me)) return null;
    }
    const got = res.output.trim(), ok = got === want(+p.d);
    screen.show(`vào ${p.d} · mong: ${want(+p.d)}\nmáy: ${got}`, { title: ok ? "khớp" : "lệch" });
    squash(screen.group, 0.1);
    const i = PICK.indexOf(p.d);
    row.set(i, ok ? "ok" : "bad");
    sfx[ok ? "tick" : "off"]();
    seen.add(p.d);
    env.line(-1);
    const all = seen.size === 3;
    if (all) bug.laugh(); else bug.hop();
    return { ok: all, cap: all ? "3 đèn xanh mà bọ vẫn cười: chưa hết lỗi!" : `Điểm ${p.d}: đèn xanh, qua. Còn bọ không?`, out: "in ra: " + got };
  };
  return s;
}
