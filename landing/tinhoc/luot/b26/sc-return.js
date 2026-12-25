/* Cảnh 4: hai máy cùng tính x * 2. in_ra chỉ hiện chữ lên màn hình; tra_ve thả viên vào giỏ. */
import { base, mesh, fnTag } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { panel, round, fit, fly } from "../core/kit-nha-may.js";

const X = { in_ra: -1.15, tra_ve: 1.15 };

export function returnScene(env) {
  const s = base(env, { w: 4.6, z0: -1.2, z1: 1.4, wall: 3.3 }), { mat, sfx } = env;
  const board = panel(2.6, 0.78, null, { px: 180 });
  board.position.set(0, 2.85, -1.0);
  s.group.add(board);
  s.group.add(mesh(mat, (b) => b.box(0, 2.85, -1.06, 2.8, 0.96, 0.08, "#31535c", { r: 0.08 })));
  const show = (text) => board.redraw((g, W, H) => {
    round(g, 0, 0, W, H, H * 0.16, "#0b2530");
    fit(g, "màn hình", W / 2, H * 0.22, W, H * 0.24, "#8fd8d0");
    fit(g, text, W / 2, H * 0.65, W * 0.92, H * 0.48, text.includes("Error") ? "#ff9db0" : "#eafff8", 900, true);
  });
  const ms = {}, baskets = {};
  for (const [name, x] of Object.entries(X)) {
    const m = s.machine(fnMachine(mat, { name, params: ["x"], color: name === "in_ra" ? "#5ac8fa" : "#ff9f43", w: 1.9, pipe: false }), x, 0.0, -0.35);
    m.title(name + "(x)");
    ms[name] = m;
    s.group.add(mesh(mat, (b) => {
      b.box(x, 0.04, 0.85, 1.1, 0.1, 0.7, "#c98a4b", { r: 0.04 });
      for (const dx of [-0.53, 0.53]) b.box(x + dx, 0.2, 0.85, 0.09, 0.36, 0.7, "#c98a4b", { r: 0.03 });
      b.box(x, 0.2, 0.52, 1.1, 0.36, 0.08, "#b0743a", { r: 0.03 });
    }));
    baskets[name] = fnTag(s.group, 0.3, "#123c34").move(x, -0.08, 1.35);
    s.hots.push({ key: "m-" + name, label: `Máy ${name}`, at: [x, 0.8, 0.15], size: 1.3, tap: () => env.change("m", name) });
  }
  const seen = new Set();
  s.box = [-2.15, -0.25, -0.9, 2.15, 3.3, 1.35];
  s.view = { yaw: 0.02, pitch: 0.34 };
  s.set = (p) => {
    s.bin.clear();
    show("");
    for (const [name, m] of Object.entries(ms)) {
      m.note(name === p.m ? "được chọn" : "");
      m.lamp(name === p.m ? "run" : "");
      baskets[name].set(name === p.m ? "giỏ u" : "giỏ");
    }
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const m = ms[p.m], x = X[p.m], to = m.at(m.funnel(0));
    const ball = s.bin.make("5", [to[0], to[1] + 0.6, to[2]], { color: "#ffe08a" });
    env.line(4);
    await fly(ball, m.at(m.mouth(0)), 400, 0.1);
    if (!env.live(me)) return null;
    s.bin.drop(ball);
    m.shake();
    sfx.clack(1);
    const given = p.m === "tra_ve";
    env.line(given ? 3 : 1);
    await env.wait(420);
    if (!env.live(me)) return null;
    if (!given) {
      /* print: chữ bay lên màn hình, ống ra không có gì */
      const t = s.bin.make("10", [x, 1.6, 0.3], { color: "#d6ecff" });
      await fly(t, [-0.2, 2.8, -0.9], 560, 0.3);
      if (!env.live(me)) return null;
      s.bin.drop(t);
      show("10");
    }
    m.note(given ? "return 10" : "print(10)");
    const got = s.bin.make(given ? "10" : "None", [x, 0.6, 0.2], { color: given ? "#b9f6c9" : "#d5dbe0", ink: given ? "#123a43" : "#5a6670" });
    await fly(got, [x, 0.36, 0.95], 480, 0.45);
    if (!env.live(me)) return null;
    env.line(5);
    await env.wait(300);
    if (!env.live(me)) return null;
    env.line(-1);
    const lines = res.output.trim().split("\n").filter(Boolean);
    if (res.error) {
      show("TypeError");
      m.lamp("bad");
      sfx.off();
      fly(got, [x + 0.15, 0.36, 1.25], 420, 0.7);
      return { ok: false, cap: "None + 1 không cộng được: TypeError." };
    }
    show(lines.join("  "));
    m.lamp("ok");
    seen.add(p.m);
    const ok = seen.size === 2;
    const cap = given ? (p.c ? "Giỏ có 10 thật, cộng 1 ra 11." : "return gửi 10 về: giỏ u có đồ.") : "print chỉ hiện chữ: giỏ u là None.";
    return { ok, cap: ok || p.m === "tra_ve" ? cap : cap + " Thử máy kia!" };
  };
  return s;
}
