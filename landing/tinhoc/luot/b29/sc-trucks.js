/* Cảnh 1: ba xe trên ba băng chuyền. Xe 1 không nổ máy, xe 2 chết giữa đường, xe 3 chạy êm mà ra số sai. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, mesh, fnTag } from "../core/fn-room.js";
import { built, crate, fit, tween, puffs, squash } from "../core/kit-nha-may.js";
import { benchLamp } from "../core/bench-lamp.js";

const LANES = { a: { y: 2.5, n: "1", color: "#5ac8fa" }, b: { y: 1.3, n: "2", color: "#ff9f43" }, c: { y: 0.1, n: "3", color: "#b08cff" } };
const START = -1.45, END = 0.85;

export function trucksScene(env) {
  const s = base(env, { w: 4.6, z0: -1, z1: 1, wall: 4 }), { mat, sfx } = env;
  const smoke = puffs(s.group, "#6b7b85"), seen = new Set(), trucks = {};
  for (const [k, L] of Object.entries(LANES)) {
    s.group.add(mesh(mat, (b) => {
      b.box(0, L.y - 0.08, 0.1, 4.2, 0.14, 0.8, "#2f8f86", { r: 0.05 });
      for (let i = 0; i < 9; i++) b.cyl(-1.8 + i * 0.45, L.y - 0.01, 0.1, 0.045, 0.045, 0.72, "#c5dbd8", { rx: Math.PI / 2 });
      for (let i = 0; i < 6; i++) b.box(1.5 + (i % 2) * 0.14, L.y + 0.1 + Math.floor(i / 2) * 0.14, -0.25, 0.14, 0.14, 0.04, i % 4 === 0 || i % 4 === 3 ? "#1d3a42" : "#ffffff", { r: 0 });
      b.box(1.43, L.y + 0.28, -0.25, 0.04, 0.56, 0.04, "#31535c", { r: 0 });
    }));
    const car = new THREE.Group(), body = new THREE.Group();
    const box = crate(mat, { w: 0.72, h: 0.5, d: 0.5, color: L.color, draw: (g, W, H) => fit(g, "xe " + L.n, W / 2, H / 2, W * 0.9, H * 0.6, "#0c2633") });
    box.position.y = 0.42;
    body.add(box, built(mat, (b) => { for (const x of [-0.24, 0.24]) for (const z of [-0.26, 0.26]) b.cyl(x, 0.15, z, 0.13, 0.13, 0.09, "#1d3a42", { rx: Math.PI / 2 }); }));
    car.add(body);
    car.position.set(START, L.y, 0.1);
    s.group.add(car);
    const lamp = benchLamp(0.52, false);
    lamp.position.set(1.95, L.y + 0.42, 0.2);
    s.group.add(lamp);
    const said = fnTag(s.group, 0.27, "#7a2f00").move(0.1, L.y + 0.9, 0.5);
    trucks[k] = { car, body, lamp, said, y: L.y };
    s.hots.push({ key: "xe-" + k, label: `Cho xe ${L.n} chạy`, at: [START + 0.2, L.y + 0.45, 0.4], size: 1.1, tap: () => env.change("m", k) });
  }
  s.box = [-2.1, -0.15, -0.6, 2.25, 3.65, 0.6];
  s.view = { yaw: 0.03, pitch: 0.18 };
  s.set = (p) => {
    document.getElementById("code").classList.remove("err");
    for (const [k, t] of Object.entries(trucks)) {
      t.car.position.x = START;
      t.lamp.set("off");
      t.said.set(seen.has(k) && k !== p.m ? { a: "SyntaxError", b: "ZeroDivisionError", c: "ra 3, cần 6" }[k] : "");
    }
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const t = trucks[p.m];
    sfx.clack(1);
    if (p.m === "a") {
      await tween(600, (k, raw) => { t.body.position.x = Math.sin(raw * 40) * 0.04 * (1 - raw); });
      if (!env.live(me)) return null;
      smoke(START - 0.3, t.y + 0.4, 0.3);
      document.getElementById("code").classList.add("err");
      env.line(res.errorInfo.line);
    } else {
      const to = p.m === "b" ? (START + END) / 2 : END, n = res.trace.length;
      let step = 0;
      for (const st of res.trace) {
        env.line(st.line);
        const x = START + ((to - START) * ++step) / n;
        const from = t.car.position.x;
        await tween(n > 6 ? 190 : 420, (k) => { t.car.position.x = from + (x - from) * k; });
        if (!env.live(me)) return null;
      }
      if (res.error) {
        squash(t.body, 0.25);
        smoke(t.car.position.x, t.y + 0.7, 0.3);
        document.getElementById("code").classList.add("err");
        env.line(res.errorInfo.line);
      }
    }
    t.lamp.set("bad");
    t.said.set({ a: "SyntaxError", b: "ZeroDivisionError", c: "ra 3, cần 6" }[p.m]);
    sfx.off();
    seen.add(p.m);
    const cap = {
      a: "Không nổ máy: lỗi cú pháp, chưa chạy dòng nào.",
      b: "Chạy nửa đường rồi chết: lỗi ngoại lệ.",
      c: "Chạy êm mà ra 3, cần 6: lỗi logic.",
    }[p.m];
    const out = p.m === "c" ? "in ra: 3" : p.m === "b" ? `in ra: Đi nào · <span class="err">ZeroDivisionError</span>` : `<span class="err">SyntaxError</span>`;
    return { ok: seen.size === 3, cap, out };
  };
  return s;
}
