/* Sổ tay của xưởng máy hàm (core/so): một kiểu cảnh "máy chạy đúng đoạn mã đang hiện" + mục lục là tủ ngăn kéo. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { createSo } from "./so/so.js";
import { code } from "./so/kind-code.js";
import { quiz } from "./so/kinds.js";
import { color } from "./so/kind-code.js";
import { el } from "./ui.js";
import { run } from "./py.js";
import { fnMachine, tokens } from "./fn-machine.js";
import { tickTweens, fly, textCrate } from "./kit-nha-may.js";
import { mesh, fnTag } from "./fn-room.js";

export const fill = (lines, v = {}) => lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n");

/* "Gặp trong đề" kèm đoạn mã */
function qcode(h, p) {
  const api = quiz(h, p);
  const box = el("div", { class: "so-code so-qsrc", role: "group", "aria-label": "Đoạn mã trong đề" }, p.code.map((l) => {
    const text = el("span");
    text.innerHTML = color(l);
    return el("div", { class: "so-ln" }, [text]);
  }));
  box.style.setProperty("--ch", Math.max(24, ...p.code.map((l) => l.length)));
  h.head.append(box);
  return api;
}

function room(ctx) {
  ctx.mat.uniforms.uAmb.value.setRGB(0.74, 0.76, 0.78);
  ctx.mat.uniforms.uSun.value.setRGB(0.46, 0.43, 0.32);
}

/* o: { name, params, color, src (của trang), feed(v) -> chữ trên viên rơi vào phễu, done(res, v) -> câu kết (HTML), quiz: [dòng] } */
export const fnScene = (o) => (ctx) => {
  room(ctx);
  ctx.group.add(mesh(ctx.mat, (b) => {
    b.box(0, -0.2, 0.1, 4.6, 0.26, 2.2, "#f0c48a", { r: 0.1 });
    b.box(-0.3, 0.55, -0.15, 2.9, 0.16, 1.3, "#2f8f86", { r: 0.05 });
    for (const x of [-1.55, 0.95]) b.box(x, 0.22, -0.15, 0.2, 0.6, 1.0, "#246f68", { r: 0.04 });
    b.box(0, 1.6, -1.1, 4.2, 3.6, 0.14, "#9fd8d2", { r: 0.07 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) b.ball(-1.8 + i * 0.45, 0.5 + j * 0.8, -1.02, 0.025, "#5cb5ab", { seg: 6, seg2: 4 });
  }));
  const m = fnMachine(ctx.mat, { name: o.name, params: o.params, color: o.color || "#ff9f43", w: 2.3 });
  m.group.position.set(-0.45, 0.62, -0.1);
  ctx.group.add(m.group);
  const bin = tokens(ctx.group, ctx.mat), said = fnTag(ctx.group, 0.34, "#7a2f00").move(0, 3.35, 0);
  ctx.tick((dt) => tickTweens(dt));
  const at = (p) => [-0.45 + p[0], 0.62 + p[1], -0.1 + p[2]];
  const token = (text, pos, c) => { const t = bin.make(text, pos, { color: c }); t.traverse((x) => (x.layers.mask = ctx.group.layers.mask)); return t; };
  let shown = 0;
  const clear = () => { ctx.stopTimers(); bin.clear(); said.set(""); m.note(""); m.lamp(); shown = 0; };
  function go(src, v, io, after, instant) {
    clear();
    const res = run(src, { host: {}, ...(o.inputs && { inputs: o.inputs(v) }) });
    const feed = o.feed?.(v) ?? [];
    feed.forEach((text, i) => {
      const to = at(m.funnel(Math.min(i, o.params.length - 1)));
      const t = token(text, instant ? to : [to[0], to[1] + 0.7, to[2]], "#ffe08a");
      if (!instant) fly(t, to, 400, 0.2);
    });
    const prints = res.trace.filter((s) => s.act?.name === "print");
    const emit = (s) => {
      const k = shown++, to = [at(m.out)[0] + 0.02, at(m.out)[1] + k * 0.5, at(m.out)[2]];
      const text = s.act.text.length > 14 ? s.act.text.slice(0, 13) + "…" : s.act.text;
      const t = token(text || " ", instant ? to : at([m.W / 2, 0.7, 0.1]), "#b9f6c9");
      if (!instant) { fly(t, to, 420, 0.4); m.shake(); ctx.sound.clack(1); }
    };
    const end = () => {
      io?.mark(-1);
      if (res.error) { m.note(res.error.split(":")[0], true); m.lamp("bad"); m.shake(true); } else m.lamp("ok");
      after?.(res);
    };
    if (instant) { prints.slice(-4).forEach(emit); return end(); }
    let i = 0, last = null;
    const next = () => {
      const s = res.trace[i++];
      if (!s) return end();
      io?.mark(s.line);
      m.lamp("run");
      if (s.act?.name === "print") { if (shown >= 4) { bin.clear(); shown = 0; } emit(s); }
      else if (s.act?.name === "return") m.note("return");
      last = s;
      ctx.later(res.trace.length > 30 ? 45 : 300, next);
    };
    next();
  }
  const api = {
    box: [-2.0, -0.2, -0.8, 2.35, 3.55, 0.9], view: { yaw: 0.06, pitch: 0.24 },
    set(v, io) {
      if (!io?.mark) return clear();
      go(fill(o.src(v), v), v, io, (res) => io.out(o.done(res, v)), io.instant);
    },
  };
  if (o.quiz) api.run = (done) => go(o.quiz.join("\n"), {}, null, (res) => { said.set(res.error ? res.error.split(":")[0] : "in ra " + res.output.trim()); done(); });
  return api;
};

/* mục lục: tủ ngăn kéo 3 cột, ngăn nào xem rồi thì sáng */
export function fnToc(ctx) {
  room(ctx);
  const n = ctx.count, rows = Math.ceil(n / 3), H = 1.25, TOP = 0.7 + (rows - 1) * (H + 0.18);
  ctx.group.add(mesh(ctx.mat, (b) => {
    b.box(0, TOP / 2 + 0.05, -0.75, 5.0, TOP + 1.7, 0.2, "#2f8f86", { r: 0.09 });
    b.box(0, -1.0, -0.75, 4.6, 0.3, 0.6, "#246f68", { r: 0.04 });
  }));
  const cells = [], plates = [], knobs = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / 3), inRow = Math.min(3, n - r * 3), x = (i % 3 - (inRow - 1) / 2) * 1.55, y = TOP - r * (H + 0.18);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.45, H), new THREE.MeshBasicMaterial({ color: 0x1f5a52 }));
    plate.position.set(x, y, -0.6);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: 0x8aa4a8 }));
    knob.position.set(x + 0.55, y + H / 2 - 0.16, -0.52);
    ctx.group.add(plate, knob);
    plates.push(plate);
    knobs.push(knob);
    cells.push({ at: [x, y, -0.57], w: 1.45, h: H });
  }
  let lit = new Set();
  const off = new THREE.Color("#1f5a52"), on = new THREE.Color("#fff0c8"), dim = new THREE.Color("#8aa4a8"), green = new THREE.Color("#2fd36c");
  ctx.tick((dt) => {
    const k = ctx.reduce ? 1 : Math.min(1, dt * 7);
    plates.forEach((m, i) => m.material.color.lerp(lit.has(i) ? on : off, k));
    knobs.forEach((m, i) => m.material.color.lerp(lit.has(i) ? green : dim, k));
  });
  return { box: [-2.45, -0.2, -0.7, 2.45, TOP + 0.75, -0.5], view: { yaw: 0, pitch: 0.04 }, cells, light(l) { lit = new Set(l); } };
}

export function fnBook(stage, { id, title, pages, entries, print }) {
  const toc = (ctx) => { ctx.count = entries.length; return fnToc(ctx); };
  const words = { left: (n) => `Còn ${n} ngăn chưa mở.`, all: "Mở hết tủ rồi. Đỉnh!", hint: (got, n) => `Sáng ${got}/${n} ngăn. Chạm một ngăn để mở.` };
  return createSo({ id, title, stage, pages, kinds: { code, qcode }, ambient: "day", toc: { scene: toc, entries, words }, print });
}
