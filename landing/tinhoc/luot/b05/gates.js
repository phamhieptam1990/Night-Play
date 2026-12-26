/* Ổ cắm cổng lôgic + khay ba mảnh; đom đóm tám trường hợp. Dùng cho cảnh 7 và 8. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../core/geo.js";
import { label, dotTexture, glow } from "../core/fx.js";
import { GATES } from "./logic.js";
import { sfx } from "../core/sound.js";
import { announce } from "../core/ui.js";

const TINT = { AND: "#ff8a4c", OR: "#2ec4b6", XOR: "#c77dff" };

function textSprite(t, size) {
  const s = label(t, { size, color: "#fff", halo: "rgba(10,10,45,1)" });
  s.userData.text = t;
  return s;
}
/* khối cổng: thân bo tròn đổi màu theo phép, chữ nằm trên mặt */
export function chip(ctx, at, w = 0.76, h = 0.62) {
  const g = new THREE.Group();
  g.position.set(...at);
  const b = new Builder();
  b.box(0, 0, 0, w, h, 0.3, "#ffffff", { r: 0.14, glow: 0.55 });
  const tint = new THREE.MeshBasicMaterial({ color: 0x343b72 });
  g.add(b.mesh(tint));
  ctx.group.add(g);
  ctx.actors.push(g);
  let name, sprite = null, pop = 1;
  return {
    group: g,
    color(c) { tint.color.set(c); },
    set(n) {
      if (n === name) return;
      name = n;
      pop = 0;
      tint.color.set(n ? TINT[n] || "#39427f" : "#343b72");
      if (sprite) g.remove(sprite);
      sprite = textSprite(n || "?", n ? 0.36 : 0.5);
      sprite.position.z = 0.2;
      g.add(sprite);
    },
    tick(dt, lift) {
      pop = Math.min(1, pop + dt * 3.5);
      g.scale.setScalar(1 + Math.sin(pop * Math.PI) * 0.18);
      g.position.y += (at[1] + lift - g.position.y) * Math.min(1, dt * 12);
    },
  };
}

export function gateBoard(ctx, { circ, key, sockets, tray, change }) {
  let held = null;
  const slots = sockets.map((at) => chip(ctx, at, 0.8));
  const pieces = tray.map((at, i) => { const c = chip(ctx, at, 0.86); c.set(GATES[i]); return c; });
  slots.forEach((s) => s.set(null));
  const names = ["g1", "g2"];
  const sync = () => {
    names.forEach((n, i) => {
      slots[i].set(circ[n]);
      hots[i].el.setAttribute("aria-label", `Ổ cổng ${i + 1}: ${circ[n] || "trống"}. Chạm để cắm`);
    });
  };
  const hots = sockets.map((at, i) => ctx.hot({
    label: `Ổ cổng ${i + 1}: trống. Chạm để cắm`, at: [at[0], at[1], at[2] + 0.2], size: 1.0, key: `${key}-slot${i}`, hint: false,
    tap: () => {
      const n = names[i];
      circ[n] = held || GATES[(GATES.indexOf(circ[n]) + 1) % 3];
      pick(null);
      sync();
      sfx.clack(1);
      announce(`Ổ ${i + 1} cắm ${circ[n]}`);
      tipsOff();
      change();
    },
  }));
  const trayHots = tray.map((at, i) => ctx.hot({
    label: `Mảnh cổng ${GATES[i]}`, at: [at[0], at[1], at[2] + 0.2], size: 1.0, key: `${key}-${GATES[i]}`, hint: key === "s7" && i === 0,
    tap: () => {
      pick(held === GATES[i] ? null : GATES[i]);
      sfx.tick();
      tipsOff();
      if (held) { hots.forEach((h) => h.el.classList.add("hint")); announce(`Đang cầm ${held}. Chạm một ổ để cắm`); }
    },
  }));
  function pick(n) {
    held = n;
    trayHots.forEach((h, i) => h.el.setAttribute("aria-pressed", String(GATES[i] === n)));
    if (!n) hots.forEach((h) => h.el.classList.remove("hint"));
  }
  function tipsOff() { trayHots.forEach((h) => h.el.classList.remove("hint")); }
  ctx.tick((dt) => {
    slots.forEach((s) => s.tick(dt, 0));
    pieces.forEach((c, i) => c.tick(dt, held === GATES[i] ? 0.35 : 0));
  });
  sync();
  return { sync, enter() {}, show(v) { hots.concat(trayHots).forEach((h) => (h.el.dataset.off = v ? "" : "1")); } };
}

/* tám đom đóm: sáng vàng = trường hợp này đã khớp; vòng to = trường hợp đang gạt */
export function fireflies(ctx, y, z) {
  const geo = new THREE.BufferGeometry(), pos = [], col = new Float32Array(24);
  const at = (i) => [-1.85 + i * 0.53, y + Math.sin((i / 7) * Math.PI) * 0.22, z];
  for (let i = 0; i < 8; i++) pos.push(...at(i));
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ map: dotTexture(), size: 0.56, vertexColors: true, transparent: true, depthWrite: false });
  const pts = new THREE.Points(geo, mat), ring = glow(0x9ff3ff, 0.95, 0.75);
  ctx.group.add(pts, ring);
  const c = new THREE.Color();
  let now = 0, count = 0;
  ctx.tick((dt, t) => {
    const p = at(now);
    ring.position.set(...p);
    ring.scale.setScalar(0.85 + (ctx.reduce ? 0 : Math.sin(t * 5) * 0.14));
  });
  return {
    get count() { return count; },
    paint(state, current) {
      now = current;
      count = 0;
      for (let i = 0; i < 8; i++) {
        const k = state(i >> 2, (i >> 1) & 1, i & 1);
        count += k;
        c.set(k ? "#ffd455" : "#5a63a8");
        col.set([c.r, c.g, c.b], i * 3);
      }
      geo.attributes.color.needsUpdate = true;
    },
  };
}
