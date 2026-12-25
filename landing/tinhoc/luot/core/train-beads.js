/* Dây hạt chữ (dùng chung b24, b25): mỗi hạt một kí tự, số chỉ số dưới (và số âm trên), dài thì xuống hàng.
   makeBeads(parent, mat, o) -> set(chữ), spot(i), states(f), index(dương, âm), yank(i). Cần tickTweens trong vòng vẽ. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { panel, round, fit, tween, ease } from "./kit-nha-may.js";
import { tag } from "../b19/world.js";
import { mesh, flat } from "./train-world.js";

export const STEP = 1.04, ROW = 1.9;
export const BEADS = ["#ff4f87", "#1fb6e8", "#ffa91f", "#8b5cf6", "#17bf8f", "#ff6a45"];
/* on: viền vàng to lên; dim: nhỏ lại, nhạt; bad: viền đỏ; good: viền xanh lá; off: ẩn */
const LOOK = { on: ["#ffd000", 1.12], bad: ["#ff1f3d", 1.06], good: ["#14b85a", 1.1], dim: [null, 0.78], off: [null, 0.001], "": [null, 1] };

function makeBead(root, mat) {
  const g = new THREE.Group();
  root.add(g);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.6, 30), flat("#ffd000", { depthWrite: false }));
  ring.position.z = -0.05;
  ring.visible = false;
  const face = panel(0.66, 0.66, null, { px: 200 });
  face.position.z = 0.47;
  g.add(ring, face);
  let ball = null, key = "";
  const bead = {
    group: g, ch: "", state: "",
    paint(ch, color, dim) {
      const k = `${ch}|${color}|${dim}`;
      if (k === key) return;
      key = k;
      bead.ch = ch;
      const space = ch === " ", c = dim || space ? "#c9d6e2" : color;
      if (ball) { g.remove(ball); ball.geometry.dispose(); }
      ball = mesh(mat, (b) => {
        b.ball(0, 0, 0, space ? 0.34 : 0.44, c, { glow: 0.28, seg: 22, seg2: 16 });
        b.cyl(0, 0, 0, 0.11, 0.11, space ? 0.8 : 0.98, "#fff6e0", { rz: Math.PI / 2, seg: 10, glow: 0.3 });
      });
      g.add(ball);
      face.redraw((x, W, H) => {
        round(x, 6, 6, W - 12, H - 12, (W - 12) / 2, "#ffffff");
        if (space) { x.strokeStyle = "#4a6272"; x.lineWidth = 9; x.setLineDash([14, 10]); x.beginPath(); x.arc(W / 2, H / 2, W / 2 - 14, 0, 7); x.stroke(); x.setLineDash([]); }
        fit(x, space ? "␣" : ch, W / 2, H / 2 + 6, W - 34, H * 0.66, dim ? "#3f5563" : "#12233d");
      });
      g.traverse((m) => (m.layers.mask = root.layers.mask));
    },
    look(s) {
      if (s === bead.state) return;
      bead.state = s;
      const [c, k] = LOOK[s] || LOOK[""];
      ring.visible = !!c;
      if (c) ring.material.color.set(c);
      g.scale.setScalar(k);
    },
    drop() {
      root.remove(g);
      g.traverse((m) => { if (!m.isMesh) return; m.geometry.dispose(); m.material.map?.dispose(); });
    },
  };
  return bead;
}

/* o: { y: cao hàng dưới cùng, z, maxPer, rope: màu dây, posts: có cột } */
export function makeBeads(parent, mat, o = {}) {
  const root = new THREE.Group();
  root.layers.mask = parent.layers.mask;
  parent.add(root);
  const deco = new THREE.Group();
  root.add(deco);
  let beads = [], text = "", per = 1, rows = 1, maxPer = o.maxPer || 12, pos = false, neg = false, colorOf = (i) => BEADS[i % BEADS.length];
  const marks = [];
  const z = o.z || 0, y0 = o.y ?? 0.5;

  function spot(i) {
    const r = Math.max(0, Math.min(rows - 1, Math.floor(i / per))), c = i - r * per;
    return [(c - (per - 1) / 2) * STEP, y0 + (rows - 1 - r) * ROW, z];
  }
  function ropes() {
    deco.children.forEach((m) => m.geometry.dispose());
    deco.clear();
    if (!beads.length) return;
    const x = ((per - 1) / 2) * STEP + 0.78;
    deco.add(mesh(mat, (b) => {
      for (let r = 0; r < rows; r++) {
        const y = y0 + (rows - 1 - r) * ROW;
        b.cyl(0, y, z, 0.045, 0.045, x * 2, o.rope || "#7a3db8", { rz: Math.PI / 2, seg: 8, glow: 0.4 });
        if (o.posts === false) continue;
        for (const dx of [-x, x]) b.ball(dx, y, z, 0.14, "#ffd23f", { glow: 0.5, seg: 12 });
      }
      if (o.posts === false) return;
      const h = y0 + (rows - 1) * ROW + 0.5;
      for (const dx of [-x, x]) b.cyl(dx, h / 2 - 0.3, z - 0.12, 0.07, 0.09, h + 0.2, "#2b7fb8", { seg: 10, glow: 0.2 });
    }));
    deco.traverse((m) => (m.layers.mask = root.layers.mask));
  }
  function labels() {
    marks.forEach(([a, b], i) => {
      const on = i < beads.length, p = on ? spot(i) : [0, 0, 0];
      a.move(p[0], p[1] - 0.7, z + 0.55).set(on && pos ? String(i) : "");
      b.move(p[0], p[1] + 0.74, z + 0.5).set(on && neg ? String(i - beads.length) : "");
    });
  }
  function place() {
    const n = beads.length;
    per = Math.max(1, Math.min(n, maxPer));
    rows = Math.max(1, Math.ceil(n / per));
    per = Math.ceil(n / rows) || 1;
    beads.forEach((b, i) => b.group.position.set(...spot(i)));
    ropes();
    labels();
  }
  const api = {
    group: root, spot,
    get beads() { return beads; }, get text() { return text; }, get per() { return per; }, get rows() { return rows; }, get n() { return beads.length; },
    /* đổi chữ; cùng độ dài thì giữ hạt, chỉ sơn lại */
    set(s, color) {
      if (color) colorOf = color;
      const chars = [...s];
      text = s;
      const same = chars.length === beads.length;
      while (beads.length > chars.length) beads.pop().drop();
      while (beads.length < chars.length) beads.push(makeBead(root, mat));
      while (marks.length < chars.length) marks.push([tag(root, 0.42, "#0b2f55"), tag(root, 0.4, "#9a0f3f")]);
      beads.forEach((b, i) => { b.paint(chars[i], colorOf(i), false); b.look(""); });
      if (same) labels(); else place();
      return api;
    },
    max(n) { if (n !== maxPer) { maxPer = n; place(); } },
    /* f(i) -> "on" | "dim" | "bad" | "good" | "off" | "" */
    states(f) { beads.forEach((b, i) => b.look(f(i) || "")); },
    index(p, m = neg) { pos = p; neg = m; labels(); },
    /* giật hạt i ra khỏi dây; dây giữ lại, bật về chỗ cũ */
    yank(i, ms = 900) {
      const b = beads[i];
      if (!b) return Promise.resolve();
      const a = new THREE.Vector3(...spot(i));
      return tween(ms, (k, raw) => {
        const pull = Math.sin(Math.min(1, raw * 1.7) * Math.PI) * 0.9 * (raw < 0.6 ? 1 : 0);
        const shake = raw > 0.55 ? Math.sin(raw * 60) * (1 - raw) * 0.22 : 0;
        b.group.position.set(a.x + shake, a.y + pull * 0.55, a.z + pull);
        if (raw >= 1) b.group.position.copy(a);
      }, (k) => k);
    },
    /* hạt i bay từ chỗ from tới chỗ của nó */
    arrive(i, from, ms = 460) {
      const b = beads[i];
      if (!b) return Promise.resolve();
      const to = new THREE.Vector3(...spot(i)), a = new THREE.Vector3(...from);
      b.group.position.copy(a);
      return tween(ms, (k, raw) => { b.group.position.lerpVectors(a, to, k); b.group.position.y += Math.sin(Math.PI * raw) * 0.5; }, ease.io);
    },
    /* hộp bao (x0, y0, x1, y1) gồm cả cột và số */
    bounds() {
      const x = ((per - 1) / 2) * STEP + 0.9;
      return [-x, y0 - (pos ? 1 : 0.55), x, y0 + (rows - 1) * ROW + (neg ? 1.05 : 0.55)];
    },
  };
  return api;
}
