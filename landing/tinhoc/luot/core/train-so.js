/* Cảnh cho sổ tay các bài ga tàu: đoàn tàu chạy đúng theo mã của trang, và bảng mục lục ở sân ga. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { run } from "./py.js";
import { makeTrain, makePointer } from "./train.js";
import { panel, round, fit } from "./kit-nha-may.js";

function sky(ctx) {
  ctx.mat.uniforms.uAmb.value.setRGB(0.74, 0.76, 0.78);
  ctx.mat.uniforms.uSun.value.setRGB(0.46, 0.43, 0.32);
  ctx.b.box(0, 3, -6, 60, 50, 0.3, "#bfe6ff", { r: 0, glow: 0.6 });
  ctx.b.box(0, -0.62, -0.6, 40, 0.5, 6, "#8ad06a", { r: 0.2 });
  for (let i = 0; i < 9; i++) ctx.b.ball(-16 + i * 4, -1, -5, 2.2 + (i % 3) * 0.5, i % 2 ? "#7fc98a" : "#96d67c", { ky: 0.8, seg: 16, seg2: 9, glow: 0.3 });
}
const text = (v) => (typeof v === "boolean" ? (v ? "True" : "False") : String(v));
export const join = (lines, v = {}) => lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n");

/* o: { src(v) -> dòng, watch: "A", start: [..] (tàu lúc trống), slots, pointer(v) -> chỉ số, neg, done(res, v) -> html, board(res, v), quiz: [dòng] } */
export const trainSo = (o) => (ctx) => {
  sky(ctx);
  const slots = o.slots || 5, portrait = () => innerHeight > innerWidth && innerWidth < 700;
  const train = makeTrain(ctx.group, ctx.mat, ctx.reduce, { slots, maxPer: portrait() ? 5 : 8 });
  if (o.neg) train.index(true, true);
  const arrow = makePointer(ctx.group);
  ctx.tick((dt, t) => arrow.tick(dt, t));
  const top = o.quiz ? 2.9 : 2.5;
  /* điện thoại: cột nút của sổ đứng mép phải, trang có mã chừa chỗ cho nó khỏi đè toa cuối */
  const frame = () => { const b = train.box(top); if (!o.quiz && portrait()) b[3] += 1.5; return b; };
  const b = frame();
  const sign = panel(3.6, 0.72, null, { px: 140 });
  sign.position.set((b[0] + b[3]) / 2, o.quiz ? 1.85 : b[4] - 0.2, b[2]);
  sign.visible = false;
  ctx.group.add(sign);
  const board = (s, bg = "#0b4666") => {
    sign.visible = !!s;
    if (s) sign.redraw((c, W, H) => { round(c, 3, 3, W - 6, H - 6, 30, bg); fit(c, s, W / 2, H / 2 + 3, W - 40, H * 0.58, "#fff", 900); });
  };
  let job = 0;
  const point = (v, list) => {
    const i = o.pointer?.(v);
    if (i === undefined || i === null) return arrow.at(null);
    const k = i < 0 ? i + list.length : i;
    arrow.at(train.spot(k), `${o.watch}[${i}]`);
  };
  async function play(src, v, io, done, instant) {
    const me = ++job;
    ctx.stopTimers();
    board("");
    arrow.at(null);
    const res = run(src, { host: {} });
    const first = res.trace.find((s) => s.vars[o.watch])?.vars[o.watch] || o.start || [];
    train.set(instant && res.vars[o.watch] ? res.vars[o.watch] : first);
    const end = () => {
      io.mark(res.error ? res.errorInfo.line : -1);
      point(v, train.values);
      if (res.error) board(res.error.split(":")[0], "#b4123a");
      else if (o.board) board(o.board(res, v));
      done(res);
    };
    if (instant) return end();
    const sleep = (ms) => new Promise((r) => ctx.later(ms, r));
    for (const s of res.trace) {
      if (me !== job) return;
      io.mark(s.line);
      const list = s.vars[o.watch];
      if (list && list.join("\u0001") !== train.values.join("\u0001")) await train.to(list);
      if (o.scan && s.vars[o.scan] !== undefined) train.mark(s.vars[o.scan]);
      await sleep(330);
    }
    if (me === job) { train.mark(-1); end(); }
  }
  const quiet = { mark() {}, out() {} };
  const api = {
    box: frame(), view: { yaw: 0.04, pitch: 0.34 },
    set(v, io) {
      if (!io?.mark) { job++; ctx.stopTimers(); train.set(o.start || []); arrow.at(null); board(""); return; }
      play(join(o.src(v), v), v, io, (res) => io.out(o.done ? o.done(res, v) : `in ra <b>${res.output.trim().split("\n").join(" · ")}</b>`), io.instant);
    },
  };
  if (o.quiz) {
    train.set(o.start || []);
    api.run = (done) => play(o.quiz.join("\n"), {}, quiet, (res) => {
      if (!res.error) board("in ra " + res.output.trim().split("\n").join(" · "));
      ctx.sound.ding();
      done();
    });
  }
  return api;
};

/* mục lục: bảng giờ tàu ở sân ga, mỗi ý một ô đèn */
export const tocSo = (count) => (ctx) => {
  sky(ctx);
  const ROWS = count > 9 ? [3, 3, 3, count - 9] : [2, 2, 2, count - 6], H = 1.3, STEP = 1.6, TOP = 5.8, b = ctx.b;
  b.box(0, 3.4, -0.66, 5.1, 6.7, 0.2, "#0b5d84", { r: 0.09 });
  for (const x of [-2.2, 2.2]) b.box(x, -0.4, -0.66, 0.22, 1.4, 0.18, "#083f5a", { r: 0.04 });
  const cells = [], lamps = [], plates = [];
  const bulb = new THREE.SphereGeometry(0.11, 14, 10);
  ROWS.forEach((n, r) => {
    const y = TOP - r * STEP, w = n === 2 ? 2.2 : n === 1 ? 2.2 : 1.43, gap = w + 0.14;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * gap;
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, H - 0.06), new THREE.MeshBasicMaterial({ color: 0x083f5a }));
      plate.position.set(x, y, -0.53);
      const lamp = new THREE.Mesh(bulb, new THREE.MeshBasicMaterial({ color: 0x6d8088 }));
      lamp.position.set(x + w / 2 - 0.19, y + H / 2 - 0.19, -0.45);
      ctx.group.add(plate, lamp);
      plates.push(plate);
      lamps.push(lamp);
      cells.push({ at: [x, y, -0.5], w, h: H });
    }
  });
  let lit = new Set();
  const off = new THREE.Color("#083f5a"), on = new THREE.Color("#fff0c8"), dim = new THREE.Color("#6d8088"), green = new THREE.Color("#2fd36c");
  ctx.tick((dt) => {
    const k = ctx.reduce ? 1 : Math.min(1, dt * 7);
    plates.forEach((m, i) => m.material.color.lerp(lit.has(i) ? on : off, k));
    lamps.forEach((m, i) => m.material.color.lerp(lit.has(i) ? green : dim, k));
  });
  return { box: [-2.5, 0, -0.6, 2.5, 6.6, -0.45], view: { yaw: 0, pitch: 0.04 }, cells, light(l) { lit = new Set(l); } };
};
export { text };
