/* range(n): đường đá bước qua suối, đá số n cắm cờ "dừng". range(a, b): chiếc thang số dựng đứng, leo từ a tới b-1. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { lawn, player, robotIn, sfx } from "./world.js";
import { SRC, source } from "./code.js";

const NUM = { size: 0.64, color: "#10332c", halo: "rgba(255,255,255,1)" };
const list = (a) => (a.length ? a.join(" ") : "rỗng");

function slab(ctx, geo, color) {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
  ctx.group.add(m);
  return m;
}
export function rangeScene(ctx) {
  lawn(ctx, { y: -0.45, keep: 3, back: -4 });
  const b = ctx.b, play = player(ctx);
  const at = (i) => [i % 2 ? 0.78 : -0.78, 2.6 - i * 0.575];
  b.box(0, -0.42, 0, 3.9, 0.1, 6.6, "#48bfe8", { r: 0.05, glow: 0.35 });
  for (const s of [-1, 1]) b.box(s * 2.05, -0.36, 0, 0.3, 0.2, 6.7, "#d9b98a", { r: 0.08 });
  const stones = Array.from({ length: 10 }, (_, i) => {
    const [x, z] = at(i);
    b.cyl(x, -0.24, z, 0.36, 0.44, 0.4, "#8fa3a8", { seg: 14 });
    const top = slab(ctx, new THREE.CylinderGeometry(0.34, 0.34, 0.09, 18), 0xdfe9ec);
    top.position.set(x, 0.0, z);
    ctx.label(String(i), x + (i % 2 ? 0.58 : -0.58), 0.2, z + 0.1, NUM);
    return top;
  });
  const flag = new THREE.Group();
  const pole = slab(ctx, new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), 0x6a4a2a);
  const cloth = slab(ctx, new THREE.BoxGeometry(0.62, 0.34, 0.04), 0xffb81c);
  pole.position.y = 0.55;
  cloth.position.set(0.32, 0.93, 0);
  flag.add(pole, cloth);
  ctx.group.add(flag);
  const stop = ctx.label("dừng", 0, 1.5, 0, { size: 0.56, color: "#7a3d00", halo: "rgba(255,255,255,1)" });
  const robot = robotIn(ctx);
  return {
    box: [-1.75, 0, -3.0, 1.75, 1.1, 2.95], view: { yaw: -0.04, pitch: 1.15 },
    set(v, io) {
      const [fx, fz] = at(v.n);
      flag.position.set(fx * 0.25, 0, fz);
      stop.position.set(fx * 0.25 + 0.15, 1.35, fz);
      stones.forEach((s) => s.material.color.set(0xdfe9ec));
      robot.put(at(0)[0] - 0.2, at(0)[1] + 1.0);
      const got = [];
      play.go(source(SRC.range(), v), (s, vars, out, instant) => {
        io.mark(s.line);
        if (s.act?.name !== "toi") return 60;
        const i = s.act.args[0], [x, z] = at(i);
        got.push(i);
        stones[i].material.color.set(0xffc93c);
        if (instant) robot.put(x, z);
        else { robot.go(x, z); sfx.stone(ctx, i); }
        io.out(`dãy: <b>${list(got)}</b>`);
        return 340;
      }, () => {
        io.mark(-1);
        io.out(got.length ? `range(${v.n}): <b>${list(got)}</b>, không có ${v.n}` : `range(0) <b>rỗng</b>: không lặp lần nào`);
      }, io.instant);
    },
  };
}
export function ladderScene(ctx) {
  lawn(ctx, { y: 0, keep: 3.2, back: -9, seed: 9 });
  const b = ctx.b, play = player(ctx), H = 0.54, y = (i) => 0.15 + i * H;
  for (const s of [-1, 1]) b.box(s * 1.05, 2.9, -0.35, 0.17, 5.8, 0.17, "#a9714c", { r: 0.05 });
  const rungs = Array.from({ length: 10 }, (_, i) => {
    const m = slab(ctx, new THREE.BoxGeometry(2.0, 0.17, 0.7), 0xcfa06a);
    m.position.set(0, y(i), -0.1);
    ctx.label(String(i), -1.5, y(i) + 0.08, 0.2, NUM);
    return m;
  });
  const gate = slab(ctx, new THREE.BoxGeometry(2.2, 0.12, 0.12), 0xff9d1c);
  const stop = ctx.label("dừng", 1.65, 0, 0.3, { size: 0.56, color: "#7a3d00", halo: "rgba(255,255,255,1)" });
  const lift = new THREE.Group();
  ctx.group.add(lift);
  const robot = robotIn(ctx, lift, 0.6);
  robot.put(0.34, -0.16);
  let goal = 0;
  ctx.tick((dt) => (lift.position.y += (goal - lift.position.y) * (ctx.reduce ? 1 : Math.min(1, dt * 12))));
  return {
    box: [-1.75, 0, -0.5, 1.95, 5.6, 0.4], view: { yaw: -0.08, pitch: 0.24 },
    set(v, io) {
      rungs.forEach((r) => r.material.color.set(0xcfa06a));
      gate.position.set(0, y(v.b) - 0.06, 0.34);
      stop.position.y = y(v.b) + 0.1;
      goal = y(Math.min(v.a, 9));
      if (io.instant) lift.position.y = goal;
      const got = [];
      play.go(source(SRC.range2(), v), (s, vars, out, instant) => {
        io.mark(s.line);
        if (s.act?.name !== "toi") return 60;
        const i = s.act.args[0];
        got.push(i);
        rungs[i].material.color.set(0xffd23f);
        goal = y(i) + 0.05;
        if (instant) lift.position.y = goal;
        else sfx.rung(ctx, i);
        io.out(`dãy: <b>${list(got)}</b>`);
        return 360;
      }, () => {
        io.mark(-1);
        io.out(got.length ? `<b>${list(got)}</b> · ${v.b} − ${v.a} = ${got.length} lần` : `a ≥ b: dãy <b>rỗng</b>, không lặp`);
      }, io.instant);
    },
  };
}
