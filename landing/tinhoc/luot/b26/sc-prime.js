/* Cảnh 5: một máy prime dùng cho cả dãy số. Số nguyên tố lọt xuống khay, số khác xám đi. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, mesh } from "../core/fn-room.js";
import { fnMachine } from "../core/fn-machine.js";
import { panel, round, fit, fly, squash } from "../core/kit-nha-may.js";

const COLS = 10;

export function primeScene(env) {
  const s = base(env, { w: 4.6, z0: -1, z1: 1.2, wall: 3.4 }), { mat, sfx } = env;
  s.group.add(mesh(mat, (b) => {
    b.box(0, 1.55, -0.45, 3.2, 0.14, 0.95, "#2f8f86", { r: 0.05 });
    for (const x of [-1.45, 1.45]) b.box(x, 0.75, -0.6, 0.14, 1.5, 0.5, "#246f68", { r: 0.04 });
  }));
  const m = s.machine(fnMachine(mat, { name: "prime", params: ["n"], color: "#b08cff", w: 2.1, pipe: false }), 0, 1.62, -0.45);
  const tiles = Array.from({ length: 30 }, (_, i) => {
    const t = panel(0.4, 0.34, null, { px: 180 });
    t.position.set(((i % COLS) - (COLS - 1) / 2) * 0.45, 1.22 - Math.floor(i / COLS) * 0.4, 0.2);
    s.group.add(t);
    return t;
  });
  const paint = (t, n, state) => t.redraw((g, W, H) => {
    round(g, 0, 0, W, H, H * 0.22, { yes: "#ffd23f", no: "#c3cdd2", now: "#b08cff" }[state] || "#ffffff");
    fit(g, String(n), W / 2, H / 2 + 2, W * 0.85, H * 0.7, state === "no" ? "#46525a" : "#1d1240");
  });
  s.box = [-2.25, -0.15, -0.8, 2.25, 3.75, 1.0];
  s.view = { yaw: 0, pitch: 0.22 };
  s.set = (p) => {
    s.bin.clear();
    tiles.forEach((t, i) => { t.visible = i < p.m - 1; paint(t, i + 1); });
    m.note(`${p.m - 1} số chờ lọc`);
    m.lamp();
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const list = [];
    let n = 0, C = 0, k = 0;
    for (const st of res.trace) {
      if (!env.live(me)) return null;
      const v = st.vars;
      if (st.line === 0 || v.n === undefined) continue;
      if (st.line === 1 && v.n !== n) {
        n = v.n;
        env.line(1);
        paint(tiles[n - 1], n, "now");
        squash(tiles[n - 1], 0.25, 260);
        m.note(`prime(${n})`);
        m.lamp("run");
        await env.wait(n < 5 ? 320 : 70);
      }
      if (st.line === 4) { C = v.C; k = v.k; }
      if (st.line === 5) {
        const yes = v.C === 1;
        env.line(5);
        m.note(`C = ${v.C} → ${yes ? "True" : "False"}`);
        await env.wait(n < 5 ? 520 : 110);
        if (!env.live(me)) return null;
        paint(tiles[n - 1], n, yes ? "yes" : "no");
        if (yes) {
          const at = [(list.length - (p.m > 21 ? 4.5 : 3.5)) * (p.m > 21 ? 0.42 : 0.52), 0.2, 0.75];
          list.push(n);
          const t = s.bin.make(n, tiles[n - 1].position.toArray(), { color: "#ffd23f", w: 0.4, h: 0.38 });
          fly(t, at, 380, 0.4);
          sfx.tick();
        }
        C = 0;
      }
    }
    if (!env.live(me)) return null;
    env.line(-1);
    m.lamp("ok");
    m.note(`lọt sàng: ${list.length} số`);
    return { ok: true, cap: `Viết prime một lần, lọc ra ${list.length} số.` };
  };
  return s;
}
