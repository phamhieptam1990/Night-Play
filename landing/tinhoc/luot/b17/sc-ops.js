/* Cảnh 6: bàn ghép. Xâu × số thì chép lặp, xâu + xâu thì dính lại, số ** số thì thành khối ô; ghép sai loại thì máy chịu. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { base, walk } from "../b19/sc-base.js";
import { basic, mesh, mover, tag } from "./world.js";
import { opKind } from "./levels.js";

const DONE = ["repeat", "join", "power"], TODO = { repeat: "nhân xâu", join: "nối xâu", power: "mũ" };
const strip = (v) => (v.startsWith('"') ? v.slice(1, -1).trim() : v);

export function opsScene(env) {
  const s = base(env, { seed: 61, area: [-1.9, -1.1, 1.9, 1.15], robot: 0.66 }), { mat, sfx } = env;
  s.group.add(mesh(mat, (b) => b.box(0, -0.27, 0, 3.5, 0.08, 1.3, "#d9b074", { r: 0.03 })));
  /* ba thùng chữ lớn */
  const crate = (color) => {
    const g = new THREE.Group();
    s.group.add(g);
    g.add(mesh(mat, (b) => {
      b.box(0, 0.26, 0, 1.0, 0.56, 0.5, color, { r: 0.08, glow: 0.3 });
      b.box(0, 0.26, 0.275, 0.9, 0.4, 0.02, "#ffffff", { r: 0.02, glow: 0.6 });
    }));
    const big = tag(g, 0.32).move(0, 0.26, 0.34), small = tag(g, 0.22).move(0, 0.26, 0.34);
    const move = mover(g, env.reduce);
    s.add({ tick: (dt) => move.tick(dt) });
    return {
      group: g, put: (...a) => move.put(...a), fly: (...a) => move.fly(...a),
      set(t) { g.visible = t !== null; if (t === null) return; big.set(t.length > 6 ? "" : t); small.set(t.length > 6 ? t : ""); },
    };
  };
  const crates = ["#ff5d8f", "#8a5cf6", "#39b6e8"].map(crate);
  /* 64 ô vuông cho phép nhân, mũ, cộng số */
  const cube = new THREE.BoxGeometry(0.17, 0.17, 0.17);
  const tiles = Array.from({ length: 64 }, (_, i) => {
    const m = new THREE.Mesh(cube, basic(["#ff9d1c", "#ffc21f", "#ff7a3d", "#ffb13b"][(i + (i >> 2)) % 4]));
    m.visible = false;
    s.group.add(m);
    return m;
  });
  let shown = 0, want = 0, acc = 0;
  s.add({ tick(dt) {
    if (shown >= want) return;
    acc += dt * 60;
    while (acc >= 1 && shown < want) { tiles[shown++].visible = true; acc--; }
  } });
  const out = tag(s.group, 0.4, "#7a2f00").move(0, 1.02, 0);
  s.home(-1.15, -0.55);
  s.box = [-1.75, -0.45, -0.75, 1.75, 1.25, 0.85];
  s.view = { yaw: 0.04, pitch: 0.4 };
  const seen = new Set();
  const clear = () => { tiles.forEach((t) => (t.visible = false)); shown = want = 0; crates.forEach((c) => { c.set(null); c.group.rotation.z = 0; }); };
  const paint = (p) => {
    clear();
    out.set(`${strip(p.a)} ${p.op} ${strip(p.b)}`);
    crates[0].set(strip(p.a)); crates[0].put(-0.75, -0.2, 0.1);
    crates[1].set(strip(p.b)); crates[1].put(0.75, -0.2, 0.1);
  };
  /* xếp n ô thành lưới w cột, mỗi lớp w hàng, lớp sau chồng lên */
  const stack = (n, w) => {
    const d = n > w * w ? w : 1;
    for (let i = 0; i < n; i++) {
      const col = i % w, row = Math.floor(i / w) % d, high = Math.floor(i / (w * d));
      tiles[i].position.set((col - (w - 1) / 2) * 0.2, -0.13 + high * 0.2, 0.3 - row * 0.2);
    }
    shown = 0; want = n; acc = 0;
  };
  s.set = paint;
  s.run = async (p, res, me) => {
    paint(p);
    const kind = opKind(p);
    env.line(1);
    sfx.roll(1);
    await env.wait(350);
    if (!env.live(me)) return null;
    if (res.error) {
      crates[0].fly(-0.45, -0.2, 0.1, { arc: 0, dur: 0.25 });
      await crates[1].fly(0.45, -0.2, 0.1, { arc: 0, dur: 0.25 });
      sfx.bump();
      crates[0].group.rotation.z = 0.2; crates[1].group.rotation.z = -0.2;
      crates[0].fly(-1.05, -0.2, 0.1, { arc: 0.4, dur: 0.4 });
      crates[1].fly(1.05, -0.2, 0.1, { arc: 0.4, dur: 0.4 });
      out.set("TypeError");
      sfx.no();
      env.line(-1);
      return { ok: false, cap: p.op === "+" ? "Xâu không cộng với số được." : "Hai loại này không ghép vậy được." };
    }
    const value = res.output.trim();
    if (kind === "repeat") {
      const n = Number(p.b);
      crates[1].set(null);
      await crates[0].fly(n === 3 ? -1.1 : -0.55, -0.2, 0.1, { arc: 0.3 });
      for (let i = 1; i < n; i++) {
        if (!env.live(me)) return null;
        const c = crates[i];
        c.set(strip(p.a));
        c.put(n === 3 ? -1.1 + (i - 1) * 1.1 : -0.55, -0.2, 0.1);
        sfx.coin();
        await c.fly((n === 3 ? -1.1 : -0.55) + i * 1.1, -0.2, 0.1, { arc: 0.8 });
      }
    } else if (kind === "join") {
      crates[0].fly(-0.52, -0.2, 0.1, { arc: 0.3 });
      await crates[1].fly(0.52, -0.2, 0.1, { arc: 0.3 });
      sfx.flag(2);
    } else {
      crates[0].set(null); crates[1].set(null);
      const a = Number(p.a), b = Number(p.b);
      stack(Number(value), kind === "power" ? a : kind === "times" ? a : Math.max(a, b));
      sfx.water(2);
      await env.wait(Number(value) * 17 + 200);
    }
    if (!env.live(me)) return null;
    out.set(value.length > 16 ? value.slice(0, 15) + "…" : value);
    sfx.yes();
    env.line(2);
    await env.wait(300);
    if (!env.live(me)) return null;
    env.line(-1);
    seen.add(kind);
    const left = DONE.filter((k) => !seen.has(k)).map((k) => TODO[k]);
    const say = { repeat: "Xâu × số: chép lặp.", join: "Xâu + xâu: nối liền.",
      power: `${p.a} mũ ${p.b} = ${value}.`, times: `${p.a} × ${p.b} = ${value}.`, plus: `${p.a} + ${p.b} = ${value}.` }[kind];
    return { ok: !left.length, cap: say + (left.length ? ` Còn: ${left.join(", ")}.` : " Đủ ba phép!") };
  };
  return s;
}
