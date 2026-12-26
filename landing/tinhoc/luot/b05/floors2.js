/* Cảnh 4–5: đèn hiên cảm biến sáng (NOT) và cầu thang hai công tắc (XOR). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { knife, pendant, sourceBox, plant } from "./props.js";
import { shell, windowAt } from "./house.js";
import { makeBit, makeCat } from "./actors.js";
import { CAP, record, finish } from "./logic.js";
import { glow } from "../core/fx.js";
import { sfx } from "../core/sound.js";

const Z = -2.4;
const p = (x, y, z = Z) => [x, y, z];
const smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };

export function porch(ctx) {
  const b = ctx.b, g = ctx.group;
  shell(b, { wall: "#b7a0d6", floor: "#b9896a", trim: "#55508c", wallH: 1.55, spots: [[2.3, 0.9, 0.7, 0.7], [-2.4, 1.2, 0.5, 0.5]], stripes: 0.35 });
  for (const x of [-3.0, 3.0]) b.box(x, 1.7, -2.55, 0.16, 3.4, 0.16, "#55508c");
  b.box(0, 3.42, -2.55, 6.2, 0.14, 0.18, "#55508c");
  b.box(-3.03, 1.0, -0.4, 0.08, 1.9, 1.15, "#e8735a");
  b.ball(-2.96, 0.95, -0.02, 0.07, "#ffe9a0", { glow: 0.7 });
  b.box(2.3, 0.5, 0.9, 0.9, 0.12, 0.9, "#4f7fd0", { r: 0.05 });
  b.box(2.7, 0.95, 0.9, 0.12, 0.8, 0.9, "#4f7fd0", { r: 0.05 });
  for (const z of [0.55, 1.25]) b.box(2.3, 0.24, z, 0.8, 0.44, 0.08, "#6d5a8c");
  plant(b, -2.45, 1.45, 1.2);
  plant(b, 2.55, -1.8, 0.9);
  b.box(0.2, 0.02, 0.2, 2.6, 0.04, 1.6, "#4fae7e", { r: 0.02 });

  /* mảng trời sau lan can: đổi từ đêm sang ngày theo mặt trời */
  const skyMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { k: { value: 0 } },
    vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `precision mediump float; uniform float k; varying vec2 v;
      void main(){ vec3 day = mix(vec3(1.0,0.82,0.6), vec3(0.36,0.68,1.0), v.y);
        vec3 nite = mix(vec3(0.2,0.2,0.46), vec3(0.06,0.08,0.22), v.y);
        float a = smoothstep(0.0,0.14,v.x) * smoothstep(1.0,0.86,v.x) * smoothstep(1.0,0.72,v.y);
        gl_FragColor = vec4(mix(nite, day, k), a * mix(0.55, 1.0, k)); }`,
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.7), skyMat);
  sky.position.set(0, 2.85, -2.75);
  g.add(sky);
  const arc = (t, out = new THREE.Vector3()) => out.set(-2.2 + 4.4 * t, 2.0 + Math.sin(Math.PI * t) * 1.45, -2.0);
  const trail = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 30 }, (_, i) => arc(i / 29)));
  g.add(new THREE.Points(trail, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 2.5, sizeAttenuation: false, transparent: true, opacity: 0.6 })));
  const sun = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff1c9 }));
  const halo = glow(0xffb84a, 2.6, 0.5);
  const bite = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshBasicMaterial({ color: 0x232b63 }));
  bite.position.set(0.17, 0.1, 0.16);
  sun.add(halo, disc, bite);
  g.add(sun);

  sourceBox(b, -2.75, 1.05);
  b.box(-1.75, 1.05, -2.38, 0.7, 0.7, 0.24, "#f4f6ff", { r: 0.16, glow: 0.35 });
  b.ball(-1.75, 1.08, -2.22, 0.21, "#1c2350", { kz: 0.6, glow: 0.3 });
  b.ball(-1.69, 1.15, -2.08, 0.055, "#7ff0ff", { glow: 1 });
  b.box(0.05, 1.05, -2.36, 1.05, 0.72, 0.28, "#ff8a4c", { r: 0.16, glow: 0.4 });
  const wIn = ctx.wire([[p(-1.4, 1.05), p(-0.45, 1.05)]], { count: 12, speed: 1.3 });
  const wOut = ctx.wire([[p(0.55, 1.05), p(2.45, 1.05), p(2.45, 2.55), p(2.15, 2.9, -1.0)]], { count: 26 });
  const lamp = pendant(ctx, 2.15, 2.3, -0.9, 0, { power: 2.5, shade: "#55508c" });
  const bit = makeBit(ctx, -1.1, 0, 0.5, 1.0);
  makeCat(ctx, 2.25, 0.57, 0.9, 0.85);
  const tag = ctx.label("NOT", 0.05, 1.08, -1.95, { size: 0.52, color: "#fff", halo: "rgba(120,40,0,.95)" });
  const ins = [ctx.label("1", -0.9, 1.5, -2.2, { size: 0.55 }), ctx.label("0", -0.9, 1.5, -2.2, { size: 0.55, color: "#c3ceff", halo: "#3a55d8" })];
  const outs = [ctx.label("1", 1.0, 1.5, -2.2, { size: 0.55 }), ctx.label("0", 1.0, 1.5, -2.2, { size: 0.55, color: "#c3ceff", halo: "#3a55d8" })];
  tag.show(true);

  let t = 0.82, shown = 0.82, day = false, touched = false;
  const seen = { 0: 0, 1: 0 };
  function values(quiet) {
    const s = day ? 1 : 0, out = 1 - s;
    wIn.flow([], !!s);
    wOut.flow([], !!out);
    lamp.set(out);
    ctx.city(3, out);
    ins[0].show(s); ins[1].show(!s);
    outs[0].show(out); outs[1].show(!out);
    hot.el.setAttribute("aria-valuetext", day ? "Ban ngày, đèn tắt" : "Ban đêm, đèn sáng");
    if (!quiet) {
      record("NOT", s);
      seen[s] = 1;
      sfx.clack(out);
      if (out) { sfx.power(); bit.cheer(); }
      ctx.say(text());
      if (seen[0] && seen[1] && finish("s4")) ctx.solved();
    }
  }
  const text = () => (!touched ? CAP.s4[0] : seen[0] && seen[1] ? CAP.s4[3] : day ? CAP.s4[1] : CAP.s4[2]);
  function move(v) {
    t = Math.max(0, Math.min(1, v));
    if (!touched) { touched = true; seen[0] = 1; record("NOT", 0); hot.el.classList.remove("hint"); }
    const d = t < 0.5;
    if (d !== day) { day = d; values(); } else ctx.say(text());
  }
  const v = new THREE.Vector3();
  function drag(e) {
    const y = g.position.y;
    const [x0] = ctx.stage.project(-2.2, 2.0 + y, -2.0), [x1] = ctx.stage.project(2.2, 2.0 + y, -2.0);
    move((e.clientX - x0) / (x1 - x0));
  }
  const hot = ctx.hot({
    label: "Mặt trời hoặc trăng: chạm hay kéo để đổi ngày đêm", key: "s4", hint: true, size: 1.3, drag,
    at: () => { arc(shown, v); return [v.x, v.y, v.z]; },
    tap: () => move(day ? 0.82 : 0.2),
  });
  hot.el.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    move(t + (e.key === "ArrowLeft" ? -0.2 : 0.2));
  });
  const night = new THREE.Color(0.25, 0.29, 0.52), noon = new THREE.Color(1.0, 0.93, 0.82);
  const warm = new THREE.Color(0xffd455), pale = new THREE.Color(0xfff1c9);
  ctx.tick((dt) => {
    shown += (t - shown) * Math.min(1, dt * 14);
    arc(shown, sun.position);
    const k = 1 - smooth(0.34, 0.66, shown);
    skyMat.uniforms.k.value = k;
    ctx.mat.uniforms.uAmb.value.copy(night).lerp(noon, k);
    disc.material.color.copy(pale).lerp(warm, k);
    halo.material.opacity = 0.35 + 0.5 * k;
    halo.scale.setScalar(2.2 + 1.6 * k);
    bite.visible = shown > 0.5;
    bite.material.color.setRGB(0.1, 0.13, 0.31);
  });
  values(true);
  return { cap: text, box: [-3.2, -0.3, -2.7, 3.1, 3.9, 2.3], set(a) { move(a ? 0.2 : 0.82); } };
}

export function stairs(ctx) {
  const b = ctx.b;
  shell(b, { wall: "#e0a98c", floor: "#8f6e78", trim: "#6d4a70", spots: [[0.2, -1.8, 1.9, 0.8]] });
  windowAt(b, -3.04, 2.2, 0.6, "left", "#ffe9df", 1.2, 1.3);
  const STEPS = 9;
  for (let i = 0; i < STEPS; i++) {
    const h = ((i + 1) * 1.7) / STEPS, x = -1.35 + i * 0.32;
    b.box(x, h / 2, -1.95, 0.34, h, 1.05, "#c9925c", { r: 0.03 });
    b.box(x, h + 0.02, -1.95, 0.36, 0.06, 1.12, "#f0cfa0", { r: 0.02 });
  }
  b.box(2.3, 0.85, -1.95, 1.55, 1.7, 1.05, "#c9925c", { r: 0.05 });
  b.box(2.3, 1.73, -1.95, 1.6, 0.08, 1.12, "#f0cfa0", { r: 0.02 });
  b.box(-0.3, 0.02, 0.7, 2.8, 0.04, 1.7, "#4f7fd0", { r: 0.02 });
  plant(b, -2.55, 1.6, 1.1);
  b.box(2.55, 0.4, 0.8, 0.8, 0.8, 0.9, "#6d5a8c", { r: 0.1 });

  /* A: chân cầu thang, B: đầu cầu thang. Hai dây trung gian bắt chéo nhau như mạch thật. */
  const A = [-2.3, 1.15], B = [2.3, 2.75], S = 0.75, W = 0.3 * 1.14, ax = A[0] + (S / 2) * 1.14, bx = B[0] - (S / 2) * 1.14;
  const zz = -2.28;
  const lead = [p(-2.95, 0.45, zz), p(-2.95, A[1], zz), p(A[0] - (S / 2) * 1.14, A[1], zz)];
  const tail = [p(B[0] + (S / 2) * 1.14, B[1], zz), p(2.95, B[1], zz), p(2.95, 3.35, zz), p(0.4, 3.38, -0.4)];
  const line = (aUp, bUp) => [p(ax, A[1] + (aUp ? W : -W), zz), p(bx, B[1] + (bUp ? W : -W), zz)];
  /* đường 1: A trên -> B dưới. đường 2: A dưới -> B trên */
  const wires = [[1, 0], [0, 1]].map(([au, bu], k) => {
    const l = line(au, bu);
    return ctx.wire([[...lead, ...l, p(B[0] + (S / 2) * 1.14, B[1], zz)], tail], { count: 30 - k });
  });
  const sws = [knife(ctx, A[0], A[1], Z, { span: S, two: true, angles: [-0.38, 0.38] }),
    knife(ctx, B[0], B[1], Z, { span: S, two: true, dir: -1, angles: [-0.38, 0.38] })];
  const lamp = pendant(ctx, 0.55, 2.95, -0.2, 0, { power: 2.5, color: "#ffd9a0", shade: "#e0607a", top: 3.55 });
  const BOT = [-1.9, 0, -0.35], TOP = [2.15, 1.77, -1.75];
  const bit = makeBit(ctx, ...BOT, 0.92);
  makeCat(ctx, -0.07, 0.99, -1.7, 0.66);
  const tag = ctx.label("XOR", -1.0, 2.95, -1.9, { size: 0.75 });
  const st = [0, 0], combos = new Set();
  let touched = false;
  function apply(quiet) {
    const [a, c] = st, on = a ^ c, path = a ? 0 : 1;
    wires.forEach((w, k) => w.flow([c === k], k === path));
    wires[1 - path].meshes[1].mat.color.setHex(on ? 0xd99a3d : 0x4b5585);
    lamp.set(on);
    ctx.city(4, on);
    record("XOR", a, c);
    hots.forEach((h, k) => h.el.setAttribute("aria-pressed", String(!!st[k])));
    if (touched) combos.add("" + a + c);
    if (on) { tag.show(touched && combos.size > 1); if (!quiet) { sfx.power(); bit.cheer(); } }
    if (combos.size >= 3 && finish("s5")) ctx.solved();
    ctx.say(text());
  }
  const text = () => {
    const on = st[0] ^ st[1];
    if (!touched) return CAP.s5[0];
    if (combos.size >= 3) return CAP.s5[3];
    return CAP.s5[on ? 1 : 2];
  };
  function flip(k) {
    if (!touched) { touched = true; combos.add("" + st[0] + st[1]); record("XOR", st[0], st[1]); }
    st[k] ^= 1;
    bit.go(...(k ? TOP : BOT), { dur: 0.7, arc: 0.7 });
    sws[k].set(st[k]);
    sfx.clack(st[k]);
    hots.forEach((h) => h.el.classList.remove("hint"));
    apply();
  }
  const hots = [A, B].map(([x, y], k) => ctx.hot({
    label: `Cầu dao ${k ? "đầu" : "chân"} cầu thang`, at: [x, y, -2.1], size: 1.35, tap: () => flip(k), key: "s5" + "ab"[k], hint: true,
  }));
  hots.forEach((h) => h.el.setAttribute("aria-pressed", "false"));
  wires.forEach((w, k) => w.flow([k === 0], k === 1));
  return {
    zoom: 1.02,
    cap: text,
    set(a, c) {
      touched = true;
      [a, c].forEach((v, k) => { st[k] = v; sws[k].set(v); });
      bit.go(...(c ? TOP : BOT), { dur: 0.6 });
      sfx.clack(1);
      apply();
    },
  };
}
