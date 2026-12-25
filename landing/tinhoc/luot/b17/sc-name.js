/* Cảnh 4: ghép khối chữ thành tên rồi treo lên giỏ. Tên sai luật thì bảng rơi khỏi móc. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "../b19/sc-base.js";
import { makeBasket, mesh, mover, tag } from "./world.js";
import { el } from "../core/ui.js";
import { BLOCKS, NAME_MAX, nameError } from "./levels.js";

/* bảng gỗ mang tên; chữ dài thì thu nhỏ cho vừa bảng */
function plate(env, parent) {
  const g = new THREE.Group();
  parent.add(g);
  g.add(mesh(env.mat, (b) => {
    b.box(0, 0, 0, 1.75, 0.5, 0.08, "#ffe2a8", { r: 0.05, glow: 0.4 });
    for (const x of [-0.72, 0.72]) b.ball(x, 0.17, 0.06, 0.045, "#8a5238", { seg: 8, seg2: 6 });
  }));
  const big = tag(g, 0.36, "#4a2500").move(0, -0.02, 0.1), small = tag(g, 0.25, "#4a2500").move(0, -0.02, 0.1);
  const move = mover(g, env.reduce);
  return {
    group: g,
    text(t) { big.set(t.length > 8 ? "" : t); small.set(t.length > 8 ? t : ""); g.visible = !!t; },
    put: (...a) => move.put(...a), fly: (...a) => move.fly(...a), tick: (dt) => move.tick(dt),
  };
}

export function nameScene(env) {
  const s = base(env, { seed: 53, area: [-1.75, -0.9, 1.75, 1.35], robot: 0.8 }), { mat, sfx } = env;
  s.add(makeBasket(s.group, mat, 0.2, -0.1, { r: 0.6, bare: true }));
  s.group.add(mesh(mat, (b) => {
    for (const x of [-0.9, 1.3]) b.cyl(x, 0.55, -0.45, 0.06, 0.07, 1.75, "#8a5238", { seg: 8 });
    b.box(0.2, 1.45, -0.45, 2.45, 0.12, 0.14, "#8a5238", { r: 0.04 });
    for (const x of [-0.5, 0.9]) b.torus(x, 1.33, -0.42, 0.08, 0.022, "#3c5a63");
  }));
  const hang = s.add(plate(env, s.group)), HOOK = [0.2, 1.03, -0.4], HAND = [0.2, 0.42, 0.85], FLOOR = [0.8, -0.02, 1.05];
  const num = tag(s.group, 0.5).move(0.2, 0.3, -0.05);
  s.home(-1.35, 0.55);
  s.box = [-1.65, -0.55, -0.65, 1.55, 1.55, 1.25];
  s.view = { yaw: 0.04, pitch: 0.42 };
  let good = 0, bad = 0;
  const keys = BLOCKS.map((b, i) => el("button", { type: "button", class: "blk", "data-k": "blk" + i, text: b === " " ? "␣" : b,
    "aria-label": b === " " ? "Thêm dấu cách" : `Thêm khối ${b}`,
    on: { click: () => { const n = env.p().name; if (n.length + b.length <= NAME_MAX) { sfx.roll(i % 4); env.change("name", n + b); } } } }));
  keys.push(el("button", { type: "button", class: "blk del", "data-k": "blk-del", text: "⌫", "aria-label": "Xoá hết tên",
    on: { click: () => { sfx.swap(); env.change("name", ""); } } }));
  s.tools = el("div", { class: "blocks", role: "group", "aria-label": "Khối chữ để ghép tên" }, keys);
  s.set = (p) => {
    hang.text(p.name);
    hang.put(...HAND);
    hang.group.rotation.z = 0;
    num.set("?");
  };
  s.run = async (p, res, me) => {
    s.set(p);
    if (!p.name) return { ok: false, cap: "Chạm khối chữ để ghép tên đã." };
    const why = res.error ? nameError(p.name) || "Python không đọc được tên này." : "";
    env.line(0);
    s.robot.go(-0.55, 0.5, { arc: 0.5 });
    sfx.roll(2);
    await hang.fly(...HOOK, { arc: 0.5, dur: 0.6 });
    if (!env.live(me)) return null;
    if (why) {
      bad++;
      sfx.bump();
      await hang.fly(...FLOOR, { arc: 0.3, dur: 0.55 });
      if (!env.live(me)) return null;
      hang.group.rotation.z = -0.35;
      sfx.no();
    } else {
      good++;
      num.set("5");
      sfx.coin();
      s.robot.cheer();
    }
    env.line(-1);
    const done = good > 0 && bad > 0;
    const more = done ? "" : why ? " Treo một tên đúng xem." : " Giờ thử tên sai.";
    const ok = p.name === "true" ? "Được! true khác True." : `${p.name} dùng được.`;
    return { ok: done, cap: (why || ok) + more };
  };
  return s;
}
