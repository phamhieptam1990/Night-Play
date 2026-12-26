/* Cộng dồn: bình thuỷ tinh S đầy dần quả. Tích / nghịch đảo: bốn tháp khối. Ước số: chậu xếp thành hàng đều. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { lawn, player, robotIn, sfx } from "./world.js";
import { SRC, source } from "./code.js";

const DARK = { size: 0.46, color: "#10332c", halo: "rgba(255,255,255,1)" };
const HUE = [0xff5d8f, 0xff9d1c, 0xffd23f, 0x43c466, 0x3aa0ff];
const flat = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
function mesh(ctx, geo, mat) {
  const m = new THREE.Mesh(geo, mat);
  ctx.group.add(m);
  return m;
}
/* chữ đổi được: vẽ sẵn từng câu, đổi ảnh khi cần */
function changing(ctx, x, y, z, o) {
  const made = new Map(), s = ctx.label(" ", x, y, z, o);
  return {
    sprite: s,
    set(t) {
      if (!made.has(t)) { const n = ctx.label(t, 0, -99, 0, o); n.visible = false; made.set(t, n); }
      const n = made.get(t);
      s.material.map = n.material.map;
      s.scale.copy(n.scale);
    },
  };
}
function jar(ctx) {
  lawn(ctx, { y: 0, keep: 3.2, back: -9, seed: 7 });
  const b = ctx.b;
  b.cyl(0, 0.12, 0, 1.55, 1.7, 0.24, "#a86a45", { seg: 32 });
  mesh(ctx, new THREE.CylinderGeometry(1.42, 1.42, 4.1, 36, 1, true), flat(0xffffff, 0.22)).position.y = 2.3;
  for (const y of [0.28, 4.35]) b.torus(0, y, 0, 1.42, 0.055, "#4f8fb0", { rx: Math.PI / 2, seg: 40 });
  b.cyl(-1.92, 0.9, -0.5, 0.11, 0.15, 1.7, "#8a5a3c");
  b.ball(-1.92, 2.1, -0.5, 0.56, "#3f9e55");
  /* đếm được: hàng thứ k (từ dưới lên) đúng k quả cùng màu, không quả nào đè quả nào */
  const fruit = new THREE.SphereGeometry(0.24, 18, 14);
  const list = Array.from({ length: 15 }, (_, i) => {
    let k = 1, first = 0;
    while (first + k <= i) first += k++;
    const m = mesh(ctx, fruit, flat(HUE[k - 1]));
    m.userData = { k, x: (i - first - (k - 1) / 2) * 0.52, y: 0.56 + (k - 1) * 0.66, z: 0.2, drop: 0, want: false };
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), flat(0xffffff));
    shine.position.set(-0.07, 0.09, 0.22);
    m.add(shine);
    m.visible = false;
    return m;
  });
  const total = changing(ctx, 0, 4.85, 0, { ...DARK, size: 0.68 });
  ctx.tick((dt) => list.forEach((m) => {
    const u = m.userData;
    u.drop = ctx.reduce ? 0 : Math.max(0, u.drop - dt * 11);
    m.position.set(u.x, u.y + u.drop, u.z);
  }));
  return {
    box: [-1.95, 0, -0.9, 1.7, 5.3, 1.1], view: { yaw: 0.04, pitch: 0.3 },
    /* đổ vào bình: n quả đầu */
    fill(n, instant, label = `S = ${n}`, only) {
      list.forEach((m, i) => {
        /* only: bình bị đổ mỗi vòng, chỉ còn hàng của i cuối */
        const on = only ? m.userData.k === only : i < n;
        if (on && !m.visible) m.userData.drop = instant ? 0 : 3 + (i % 3) * 0.6;
        m.visible = on;
      });
      total.set(label);
    },
  };
}
export function sumScene(ctx) {
  const j = jar(ctx);
  return {
    box: j.box, view: j.view,
    set(st, o = {}) {
      j.fill(st.s, o.instant, st.tag, st.only);
      if (!o.instant) (st.s ? sfx.plop(ctx, st.s) : sfx.wood(ctx, 0));
    },
  };
}
export function quizSum(ctx) {
  const j = jar(ctx);
  return {
    box: j.box, view: { yaw: -0.1, pitch: 0.3 },
    set() { ctx.stopTimers(); j.fill(0, true, "S = 0"); },
    run(done) {
      ctx.stopTimers();
      j.fill(0, true, "S = 0");
      [1, 3, 6, 10].forEach((s, i) => ctx.later(300 + i * 520, () => { j.fill(s, false, `k = ${i + 1} · S = ${s}`); sfx.plop(ctx, s); }));
      ctx.later(2500, () => { sfx.done(ctx); done(); });
    },
  };
}
export function towerScene(ctx) {
  lawn(ctx, { y: 0, keep: 3.3, back: -9, seed: 13 });
  const b = ctx.b, X = (i) => (i - 1.5) * 1.08;
  const SETS = {
    sum: { v: [1, 3, 6, 10], unit: 0.46, text: ["1", "3", "6", "10"], color: 0x3aa0ff },
    prod: { v: [1, 2, 6, 24], unit: 0.2, text: ["1", "2", "6", "24"], color: 0xff7a3d },
    inv: { v: [1, 1.5, 1.833, 2.083], unit: 2.2, text: ["1", "1,5", "1,83", "2,08"], color: 0x8a5cf6 },
  };
  b.box(0, 0.08, 0, 4.6, 0.16, 1.2, "#e6c794", { r: 0.06 });
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const towers = [0, 1, 2, 3].map((i) => {
    const body = mesh(ctx, cube, flat(0xffffff)), cuts = Array.from({ length: 24 }, () => mesh(ctx, cube, flat(0xffffff)));
    ctx.label(`k=${i + 1}`, X(i), 0.2, 0.85, { ...DARK, size: 0.36 });
    return { body, cuts, value: changing(ctx, X(i), 0, 0.2, { ...DARK, size: 0.46 }), h: 0, want: 0, x: X(i), unit: 1, blocks: 0 };
  });
  ctx.tick((dt) => towers.forEach((t) => {
    t.h += (t.want - t.h) * (ctx.reduce ? 1 : Math.min(1, dt * 6));
    t.body.scale.set(0.74, Math.max(0.001, t.h), 0.74);
    t.body.position.set(t.x, 0.16 + t.h / 2, 0);
    t.value.sprite.position.y = 0.16 + t.h + 0.34;
    /* vạch chia từng khối đơn vị để đếm được */
    t.cuts.forEach((c, k) => {
      const y = (k + 1) * t.unit;
      c.visible = k < t.blocks - 1 && y < t.h;
      c.scale.set(0.77, 0.022, 0.77);
      c.position.set(t.x, 0.16 + y, 0);
    });
  }));
  return {
    box: [-2.15, 0, -0.5, 2.15, 5.4, 0.9], view: { yaw: -0.07, pitch: 0.24 },
    set(id, o = {}) {
      const s = SETS[id || "sum"];
      ctx.stopTimers();
      towers.forEach((t, i) => {
        t.body.material.color.set(s.color);
        t.unit = s.unit;
        t.blocks = id === "inv" ? 0 : s.v[i];
        t.value.set(s.text[i]);
        t.want = o.instant ? s.v[i] * s.unit : 0.001;
        if (o.instant) t.h = t.want;
        else ctx.later(120 + i * 260, () => { t.want = s.v[i] * s.unit; sfx.wood(ctx, i * 3); });
      });
    },
  };
}
export function divsScene(ctx) {
  lawn(ctx, { y: 0, keep: 3.3, back: -9, seed: 17 });
  const play = player(ctx);
  const pot = new THREE.CylinderGeometry(0.5, 0.36, 0.55, 14), top = new THREE.SphereGeometry(0.42, 14, 10);
  const pots = Array.from({ length: 12 }, () => {
    const g = new THREE.Group(), base = flat(0xc86a4a), leaf = flat(0x7d9c82);
    const p = new THREE.Mesh(pot, base), head = new THREE.Mesh(top, leaf);
    head.position.y = 0.5;
    head.scale.y = 0.75;
    g.add(p, head);
    ctx.group.add(g);
    return { g, leaf, to: new THREE.Vector3(), s: 1, want: 1 };
  });
  let n = 12;
  /* n chậu xếp mỗi hàng k chậu; chia hết thì thành hình chữ nhật đầy và nở hoa vàng */
  function arrange(k, instant) {
    const rows = Math.ceil(n / k), cell = Math.min(1.45, 4.3 / k, 4.7 / rows), full = n % k === 0;
    pots.forEach((p, i) => {
      p.g.visible = i < n;
      p.to.set(((i % k) - (k - 1) / 2) * cell, 0.3 + (rows - 1 - Math.floor(i / k)) * cell, 0);
      p.want = cell * 0.9;
      p.leaf.color.set(full ? 0xffc21c : 0x7d9c82);
      if (instant) { p.g.position.copy(p.to); p.s = p.want; p.g.scale.setScalar(p.s); }
    });
    return full ? `k = ${k}: ${n} chậu xếp vừa khít` : `k = ${k}: còn dư ${n % k} chậu`;
  }
  ctx.tick((dt) => pots.forEach((p) => {
    const k = ctx.reduce ? 1 : Math.min(1, dt * 9);
    p.g.position.lerp(p.to, k);
    p.s += (p.want - p.s) * k;
    p.g.scale.setScalar(p.s);
  }));
  /* xong thì xếp thành hình chữ nhật gần vuông nhất, để thấy rõ một cặp ước */
  const best = () => { let k = 1; for (let d = 2; d * d <= n; d++) if (n % d === 0) k = d; return k; };
  return {
    box: [-2.1, 0, -0.5, 2.1, 4.9, 0.6], view: { yaw: 0.02, pitch: 0.2 },
    set(v, io) {
      n = v.n;
      let k = 1;
      arrange(io.instant ? best() : 1, true);
      play.go(source(SRC.divs(), v), (s, vars, out, instant) => {
        io.mark(s.line);
        if (s.act?.name === "print") { io.out(`in ra: <b>${out.trim()}</b>`); if (!instant) sfx.clink(ctx, k); return 420; }
        if ("k" in s.vars) {
          k = s.vars.k;
          if (!instant) { io.out(arrange(k)); sfx.wood(ctx, k); }
          return 330;
        }
        return 30;
      }, ({ out }) => { io.mark(-1); arrange(best(), io.instant); io.out(`ước của ${n}: <b>${out}</b>`); if (!io.instant) sfx.done(ctx); }, io.instant);
    },
  };
}
