/* Biến đếm i: năm ống nước cao, mỗi vòng tưới i lít. Thụt lề: bốn chậu, hat() trong vòng thì hót 4 lần, ngoài vòng 1 lần. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { plant } from "../../b05/props.js";
import { lawn, player, robotIn, sfx } from "./world.js";
import { SRC, source } from "./code.js";

const DARK = { size: 0.46, color: "#10332c", halo: "rgba(255,255,255,1)" };
const flower = (b, x, y, z, color, s = 1) => {
  for (let k = 0; k < 6; k++) b.ball(x + Math.cos(k * 1.047) * 0.17 * s, y + Math.sin(k * 1.047) * 0.17 * s, z, 0.13 * s, color, { glow: 0.35, seg: 8, seg2: 6 });
  b.ball(x, y, z + 0.06, 0.11 * s, "#ffe27a", { glow: 0.6, seg: 8, seg2: 6 });
};
function mesh(ctx, geo, color, opacity = 1) {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }));
  ctx.group.add(m);
  return m;
}
export function tubeScene(ctx) {
  lawn(ctx, { y: 0, keep: 3.3, back: -9, seed: 5 });
  const b = ctx.b, play = player(ctx), X = (i) => (i - 2) * 0.86, L = 0.66, BASE = 1.05;
  b.box(0, 0.12, 0, 4.5, 0.24, 1.1, "#a86a45", { r: 0.08 });
  const tubes = Array.from({ length: 5 }, (_, i) => {
    const x = X(i);
    b.cyl(x, 0.5, 0, 0.32, 0.23, 0.52, "#e0735a", { seg: 14 });
    b.cyl(x, BASE - 0.05, -0.02, 0.34, 0.34, 0.08, "#55708c", { seg: 18 });
    mesh(ctx, new THREE.CylinderGeometry(0.31, 0.31, 5 * L, 20, 1, true), 0xffffff, 0.34).position.set(x, BASE + 2.5 * L, 0);
    for (let k = 1; k <= 5; k++) b.torus(x, BASE + k * L, 0, 0.31, 0.014, "#55708c", { rx: Math.PI / 2, seg: 24 });
    const water = mesh(ctx, new THREE.CylinderGeometry(0.27, 0.27, 1, 20), 0x2fa8ff);
    water.position.set(x, BASE, 0);
    ctx.label(`i=${i}`, x, 0.12, 0.75, { ...DARK, size: 0.36 });
    const sign = ctx.label("0 l", x, BASE + 5 * L + 0.35, 0, { ...DARK, size: 0.42 });
    const bloom = new THREE.Group();
    ctx.group.add(bloom);
    return { water, sign, bloom, want: 0, have: 0, x };
  });
  const texts = [0, 1, 2, 3, 4, 5].map((n) => { const s = ctx.label(`${n} l`, 0, -9, 0, { ...DARK, size: 0.42 }); s.visible = false; return s; });
  const show = (t, n) => { t.sign.material.map = texts[n].material.map; t.sign.scale.copy(texts[n].scale); };
  ctx.tick((dt) => tubes.forEach((t) => {
    t.have += (t.want - t.have) * (ctx.reduce ? 1 : Math.min(1, dt * 7));
    const h = Math.max(0.001, t.have * L);
    t.water.scale.y = h;
    t.water.position.y = BASE + h / 2;
    t.water.visible = t.have > 0.02;
  }));
  return {
    box: [-2.15, 0.1, -0.4, 2.15, BASE + 5 * L + 0.6, 0.5], view: { yaw: 0.05, pitch: 0.2 },
    set(id, o = {}) {
      const x = id === "plus" ? "i + 1" : "i";
      tubes.forEach((t) => { t.want = 0; show(t, 0); });
      let at = 0;
      play.go(source(SRC.water(x)()), (s, vars, out, instant) => {
        const a = s.act;
        if (a?.name === "toi") at = a.args[0];
        if (a?.name !== "tuoi") return 50;
        const l = a.args[0];
        tubes[at].want = l;
        if (instant) tubes[at].have = l;
        else if (l) sfx.water(ctx, l);
        else sfx.wood(ctx, 0);
        show(tubes[at], l);
        return 420;
      }, () => o.say?.(id === "plus" ? "1, 2, 3, 4, 5 lít: cây nào cũng có nước." : "0, 1, 2, 3, 4 lít: cây đầu khô vì i = 0."), o.instant);
    },
  };
}
function note(ctx, color) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), m), stem = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.68, 0.07), m);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.07), m);
  head.scale.set(1.15, 0.85, 1);
  stem.position.set(0.18, 0.34, 0);
  flag.position.set(0.33, 0.62, 0);
  flag.rotation.z = -0.5;
  g.add(head, stem, flag);
  g.visible = false;
  ctx.group.add(g);
  return g;
}
export function indentScene(ctx) {
  lawn(ctx, { y: 0, keep: 2.9, back: -2.8, seed: 11 });
  const b = ctx.b, play = player(ctx), P = [[-1.15, -0.95], [1.15, -0.95], [-1.15, 1.05], [1.15, 1.05]];
  b.cyl(0, 0.03, 0.05, 2.35, 2.45, 0.08, "#e6c794", { seg: 40 });
  const pots = P.map(([x, z], i) => {
    plant(b, x, z, 1.25);
    ctx.label(String(i), x + 0.5, 0.35, z + 0.4, { ...DARK, size: 0.44 });
    const g = new THREE.Group();
    g.position.set(x, 1.15, z);
    ctx.group.add(g);
    const head = new THREE.Group(), fb = ctx.b.constructor, bb = new fb();
    flower(bb, 0, 0, 0, ["#ff5d8f", "#ffb627", "#8a5cf6", "#ff6b4a"][i], 1.5);
    head.add(bb.mesh(ctx.mat));
    g.add(head);
    head.scale.setScalar(0.001);
    return { head, want: 0, x, z };
  });
  const notes = P.map(([x, z], i) => { const n = note(ctx, 0x5b2bd0); n.position.set(x, 2.35, z); return n; });
  const big = note(ctx, 0xc2185b);
  big.position.set(0, 2.5, 0);
  big.scale.setScalar(1.9);
  const robot = robotIn(ctx, ctx.group, 1);
  ctx.tick((dt, t) => {
    pots.forEach((p) => { const s = p.head.scale.x; p.head.scale.setScalar(s + (Math.max(0.001, p.want) - s) * (ctx.reduce ? 1 : Math.min(1, dt * 8))); });
    notes.forEach((n, i) => (n.position.y = 2.35 + (ctx.reduce ? 0 : Math.sin(t * 2 + i) * 0.08)));
  });
  return {
    box: [-1.85, 0, -1.45, 1.85, 3.1, 1.6], view: { yaw: 0.08, pitch: 0.8 },
    set(v, io) {
      pots.forEach((p) => (p.want = 0));
      [...notes, big].forEach((n) => (n.visible = false));
      robot.put(0.34, -0.26);
      let at = 0, sung = 0;
      play.go(source(SRC.indent(), v), (s, vars, out, instant) => {
        io.mark(s.line);
        const a = s.act;
        if (a?.name === "toi") {
          at = a.args[0];
          if (instant) robot.put(P[at][0], P[at][1]);
          else { robot.go(P[at][0], P[at][1] + 0.2); sfx.hop(ctx, at); }
          return 320;
        }
        if (a?.name === "tuoi") { pots[at].want = 1; if (!instant) sfx.water(ctx, at); return 240; }
        if (a?.name === "hat") {
          (v.in ? notes[at] : big).visible = true;
          io.out(`hát <b>${++sung}</b> lần`);
          if (!instant) sfx.bird(ctx, v.in ? at : 2);
          return 340;
        }
        return 60;
      }, () => { io.mark(-1); io.out(v.in ? "trong vòng lặp: hát <b>4</b> lần" : "ngoài vòng lặp: hát <b>1</b> lần"); }, io.instant);
    },
  };
}
