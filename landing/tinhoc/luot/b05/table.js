/* Cảnh 6: bốn ô cửa sổ hàng xóm = bốn cách gạt p, q. Đổi biển AND OR XOR NOT; cửa còn rèm thì chạm để tua lại. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { shell } from "./house.js";
import { makeBit, makeCat } from "./actors.js";
import { CAP, OPS, known, save, finish } from "./logic.js";
import { glow } from "../core/fx.js";
import { drawWindow, drawSigns, WIN_W, WIN_H, SIGN_W, SIGN_H } from "./windows.js";
import { sfx } from "../core/sound.js";
import { announce } from "../core/ui.js";

const NAMES = ["AND", "OR", "XOR", "NOT"];
const FLOOR = { AND: 1, OR: 2, XOR: 4, NOT: 3 };
const ROWS = [[0, 0], [0, 1], [1, 0], [1, 1]];
const AT = [[-1.32, 2.02], [1.32, 2.02], [-1.32, 0.66], [1.32, 0.66]];
const value = (op, a, b) => (op === "NOT" ? 1 - a : OPS[op](a, b));

function panel(ctx, w, h, pw, ph, x, y) {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  mesh.position.set(x, y, -2.45);
  ctx.group.add(mesh);
  return { g: cv.getContext("2d"), tex };
}

export function study(ctx) {
  shell(ctx.b, { wall: "#3b3a78", floor: "#8a6a5c", trim: "#2c2758", spots: [] });
  let op = 0, dirty = true, clock = 0, redraw = 0;
  const signs = panel(ctx, SIGN_W, SIGN_H, 5.6, (5.6 * SIGN_H) / SIGN_W, 0, 3.22);
  const wins = AT.map(([x, y]) => panel(ctx, WIN_W, WIN_H, 1.66, (1.66 * WIN_H) / WIN_W, x, y - 0.08));
  const halos = AT.map(([x, y]) => {
    const s = glow(0xffc45e, 2.7, 0);
    s.position.set(x, y + 0.1, -2.35);
    ctx.group.add(s);
    return s;
  });
  const open = [0, 0, 0, 0];
  const count = (n) => ROWS.filter(([a, b]) => known(NAMES[n], a, b)).length;
  const all = () => NAMES.every((_, n) => count(n) === 4);
  const text = () => CAP.s6[all() ? 1 : 0];

  function draw() {
    const name = NAMES[op];
    drawSigns(signs.g, NAMES, op, NAMES.map((_, n) => count(n)));
    signs.tex.needsUpdate = true;
    ROWS.forEach(([a, b], r) => {
      const v = known(name, a, b) ? value(name, a, b) : null;
      drawWindow(wins[r].g, { a, b, v, open: open[r], sway: ctx.reduce ? 0 : Math.sin(clock * 4 + r * 1.7) });
      wins[r].tex.needsUpdate = true;
      halos[r].material.opacity = v === 1 ? 0.45 * open[r] : 0;
    });
  }

  const cells = ROWS.map(([a, b], r) => ctx.hot({
    label: "", size: 1.3, at: [AT[r][0], AT[r][1], -2.3], key: `t-AND${a}${b}`,
    tap: () => {
      const name = NAMES[op];
      if (known(name, a, b)) {
        sfx.tick();
        ctx.say(name === "NOT" ? `p là ${a} thì NOT p là ${1 - a}` : `${a} ${name} ${b} = ${value(name, a, b)}`);
      } else {
        announce(`Tua lại ở tầng ${FLOOR[name] + 1}`);
        ctx.replay(FLOOR[name], a, b);
      }
    },
  }));
  const tabs = NAMES.map((name, n) => ctx.hot({
    label: `Biển ${name === "NOT" ? "NOT p" : name}`, size: 1.0, at: [-2.1 + n * 1.4, 3.3, -2.3], key: "op-" + name,
    tap: () => { sfx.tick(); pick(n); ctx.say(name === "NOT" ? "NOT chỉ nhìn p, mặc kệ q." : text()); },
  }));
  function labels() {
    const name = NAMES[op];
    ROWS.forEach(([a, b], r) => {
      const h = cells[r].el, v = known(name, a, b) ? `${value(name, a, b)}` : "chưa thử, chạm để xem lại";
      h.dataset.k = `t-${name}${a}${b}`;
      h.setAttribute("aria-label", `p ${a}, q ${b}, ${name}: ${v}`);
    });
    tabs.forEach((t, n) => t.el.setAttribute("aria-pressed", String(n === op)));
  }
  function pick(n) {
    op = n;
    open.fill(ctx.reduce ? 1 : 0);
    labels();
    dirty = true;
  }

  const bit = makeBit(ctx, -0.55, 0, 1.1, 0.8);
  makeCat(ctx, 1.0, 0, 1.2, 0.8);
  ctx.tick((dt) => {
    clock += dt;
    open.forEach((v, r) => { if (v < 1) { open[r] = Math.min(1, v + dt * (2.4 - r * 0.3)); dirty = true; } });
    redraw += dt;
    if (dirty || (!ctx.reduce && redraw > 0.08)) { draw(); dirty = false; redraw = 0; }
  });
  pick(0);
  draw();
  return {
    cap: text,
    box: [-2.85, 0, -2.5, 2.85, 3.75, -2.3],
    view: { yaw: 0.07, pitch: 0.3, lift: 0.2 },
    zoom: 1,
    enter() {
      open.fill(ctx.reduce ? 1 : 0);
      labels();
      dirty = true;
      if (all() && finish("s6")) { sfx.win(); bit.cheer(); ctx.solved(); }
      else if (Object.keys(save.seen).length) ctx.nudge();
    },
  };
}
