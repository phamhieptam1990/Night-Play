/* Cảnh 6: bảng chân trị tự xếp từ những lần đã thử. Ô "?" chạm để tua lại đúng tình huống ở tầng đó. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { shell } from "./house.js";
import { makeBit, makeCat } from "./actors.js";
import { CAP, OPS, known, save, finish } from "./logic.js";
import { glow } from "../core/fx.js";
import { bulbArt } from "./bulbs.js";
import { sfx } from "../core/sound.js";
import { announce } from "../core/ui.js";

const CW = 1080, CH = 1000, BW = 5.5, BH = (BW * CH) / CW;
const COLS = [{ op: "AND", x: 350, f: 1 }, { op: "OR", x: 555, f: 2 }, { op: "XOR", x: 760, f: 4 }, { op: "NOT", x: 965, f: 3, name: "NOT p" }];
const ROWS = [[0, 0], [0, 1], [1, 0], [1, 1]];
const rowY = (r) => 260 + r * 188;
const value = (op, a, b) => (op === "NOT" ? 1 - a : OPS[op](a, b));

export function study(ctx) {
  shell(ctx.b, { wall: "#7c6fb8", floor: "#8a6a5c", trim: "#453a7a", spots: [] });
  const cv = document.createElement("canvas");
  cv.width = CW; cv.height = CH;
  const g = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false }));
  board.position.set(0, 2.15, 0);
  board.rotation.order = "YXZ";
  board.rotation.set(-0.5, 0.43, 0);
  board.renderOrder = 3;
  ctx.group.add(board);
  ctx.actors.push(board);
  const local = (cx, cy) => {
    const v = new THREE.Vector3((cx / CW - 0.5) * BW, (0.5 - cy / CH) * BH, 0);
    return v.applyEuler(board.rotation).add(board.position);
  };

  const shown = new Set(), pops = new Map();
  let flash = null, flashT = 0, dirty = true;
  const art = bulbArt(g);
  function draw(t) {
    g.clearRect(0, 0, CW, CH);
    art.back(CW, CH);
    art.title("p   q", 135, 100, "#fff", 62);
    COLS.forEach((c) => { art.title(c.name || c.op, c.x, 100, "#ffdf8c", c.name ? 50 : 64); art.cord(c.x, 140, rowY(3)); });
    ROWS.forEach(([a, b], r) => {
      art.lever(85, rowY(r), a);
      art.lever(190, rowY(r), b);
      COLS.forEach((c) => {
        const key = c.op + a + b, y = rowY(r);
        if (shown.has(key)) art.bulb(c.x, y, value(c.op, a, b), Math.min(1.45, pops.get(key) ?? 1), flash === key);
        else art.unknown(c.x, y, ctx.reduce ? 0 : Math.sin(t * 2.6 + r + c.x) * 0.07);
      });
    });
    tex.needsUpdate = true;
  }

  /* đốm sáng bay từ các tầng đã chơi về ô của nó */
  const orbs = [];
  function collect() {
    let n = 0;
    COLS.forEach((c) => ROWS.forEach(([a, b], r) => {
      const key = c.op + a + b;
      if (shown.has(key) || !known(c.op, a, b)) return;
      if (ctx.reduce) { shown.add(key); return; }
      const to = local(c.x, rowY(r));
      const s = glow(0xffd36b, 0.9, 0);
      ctx.group.add(s);
      orbs.push({ s, key, to, from: new THREE.Vector3(to.x * 0.3 - 1 + (n % 3), 6.5, 1), k: -n * 0.11 });
      n++;
    }));
    dirty = true;
  }
  const total = () => COLS.length * ROWS.length;
  const text = () => CAP.s6[shown.size + orbs.length >= total() ? 1 : 0];

  COLS.forEach((c) => ROWS.forEach(([a, b], r) => {
    const name = c.op === "NOT" ? `NOT ${a}, khi p q là ${a} ${b}` : `${a} ${c.op} ${b}`;
    const h = ctx.hot({
      label: name, size: 0.86, key: `t-${c.op}${a}${b}`, at: local(c.x, rowY(r)).toArray(),
      tap: () => {
        const key = c.op + a + b;
        if (known(c.op, a, b)) {
          flash = key; flashT = 1.4; dirty = true;
          sfx.tick();
          const line = c.op === "NOT" ? `NOT ${a} = ${1 - a}` : `${a} ${c.op} ${b} = ${value(c.op, a, b)}`;
          ctx.say(line);
        } else {
          announce(`Tua lại ${name} ở tầng ${c.f + 1}`);
          ctx.replay(c.f, a, b);
        }
      },
    });
    h.el.dataset.cell = c.op + a + b;
  }));

  const bit = makeBit(ctx, 0.5, 0, 2.9, 0.7);
  makeCat(ctx, 2.2, 0, 1.5, 0.85);
  let clock = 0, redraw = 0;
  ctx.tick((dt, t) => {
    clock = t;
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      o.k += dt * 1.25;
      if (o.k < 0) continue;
      const e = 1 - Math.pow(1 - Math.min(1, o.k), 3);
      o.s.position.lerpVectors(o.from, o.to, e);
      o.s.position.x += Math.sin(e * Math.PI) * 1.2;
      o.s.material.opacity = 1;
      o.s.renderOrder = 4;
      o.s.material.depthTest = false;
      if (o.k >= 1) {
        ctx.group.remove(o.s);
        orbs.splice(i, 1);
        shown.add(o.key);
        pops.set(o.key, 1.45);
        dirty = true;
        sfx.tick();
        if (!orbs.length && shown.size === total()) { ctx.say(CAP.s6[1]); sfx.win(); bit.cheer(); if (finish("s6")) ctx.solved(); }
      }
    }
    pops.forEach((v, k) => { if (v > 1) { pops.set(k, Math.max(1, v - dt * 2)); dirty = true; } });
    if (flash && (flashT -= dt) <= 0) { flash = null; dirty = true; }
    redraw += dt;
    if (dirty || (!ctx.reduce && redraw > 0.066 && shown.size < total())) { draw(t); dirty = false; redraw = 0; }
  });
  draw(0);
  return {
    cap: text,
    box: [-2.75, -0.15, -0.9, 2.75, 4.45, 1.0],
    zoom: 1,
    enter() { collect(); draw(clock); if (Object.keys(save.seen).length) ctx.nudge(); },
  };
}
