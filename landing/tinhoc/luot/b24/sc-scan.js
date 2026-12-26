/* Cảnh 5-6: rây số lẻ (duyệt hai cách); khung hai hạt trượt đi dò xâu con. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { beadScene } from "../core/train-beads-scene.js";
import { STEP } from "../core/train-beads.js";
import { picks, walk } from "../core/train-scene.js";
import { mesh } from "../core/train-world.js";
import { DIGITS } from "./levels.js";

/* cái rây: vành tròn có lưới và tay cầm */
function sieve(env, group) {
  const g = mesh(env.mat, (b) => {
    b.torus(0, 0, 0, 0.58, 0.09, "#8b5cf6", { rx: Math.PI / 2, glow: 0.4 });
    for (const x of [-0.3, 0, 0.3]) { b.box(x, 0, 0, 0.04, 0.04, 1, "#d9c8ff", { glow: 0.5 }); b.box(0, 0, x, 1, 0.04, 0.04, "#d9c8ff", { glow: 0.5 }); }
    b.cyl(0.95, 0, 0, 0.08, 0.08, 0.6, "#ffb02e", { rz: Math.PI / 2, glow: 0.3 });
  });
  group.add(g);
  return g;
}
/* tô hứng hạt */
function bowl(env, group) {
  const g = mesh(env.mat, (b) => {
    b.cyl(0, 0, 0, 1.75, 1.0, 0.36, "#1fb6e8", { seg: 26, glow: 0.3 });
    b.torus(0, 0.19, 0, 1.75, 0.08, "#ffffff", { rx: Math.PI / 2, glow: 0.6, seg: 30 });
  });
  g.scale.z = 0.45;
  g.position.set(0, -0.08, -0.35);
  group.add(g);
  return g;
}

export function sieveScene(env) {
  const s = beadScene(env, { kind: "market", top: 1.2 }), str = s.string({ y: 2.7 }), out = s.string({ y: 0.42, rope: "#17986f", posts: false });
  str.set(DIGITS);
  str.index(true);
  bowl(env, s.group);
  const ring = sieve(env, s.group), board = s.board(4.2), goal = new THREE.Vector3(), tried = new Set();
  const over = (i) => { const p = str.spot(i); goal.set(p[0], p[1] - 0.82, p[2] + 0.1); };
  s.add({ tick(dt) { ring.position.lerp(goal, Math.min(1, dt * 9)); } });
  const bar = picks(env, "Cách duyệt", [["ch", "for ch in s"], ["i", "range(len(s))"]], (way) => { env.put({ way }); s.set(env.p()); env.reframe(); env.play(); });
  s.tools = bar;
  s.set = (p) => {
    bar.buttons.ch.setAttribute("aria-pressed", String(p.way === "ch"));
    bar.buttons.i.setAttribute("aria-pressed", String(p.way !== "ch"));
    str.set(DIGITS);
    out.set("");
    board.set('skq = ""');
    over(0);
    ring.position.copy(goal);
    s.fit();
  };
  s.run = async (p, res, me) => {
    s.set(p);
    let i = -1, got = "";
    const done = await walk(env, me, res.trace, async (st) => {
      const k = p.way === "ch" ? (st.vars.ch === undefined ? -1 : i) : Number(st.vars.i ?? -1);
      const head = env.lv().code(p)[st.line];
      if (/^for /.test(head)) {
        if (i + 1 < DIGITS.length) { i++; over(i); str.states((n) => (n === i ? "on" : n < i ? "dim" : "")); env.sfx.roll(i); }
        return 200;
      }
      if (/skq \+ ch/.test(head)) {
        got += DIGITS[p.way === "ch" ? i : k];
        out.set(got);
        await out.arrive(got.length - 1, str.spot(i));
        board.set(`skq = "${got}"`);
        return 80;
      }
      return 140;
    });
    if (!done) return null;
    str.states(() => "");
    tried.add(p.way);
    env.sfx.yes();
    const both = tried.size === 2;
    const kind = p.c === "!=" ? "lẻ" : "chẵn";
    return { ok: both, cap: both ? `Hai cách duyệt đều được "${got}".` : `Lọc số ${kind}: "${got}". Thử cách duyệt kia.` };
  };
  return s;
}

/* khung vàng ôm đúng hai hạt */
function frame(env, group) {
  const w = STEP * 2 - 0.02;
  const g = mesh(env.mat, (b) => {
    for (const y of [-0.62, 0.62]) b.box(0, y, 0.5, w, 0.1, 0.1, "#ffc400", { r: 0.04, glow: 0.7 });
    for (const x of [-w / 2, w / 2]) b.box(x, 0, 0.5, 0.1, 1.34, 0.1, "#ffc400", { r: 0.04, glow: 0.7 });
  });
  group.add(g);
  return g;
}

export function scanScene(env) {
  const s = beadScene(env, { kind: "market", top: 1.3 }), str = s.string({ y: 1.2 }), board = s.board(4.4);
  const box = frame(env, s.group), goal = new THREE.Vector3(), seen = new Set();
  s.add({ tick(dt) { box.position.lerp(goal, Math.min(1, dt * 9)); } });
  const over = (i) => { const p = str.spot(i); goal.set(p[0] + STEP / 2, p[1], p[2]); };
  const color = (p) => (i) => (p.S[i + 1] === "0" ? "#1fb6e8" : p.S[i + 1] === "1" ? "#ff4f87" : ["#ffa91f", "#8b5cf6"][i % 2]);
  s.set = (p) => {
    str.set(p.S.slice(1, -1), color(p));
    str.index(true);
    board.set("kq = False");
    over(0);
    box.position.copy(goal);
    s.fit();
  };
  s.run = async (p, res, me) => {
    s.set(p);
    const S = p.S.slice(1, -1), q = p.q.slice(1, -1);
    let found = false;
    const done = await walk(env, me, res.trace, async (st) => {
      const i = Number(st.vars.i ?? -1), head = env.lv().code(p)[st.line];
      if (/if S\[/.test(head)) {
        over(i);
        const hit = S.slice(i, i + 2) === q;
        str.states((n) => (n === i || n === i + 1 ? (hit ? "good" : "on") : ""));
        if (hit) env.sfx.yes(); else env.sfx.roll(i);
        return 520;
      }
      if (/kq = True/.test(head)) { found = true; board.set("kq = True", "#0b6b3a"); return 260; }
      return 110;
    });
    if (!done) return null;
    seen.add(found);
    if (!found) { env.sfx.no(); str.states(() => "dim"); board.set("kq = False", "#b4123a"); }
    const both = seen.size === 2;
    const cap = found ? `Khung trùng: "${q}" in "${S}" là True. Thử xâu "111" hoặc "ba".`
      : `Không chỗ nào liền nhau đúng "${q}": "${q}" in "${S}" là False.`;
    return { ok: both, cap };
  };
  return s;
}
