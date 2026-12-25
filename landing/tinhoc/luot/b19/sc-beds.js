/* Cảnh 3: bốn luống, if (và else) quyết định luống nào được tưới, luống nào được che. Cảnh 4: cờ thụt vào hay lùi ra. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "./sc-base.js";
import { makeBed, mesh } from "./world.js";
import { BEDS } from "./levels.js";

const AT = [[-0.66, -0.85], [0.66, -0.85], [-0.66, 0.78], [0.66, 0.78]];

function prop(parent, mat, x, z, build) {
  const m = mesh(mat, build);
  m.position.set(x, -0.32, z);
  m.visible = false;
  parent.add(m);
  let k = 1;
  return {
    show(on, instant) { if (on && !m.visible) k = instant ? 1 : 0; m.visible = on; },
    tick(dt) { k = Math.min(1, k + dt * 4); m.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.35 - (1 - k) * 0.6); },
    get on() { return m.visible; },
  };
}

function field(env, seed) {
  const s = base(env, { seed, area: [-1.45, -1.45, 1.45, 1.5] }), { mat, sfx } = env;
  s.beds = AT.map(([x, z], i) => s.add(makeBed(s.group, mat, x, z, { dat: BEDS[i], k: i, scale: 1.05, w: 0.98 })));
  s.box = [-1.3, -0.75, -1.3, 1.3, 1.15, 1.35];
  s.view = { yaw: 0.07, pitch: 0.9 };
  s.home(0, -0.04);
  s.visit = (i) => s.robot.go(AT[i][0] - 0.16, AT[i][1] + 0.18, { arc: 0.6 });
  s.back = () => s.robot.go(0.34, -0.3, { arc: 0.5 });
  s.water = (i, v) => {
    sfx.water(i);
    s.spray.at(AT[i][0] + 0.1, 0.95, AT[i][1], 20);
    s.beds[i].set(Math.min(100, v + 30));
  };
  return s;
}

export function ifScene(env) {
  const s = field(env, 13), { mat, sfx } = env;
  const tents = AT.map(([x, z]) => s.add(prop(s.group, mat, x + 0.33, z - 0.2, (b) => {
    b.cyl(0, 0.78, 0, 0.025, 0.025, 0.78, "#3c5a63", { seg: 6 });
    b.cone(0, 1.22, 0, 0.3, 0.2, "#8a5cf6", { seg: 10, glow: 0.3 });
    b.ball(0, 1.34, 0, 0.05, "#ffd23f", { seg: 8, seg2: 6, glow: 0.6 });
  })));
  s.hots.push(...AT.map(([x, z], i) => ({
    key: "bed" + i, label: `Luống ${i + 1}, chạm để đổi độ ẩm`, at: [x, 0.2, z], size: 0.95,
    tap: () => { const v = [...env.p().v]; v[i] = v[i] >= 90 ? 15 : v[i] + 15; env.change("v", v); },
  })));
  const paint = (p, instant) => { p.v.forEach((d, i) => s.beds[i].set(d, instant)); tents.forEach((t) => t.show(false)); };
  s.set = (p) => paint(p);
  s.run = async (p, res, me) => {
    paint(p);
    s.robot.home();
    let i = -1;
    const wet = [];
    const ok = await walk(env, me, res.trace, (st) => {
      const a = st.act?.name;
      if (a === "next") { i++; s.visit(i); sfx.roll(i); return 380; }
      if (a === "test") { const yes = p.op === "<" ? p.v[i] < p.n : p.v[i] > p.n; sfx[yes ? "yes" : "no"](); return 300; }
      if (a === "tuoi") { wet.push(i); s.water(i, p.v[i]); return 520; }
      if (a === "che") { tents[i].show(true); sfx.umbrella(); return 420; }
      return 150;
    });
    if (!ok) return null;
    s.back();
    const need = p.v.flatMap((d, k) => (d < 50 ? [k] : []));
    const good = need.length > 0 && wet.join() === need.join();
    if (good) return { ok: true, cap: p.els ? "Đúng thì tưới, sai thì che: if-else." : "Khô mới tưới. Đó là if!" };
    const drown = wet.some((k) => p.v[k] + 30 > 70), thirsty = need.some((k) => !wet.includes(k));
    return { ok: false, cap: drown ? "Úng rồi! Đổi số sau dấu so sánh." : thirsty ? "Còn luống khát. Chỉnh điều kiện." : "Chạm luống cho khô rồi thử." };
  };
  return s;
}

export function indentScene(env) {
  const s = field(env, 17), { mat, sfx } = env;
  const flags = AT.map(([x, z]) => s.add(prop(s.group, mat, x + 0.4, z + 0.28, (b) => {
    b.cyl(0, 0.85, 0, 0.022, 0.022, 0.75, "#5b3a27", { seg: 6 });
    b.box(-0.14, 1.12, 0, 0.27, 0.17, 0.03, "#ff3d6e", { r: 0.01, glow: 0.45 });
  })));
  const seen = new Set();
  s.hots.push(...AT.map(([x, z], i) => ({ key: "flag" + i, label: `Luống ${i + 1}, chạm để thụt hoặc lùi lệnh cắm cờ`, at: [x, 0.2, z], size: 0.95,
    tap: () => env.change("in", env.p().in ? 0 : 1) })));
  const paint = () => { BEDS.forEach((d, i) => s.beds[i].set(d)); flags.forEach((f) => f.show(false)); };
  s.set = paint;
  s.run = async (p, res, me) => {
    paint();
    s.robot.home();
    let i = -1;
    const ok = await walk(env, me, res.trace, (st) => {
      const a = st.act?.name;
      if (a === "next") { i++; s.visit(i); sfx.roll(i); return 360; }
      if (a === "test") { sfx[BEDS[i] < 50 ? "yes" : "no"](); return 260; }
      if (a === "tuoi") { s.water(i, BEDS[i]); return 480; }
      if (a === "cam_co") { flags[i].show(true); sfx.flag(i); return 420; }
      return 140;
    });
    if (!ok) return null;
    s.back();
    seen.add(p.in);
    const n = flags.filter((f) => f.on).length;
    return { ok: !p.in, cap: p.in ? `Thụt vào if: ${n} cờ ở luống khô.` : `Lùi ra: ${n} cờ, luống nào cũng cắm.` };
  };
  return s;
}
