/* Cảnh 2: vỏ máy trống. Dán dòng def rồi lắp thân thụt vào. Lắp xong máy vẫn nằm im. */
import { base, chips, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { fly } from "../core/kit-nha-may.js";

const WHY = {
  h: "Có tên mà chưa có ruột: Python báo lỗi.",
  t: "Dòng thụt vào mà chưa có def: lỗi.",
  f: "return nằm ngoài hàm: Python báo lỗi.",
  th: "Ruột đứng trước tên: sai thứ tự.",
  fh: "Ruột đứng trước tên: sai thứ tự.",
  hf: "Ruột phải thụt vào trong def.",
};

export function defScene(env) {
  const s = base(env, { w: 3.75, x: -0.1, z0: -1, z1: 1.2, wall: 2.7 }), { mat, sfx } = env;
  const ghost = s.machine(fnMachine(mat, { name: "?", params: ["?"], color: "#b9c6cf", w: 2.2 }), -0.35, 0, -0.1);
  const real = s.machine(fnMachine(mat, { name: "f", params: ["x"], color: "#ff9f43", w: 2.2 }), -0.35, 0, -0.1);
  const zz = fnTag(s.group, 0.36, "#4c23a8").move(0.75, 2.45, 0.2);
  const add = (k) => () => {
    const l = env.p().l;
    sfx.clack(1);
    env.change("l", (l.length < 2 && !l.includes(k) ? l : "") + k);
  };
  const c = chips([
    { k: "line-h", text: "def f(x):", cls: "mono", on: add("h") },
    { k: "line-t", text: "⇥ return x * 2", aria: "return x * 2, thụt vào", cls: "mono", on: add("t") },
    { k: "line-f", text: "return x * 2", aria: "return x * 2, sát lề", cls: "mono", on: add("f") },
    { k: "line-x", text: "Gỡ hết", on: () => env.change("l", "") },
  ], "Dòng lệnh để dán");
  s.tools = c.el;
  s.box = [-1.75, -0.2, -0.7, 1.75, 2.55, 0.9];
  s.view = { yaw: 0.14, pitch: 0.3 };
  s.set = (p) => {
    const named = p.l[0] === "h", full = p.l === "ht";
    real.group.visible = full;
    ghost.group.visible = !full;
    ghost.title(named ? "f(x)" : "def ?(?)");
    ghost.note(p.l ? "chưa xong" : "trống");
    ghost.lamp();
    real.note("return x * 2");
    real.lamp();
    zz.set(full ? "z z z" : "");
    s.bin.clear();
    c.press(() => false);
    if (p.l && !full) {
      const t = s.bin.make(named ? "def f(x):" : "return", [-0.35, 2.9, 0.4], { color: "#ffe08a" });
      fly(t, [-0.35, 2.02, 0.2], 380, 0.1);
    }
  };
  s.run = async (p, res, me) => {
    if (!p.l) return { ok: false, cap: "Chưa có dòng nào. Dán tên trước!" };
    const m = p.l === "ht" ? real : ghost;
    env.line(0);
    await env.wait(350);
    if (!env.live(me)) return null;
    env.line(-1);
    if (res.error) {
      sfx.off();
      m.note(res.error.split(":")[0], true);
      m.lamp("bad");
      m.shake(true);
      return { ok: false, cap: WHY[p.l] || "Sai chỗ rồi, gỡ ra lắp lại." };
    }
    if (p.l !== "ht") return { ok: false, cap: "Chưa đủ tên và ruột." };
    real.shake();
    sfx.tick();
    return { ok: true, out: "không in gì", cap: "Máy nằm im: def chưa chạy thân hàm." };
  };
  return s;
}
