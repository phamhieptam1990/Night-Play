/* Cảnh 7: mỗi vòng trồng một chữ; chr(k) đổi mã số thành chữ, print(..., end=" ") giữ con trỏ cùng hàng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "../b19/sc-base.js";
import { label } from "../core/fx.js";
import { basic, mesh, tag } from "./world.js";

const HUE = ["#ffe08a", "#bfe9a0", "#ffc4d8", "#c9d8ff"];

export function chrScene(env) {
  const s = base(env, { seed: 97, robot: 0.6 }), { mat, sfx } = env;
  s.group.add(mesh(mat, (b) => b.box(0, -0.42, 0, 4.3, 0.24, 2.5, "#8a5a3c", { r: 0.1 })));
  const geo = new THREE.BoxGeometry(1, 0.1, 1);
  const tiles = Array.from({ length: 26 }, (_, i) => {
    const g = new THREE.Group(), soil = new THREE.Mesh(geo, basic("#fff7e4"));
    const c = label(String.fromCharCode(65 + i), { size: 0.3, color: "#2a1200", halo: "rgba(255,255,255,1)" });
    c.position.set(0, 0.17, 0.05);
    g.add(soil, c);
    s.group.add(g);
    return { g, soil, pop: 0 };
  });
  let cols = 10;
  const code = tag(s.group, 0.4, "#7a2f00");
  const place = (m) => {
    cols = m;
    const w = 4.1 / cols, rows = Math.ceil(26 / cols), d = Math.min(0.6, 2.3 / rows);
    tiles.forEach((t, i) => {
      const r = Math.floor(i / cols);
      t.g.position.set((i % cols - (cols - 1) / 2) * w, -0.24, (r - (rows - 1) / 2) * d);
      t.soil.scale.set(w * 0.9, 1, d * 0.84);
      t.soil.material.color.set(HUE[r % HUE.length]);
      t.g.scale.setScalar(Math.min(1, 1));
    });
  };
  const show = (n) => tiles.forEach((t, i) => (t.g.visible = i < n));
  s.add({ tick(dt) {
    for (const t of tiles) {
      if (!t.pop) continue;
      t.pop = Math.max(0, t.pop - dt * 4);
      t.g.position.y = -0.24 + Math.sin(t.pop * Math.PI) * 0.3;
    }
  } });
  s.home(-2.45, 1.0);
  s.box = [-2.2, -0.55, -1.25, 2.2, 0.7, 1.3];
  s.view = { yaw: 0, pitch: 0.95 };
  s.set = (p) => { place(p.m); show(0); code.move(0, 0.55, -1.2).set("A = 65"); s.robot.group.visible = false; };
  s.run = async (p, res, me) => {
    s.set(p);
    let n = 0;
    const ok = await walk(env, me, res.trace, async (st) => {
      if (st.act?.name !== "print") return n < 2 ? 190 : 12;
      const i = n++;
      show(n);
      tiles[i].pop = env.reduce ? 0 : 1;
      code.set(`chr(${65 + i}) = ${String.fromCharCode(65 + i)}`);
      if (n < 4 || n % 3 === 0) sfx.meter(i % 12);
      return n < 3 ? 260 : 40;
    });
    if (!ok) return null;
    sfx.done();
    const lines = res.output.trim().split("\n").length;
    return { ok: true, out: "", cap: `26 chữ, ${lines} hàng: ${p.m} chữ thì xuống dòng.` };
  };
  return s;
}
