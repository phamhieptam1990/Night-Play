/* Cảnh 1: bốn bộ phận đi trốn sau rèm, trong tủ, dưới gối, trong hộp đồ chơi; chiếc mũ chỉ giấu quả bóng. */
import { shape, group } from "../core/world.js";
import { monitor, tower, keyboard, mouse, CASE } from "../core/models-pc.js";
import { ball } from "../core/models-things.js";
import { smile } from "../core/draw2d.js";

const CURTAIN = "#ff6f91", WOOD = "#d9975a";

function curtain() {
  const cloth = group(shape((b) => {
    for (let i = 0; i < 6; i++) b.cyl(-0.75 + i * 0.3, 0.8, 0, 0.17, 0.19, 1.6, i % 2 ? CURTAIN : "#ff8aa8", { seg: 14 });
  }));
  cloth.position.x = -0.05;
  const g = group(shape((b) => {
    b.cyl(0, 1.68, 0, 0.05, 0.05, 2.1, WOOD, { rz: Math.PI / 2 });
    for (const x of [-1.05, 1.05]) b.ball(x, 1.68, 0, 0.1, "#ffc53d");
  }), cloth);
  g.userData.cloth = cloth;
  return g;
}
function cabinet() {
  const door = group(shape((b) => { b.box(0.55, 0.75, 0, 1.08, 1.42, 0.09, "#8fd3b6", { r: 0.03 }); b.ball(0.93, 0.75, 0.09, 0.09, "#ffc53d"); }));
  door.position.set(-0.55, 0, 0.45);
  const g = group(shape((b) => {
    b.box(0, 0.75, -0.42, 1.3, 1.5, 0.08, "#4f9c84");
    for (const x of [-0.62, 0.62]) b.box(x, 0.75, 0, 0.12, 1.5, 0.95, "#5cb89a", { r: 0.03 });
    b.box(0, 1.53, 0, 1.4, 0.14, 1.02, "#5cb89a", { r: 0.04 });
    b.box(0, 0.04, 0, 1.3, 0.1, 0.95, "#5cb89a", { r: 0.02 });
  }), door);
  g.userData.door = door;
  return g;
}
const cushion = () => group(shape((b) => {
  b.box(0, 0.24, 0, 1.3, 0.46, 1, "#8f7bf0", { r: 0.2 });
  b.ball(0, 0.48, 0, 0.09, "#ffc53d", { ky: 0.5 });
}));
function toybox() {
  const lid = group(shape((b) => { b.box(0, 0.08, 0.5, 1.75, 0.17, 1.02, "#ffb13d", { r: 0.06 }); b.ball(0, 0.22, 0.6, 0.12, "#ff5d73"); }));
  lid.position.set(0, 0.64, -0.5);
  const g = group(shape((b) => {
    b.box(0, 0.32, 0, 1.65, 0.64, 0.92, "#4cb2fa", { r: 0.07 });
    for (const x of [-0.5, 0, 0.5]) b.ball(x, 0.32, 0.47, 0.13, "#fff", { kz: 0.25 });
  }), lid);
  g.userData.lid = lid;
  return g;
}
const hat = () => group(shape((b) => {
  b.cyl(0, 0.05, 0, 0.62, 0.62, 0.08, "#35436e", { seg: 26 });
  b.cyl(0, 0.44, 0, 0.36, 0.4, 0.72, "#35436e", { seg: 26 });
  b.cyl(0, 0.18, 0, 0.42, 0.43, 0.16, "#ff5d73", { seg: 26 });
}));

export function s1(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.3, -3.0, 1.75, 2.6, 3.0] : [-2.9, -0.3, -1.5, 2.9, 2.4, 1.6], { yaw: 0, pitch: tall ? 0.72 : 0.46, lift: tall ? 0.1 : 0.24 }, true);
  ctx.add(shape((b) => b.box(0, -0.12, 0, tall ? 3.8 : 6, 0.2, tall ? 6.6 : 3.4, "#f3c592", { r: 0.08 })));
  const SPOT = tall
    ? { manhinh: [-0.8, 0, -2.3], thanmay: [0.95, 0, -2.35], chuot: [-0.95, 0, 0.1], banphim: [0.8, 0, 0.35], mu: [-0.1, 0, 2.55] }
    : { manhinh: [-1.9, 0, -0.75], thanmay: [0.2, 0, -0.85], chuot: [-1.3, 0, 0.65], banphim: [1.9, 0, -0.1], mu: [0.45, 0, 1.3] };
  const found = ctx.mem("found", () => new Set());
  ctx.say("s1");

  const PARTS = {
    manhinh: { part: monitor(CASE.grey), s: 0.86, hide: [0, 0, -0.35], out: [0, 0.05, 0.45], label: "Tấm rèm" },
    thanmay: { part: tower(CASE.grey), s: 0.8, hide: [0, 0.1, -0.05], out: [0, 0.1, 0.8], label: "Cái tủ" },
    chuot: { part: mouse(CASE.blue), s: 0.95, hide: [0, 0.02, 0.1], out: [0, 0.55, 0.45], label: "Cái gối" },
    banphim: { part: keyboard(CASE.grey), s: 0.82, hide: [0, 0.1, 0], out: [0, 1.0, 0.35], label: "Hộp đồ chơi" },
  };
  const COVER = { manhinh: curtain(), thanmay: cabinet(), chuot: cushion(), banphim: toybox() };
  const R = { manhinh: [0.85, 0.8], thanmay: [0.75, 0.75], chuot: [0.65, 0.3], banphim: [0.8, 0.45] };
  const OPEN = {
    manhinh: (c) => ctx.tween(600, (k) => { c.userData.cloth.scale.x = 1 - 0.8 * k; c.userData.cloth.position.x = -0.05 - 0.72 * k; }),
    thanmay: (c) => ctx.tween(500, (k) => (c.userData.door.rotation.y = -1.9 * k)),
    chuot: (c) => ctx.tween(500, (k) => { c.position.x = SPOT.chuot[0] - 0.55 * k; c.rotation.z = 0.5 * k; c.position.y = 0.2 * k; }),
    banphim: (c) => ctx.tween(500, (k) => (c.userData.lid.rotation.x = -1.7 * k)),
  };
  for (const key in PARTS) {
    const p = PARTS[key], spot = SPOT[key], c = ctx.add(COVER[key], ...spot);
    p.part.scale.setScalar(p.s);
    ctx.add(p.part, spot[0] + p.hide[0], spot[1] + p.hide[1], spot[2] + p.hide[2]);
    const open = async () => {
      if (!ctx.touch.get(key)) return;
      ctx.touch.off(key);
      found.add(key);
      ctx.sfx.swoosh();
      await OPEN[key](c);
      if (!ctx.alive()) return;
      await ctx.fly(p.part, spot.map((v, i) => v + p.out[i]), 520, 0.8);
      p.part.userData.show?.(smile);
      ctx.sfx.power();
      ctx.squash(p.part, 0.2);
      ctx.say(key);
      ctx.bit.cheer();
      if (found.size === 4) { await ctx.voiceDone(); ctx.done(); }
    };
    if (found.has(key)) {
      OPEN[key](c);
      p.part.position.set(...spot.map((v, i) => v + p.out[i]));
      p.part.userData.show?.(smile);
    } else ctx.touch.add({ key, obj: c, r: R[key][0], off: [0, R[key][1], 0], label: p.label, tap: open, move: open, bob: key !== "thanmay" });
  }
  const h = ctx.add(hat(), ...SPOT.mu);
  const b = ball();
  b.scale.setScalar(0.6);
  b.visible = false;
  ctx.add(b, ...SPOT.mu);
  ctx.touch.add({
    key: "mu", obj: h, r: 0.55, off: [0, 0.4, 0], label: "Chiếc mũ",
    async tap() {
      ctx.say("trong");
      ctx.bit.mood("happy");
      b.visible = true;
      ctx.sfx.meow();
      await ctx.tween(1400, (k, raw) => {
        h.position.y = Math.sin(Math.PI * raw) * 1.0;
        h.rotation.z = Math.sin(Math.PI * raw) * 0.6;
      }, (k) => k);
      b.visible = false;
    },
  });
  ctx.touch.hint(() => { const k = Object.keys(PARTS).find((x) => ctx.touch.get(x)); return k && [k]; });
}
