/* Cảnh 3: hai giỏ xâu đi qua máy ép int(). Cảnh 4: phễu int() / float() nhận x, kẹt thì bốc khói ValueError. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { scene, mesh, tag } from "../core/garden-io-scene.js";
import { makeCard, makeSprouts } from "../core/garden-io-props.js";
import { makeBasket, mover } from "../b17/world.js";

/* khói: vài quả cầu xám bay lên */
function smoke(s, env, x, y, z) {
  const balls = Array.from({ length: 7 }, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: "#8a8f99", transparent: true }));
    m.visible = false;
    s.group.add(m);
    return m;
  });
  let k = 1;
  s.add({ tick(dt) {
    if (k >= 1) return;
    k = Math.min(1, k + dt / 1.3);
    balls.forEach((m, i) => {
      const t = Math.max(0, k * 1.6 - i * 0.09);
      m.visible = t > 0 && k < 1;
      m.position.set(x + Math.sin(i * 2.3) * 0.3 * t, y + t * 0.8, z + Math.cos(i * 1.7) * 0.2);
      m.scale.setScalar(0.6 + t);
      m.material.opacity = Math.max(0, 0.85 - t * 0.6);
    });
  } });
  return { puff: () => (k = env.reduce ? 1 : 0), stop: () => { k = 1; balls.forEach((m) => (m.visible = false)); } };
}

export function intScene(env) {
  const s = scene(env, { seed: 83, front: 1.6, robot: 0.66 }), board = s.board;
  const X = [-1.12, 1.12];
  const cards = X.map((x, i) => {
    s.add(makeBasket(s.group, env.mat, x, -0.15, { name: "ab"[i], r: 0.46, size: 0.4 }));
    return s.add(makeCard(s.group, env.mat, env.reduce, { w: 0.72, h: 0.62 }));
  });
  const seat = (i) => [X[i], 0.44, -0.15];
  s.group.add(mesh(env.mat, (b) => {
    for (const x of [-0.42, 0.42]) b.box(x, 0.35, -0.2, 0.14, 1.3, 0.3, "#3c6b85", { r: 0.04 });
    b.box(0, -0.18, -0.15, 1.02, 0.22, 0.62, "#3c6b85", { r: 0.05 });
    b.box(0, 1.02, -0.2, 1.06, 0.3, 0.44, "#39b6e8", { r: 0.08, glow: 0.3 });
  }));
  tag(s.group, 0.27).move(0, 1.02, 0.06).set("int()");
  const piston = mesh(env.mat, (b) => {
    b.cyl(0, 0.2, 0, 0.07, 0.07, 0.45, "#c3d5de", { seg: 8 });
    b.box(0, -0.06, 0, 0.62, 0.14, 0.4, "#ffd23f", { r: 0.04, glow: 0.3 });
  });
  s.group.add(piston);
  let press = 1;
  s.add({ tick(dt) {
    press = Math.min(1, press + dt * 2.6);
    piston.position.set(0, 0.72 - Math.sin(press * Math.PI) * (env.reduce ? 0 : 0.36), -0.15);
  } });
  const flowers = s.add(makeSprouts(s.group, env.mat, env.reduce, { z: 1.1, w: 2.9, d: 0.75 }));
  s.home(-1.7, 0.9);
  let was = [0, 0];
  const show = (i, on) => cards[i].set(on ? "5" : '"5"', on ? "int" : "str", on ? "int" : "str");
  const toggle = (i) => { const k = i ? "eb" : "ea"; env.change(k, env.p()[k] ? 0 : 1); };
  let x0 = null;
  s.hots = [0, 1].map((i) => ({
    key: "gio" + i, label: `Giỏ ${"ab"[i]}: chạm hoặc kéo vào máy ép`, at: () => cards[i].group.position.toArray(), size: 0.85, hint: !i,
    tap: () => toggle(i),
    drag: (e) => { x0 ??= e.clientX; const u = env.unit(...seat(i)); cards[i].put(X[i] + (e.clientX - x0) / u, 0.6, 0.1); },
    drop: (e, cancel) => {
      const far = x0 !== null && (X[i] < 0 ? e.clientX - x0 : x0 - e.clientX) > 30;
      x0 = null;
      if (far && !cancel) toggle(i);
      else cards[i].fly(...seat(i), { arc: 0.2, dur: 0.25 });
    },
  }));
  s.enter = () => { was = [env.p().ea, env.p().eb]; };
  s.set = (p) => {
    flowers.clear();
    [p.ea, p.eb].forEach((on, i) => { show(i, on && was[i]); cards[i].put(...seat(i)); });
    board.set({ head: "print(a + b)", lines: ["?"] });
  };
  s.run = async (p, res, me) => {
    const now = [p.ea, p.eb];
    flowers.clear();
    for (let i = 0; i < 2; i++) {
      if (now[i] === was[i]) { show(i, now[i]); continue; }
      env.line(2 + i);
      show(i, was[i]);
      await cards[i].fly(0, 0.3, -0.05, { arc: 0.9, dur: 0.5 });
      if (!env.live(me)) return null;
      press = 0;
      env.sfx.bump();
      await env.wait(230);
      if (!env.live(me)) return null;
      show(i, now[i]);
      await env.wait(230);
      await cards[i].fly(...seat(i), { arc: 0.9, dur: 0.5 });
      if (!env.live(me)) return null;
      was[i] = now[i];
    }
    was = now;
    env.line(res.error ? res.errorInfo.line : 4);
    if (res.error) {
      board.set({ head: "TypeError", lines: ["số + xâu"], tone: "bad" });
      cards.forEach((c, i) => c.fly(X[i] * 0.42, 0.44, 0.3, { arc: 0.4 }));
      env.sfx.no();
      return { ok: false, cap: "Một số, một xâu: không cộng được. Ép nốt giỏ kia!" };
    }
    const out = res.output.trim(), ten = p.ea && p.eb;
    board.set({ head: ten ? "hai số cộng lại" : "hai xâu nối lại", lines: [out], tone: ten ? "good" : "bad", big: 200 });
    flowers.grow(Number(out));
    env.sfx.water(2);
    await env.wait(600);
    if (!env.live(me)) return null;
    env.line(-1);
    return ten ? { ok: true, cap: "int() đổi xâu thành số: 5 + 5 = 10 cây." } : { ok: false, cap: "Xâu nối xâu ra 55. Chạm giỏ để ép int()." };
  };
  return s;
}

const NEED = { err: "int một xâu có dấu chấm", float: 'float("10.35")', cut: "int(7.9)" };
export function valueScene(env) {
  const s = scene(env, { seed: 89, robot: 0.66 }), board = s.board;
  s.add(makeBasket(s.group, env.mat, -1.15, 0.45, { name: "x", r: 0.46, size: 0.4 }));
  s.add(makeBasket(s.group, env.mat, 1.15, 0.45, { name: "n", r: 0.46, size: 0.4 }));
  const funnel = new THREE.Group();
  s.group.add(funnel);
  funnel.add(mesh(env.mat, (b) => {
    b.box(0, 0.12, 0, 0.82, 0.86, 0.6, "#39b6e8", { r: 0.12, glow: 0.2 });
    b.cyl(0, 0.74, 0, 0.5, 0.2, 0.38, "#ffd23f", { seg: 20, glow: 0.3 });
    b.torus(0, 0.94, 0, 0.5, 0.04, "#8a5238", { rx: Math.PI / 2 });
  }));
  const name = tag(funnel, 0.26).move(0, 0.14, 0.38);
  let shake = 0;
  s.add({ tick(dt) { shake = Math.max(0, shake - dt * 1.6); funnel.rotation.z = env.reduce ? 0 : Math.sin(shake * 40) * 0.09 * shake; } });
  const fog = smoke(s, env, 0, 1.05, 0.1);
  const mk = (w, h) => s.add(makeCard(s.group, env.mat, env.reduce, { w, h }));
  const xc = mk(0.84, 0.6), flyer = mk(0.7, 0.5), nc = mk(0.84, 0.6), bit = mk(0.42, 0.34);
  s.home(-0.6, 1.08);
  const seen = new Set();
  const kindOf = (x) => (x.startsWith('"') ? "str" : "float");
  s.set = (p) => {
    fog.stop();
    name.set(p.f + "()");
    xc.set(p.x, kindOf(p.x), kindOf(p.x)).put(-1.15, 0.44, 0.45);
    [flyer, nc, bit].forEach((c) => c.set(null));
    board.set({ head: `${p.f}(x)`, lines: ["?"] });
  };
  s.run = async (p, res, me) => {
    s.set(p);
    env.line(1);
    flyer.set(p.x, kindOf(p.x)).put(-1.15, 0.6, 0.55);
    env.sfx.roll(1);
    await flyer.fly(0, 1.12, 0, { arc: 0.6, dur: 0.55 });
    if (!env.live(me)) return null;
    await flyer.fly(0, 0.6, 0, { arc: 0, dur: 0.25 });
    if (!env.live(me)) return null;
    flyer.set(null);
    shake = 1;
    await env.wait(350);
    if (!env.live(me)) return null;
    const more = () => {
      const left = Object.keys(NEED).filter((k) => !seen.has(k)).map((k) => NEED[k]);
      return left.length ? ` Thử ${left[0]}.` : " Đủ cả ba!";
    };
    const done = () => Object.keys(NEED).every((k) => seen.has(k));
    if (res.error) {
      if (p.f === "int" && p.x.includes(".")) seen.add("err");
      fog.puff();
      board.set({ head: "ValueError: máy kẹt", lines: [`${p.f}(${p.x})`], tone: "bad" });
      flyer.set(p.x, "bad").put(0, 0.9, 0.3);
      flyer.fly(0.35, -0.02, 1.0, { arc: 0.6, spin: 1, dur: 0.6 });
      env.sfx.no();
      const why = p.x === '"12+45"' ? '"12+45" là phép tính trong xâu: không đổi được.' : "int() không nhận xâu có dấu chấm.";
      return { ok: done(), cap: why + more() };
    }
    const out = res.output.trim(), type = p.f;
    nc.set(out, type, type).put(0, 0.6, 0.2);
    nc.fly(1.15, 0.44, 0.45, { arc: 0.9, dur: 0.6 });
    let cap = type === "int" ? `Được số nguyên ${out}.` : `float() cho số thực: ${out}.`;
    if (p.f === "float" && p.x === '"10.35"') seen.add("float");
    if (p.f === "int" && p.x === "7.9") {
      seen.add("cut");
      bit.set(".9", "bad").put(0.3, 0.8, 0.4);
      bit.fly(0.55, -0.1, 1.05, { arc: 0.5, spin: 1, dur: 0.7 });
      cap = "int(7.9) còn 7: bỏ phần lẻ.";
    }
    board.set({ head: `${p.f}(${p.x})`, lines: [out], tone: "good", big: 170 });
    env.sfx.yes();
    await env.wait(300);
    if (!env.live(me)) return null;
    env.line(-1);
    return { ok: done(), cap: cap + more() };
  };
  return s;
}
