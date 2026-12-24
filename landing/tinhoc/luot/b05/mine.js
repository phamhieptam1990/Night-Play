/* Cảnh 8: phòng của em. Chọn cổng, đảo C, màu đèn; chụp ảnh/clip 9:16; link thách bạn đoán mạch. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { pendant, knife, plant } from "./props.js";
import { shell, windowAt } from "./house.js";
import { makeBit, makeCat } from "./actors.js";
import { gateBoard, fireflies } from "./gates.js";
import { CAP, OPS, circuit, formula, encode, save, persist, finish } from "./logic.js";
import { sfx } from "../core/sound.js";
import { $, el, announce } from "../core/ui.js";
import { openShare } from "./export.js";

export const COLORS = ["#ffb35c", "#ff6fa8", "#5ff0d0", "#7cb8ff", "#c99bff"];
const CNAMES = ["cam ấm", "hồng", "ngọc", "xanh", "tím"];

export function mine(ctx) {
  const b = ctx.b, secret = ctx.challenge, g = ctx.group;
  shell(b, { wall: "#8d86c9", floor: "#b98a68", trim: "#4c4680", spots: [[2.25, 0.8, 0.8, 0.8], [-2.4, 1.3, 0.5, 0.5]] });
  windowAt(b, -3.04, 1.9, 0.3, "left", "#efeaff", 1.9, 1.5);
  b.cyl(2.25, 0.28, 0.8, 0.62, 0.78, 0.52, "#ff7f8f", { seg: 18 });
  b.ball(2.25, 0.62, 0.8, 0.55, "#ff94a2", { ky: 0.45 });
  b.box(-0.2, 0.02, 0.4, 3.0, 0.04, 2.0, "#4f7fd0", { r: 0.02 });
  plant(b, -2.5, 1.4, 1.2);

  const saved = save.mine || { g1: "OR", g2: "OR", neg: false, color: 0 };
  const circ = secret ? { g1: null, g2: null, neg: false } : { g1: saved.g1, g2: saved.g2, neg: saved.neg };
  let color = secret ? secret.color : saved.color, solved = false;
  const inputs = [0, 0, 0], tried = new Set();
  const names = ["A", "B", "C"], X = [-2.05, -0.75, 0.55];
  const levers = X.map((x) => knife(ctx, x, 1.35, -2.4, { span: 0.6 }));
  names.forEach((n, k) => ctx.label(n, X[k], 0.7, -2.2, { size: 0.46, color: "#fff", halo: "rgba(10,10,50,1)" }).show(true));

  const wire = (pts, o) => ctx.wire([pts.map(([x, y]) => [x, y, -2.42])], o);
  const wIn = X.map((x, k) => wire(k < 2 ? [[x, 1.55], [x, 2.0], [-1.1 + k * 0.4, 2.0], [-1.1 + k * 0.4, 2.3]]
    : [[x, 1.55], [x, 2.55]], { count: 8, speed: 1.4 }));
  const wMid = wire([[-0.55, 2.55], [0.3, 2.55]], { count: 7, speed: 1.4 });
  const wOut = wire([[0.9, 2.55], [1.9, 2.55], [1.9, 3.3]], { count: 12, speed: 1.6 });
  const lamp = pendant(ctx, 2.45, 2.9, -0.9, 0, { power: 2.7, color: COLORS[color], shade: "#4c4680" });
  const flies = secret ? fireflies(ctx, 3.75, -1.6) : null;

  /* dây đèn nháy đổi theo màu đã chọn */
  const n = 16, bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 8, 6), new THREE.MeshBasicMaterial(), n);
  const m = new THREE.Matrix4(), cc = new THREE.Color(), dim = new THREE.Color("#4a5288");
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    bulbs.setMatrixAt(i, m.makeTranslation(-2.95 + u * 5.9, 3.22 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.2, -2.32));
  }
  g.add(bulbs);

  const bit = makeBit(ctx, -1.5, 0, 0.7, 1.0), cat = makeCat(ctx, 2.25, 0.82, 0.8, 0.95);
  const gates = gateBoard(ctx, {
    circ, key: "s8",
    sockets: [[-0.9, 2.55, -2.2], [0.6, 2.55, -2.2]],
    tray: [[-1.0, 0.36, 1.2], [0.1, 0.36, 1.2], [1.2, 0.36, 1.2]],
    change: () => apply(),
  });
  const neg = knife(ctx, 1.75, 1.35, -2.4, { span: 0.5 });
  const negTag = ctx.label("NOT C", 1.75, 0.7, -2.2, { size: 0.4, color: "#ffd36b", halo: "rgba(10,10,50,1)" });
  negTag.show(true);

  const out = () => {
    const c = secret || circ;
    return c.g1 && c.g2 ? circuit(c, ...inputs) : 0;
  };
  function apply(quiet) {
    const v = out(), [a, bb, c] = inputs;
    lamp.set(v);
    [a, bb, c].forEach((x, k) => wIn[k].flow([], !!x));
    wMid.flow([], !!(circ.g1 && OPS[circ.g1](a, bb)));
    wOut.flow([], !!v);
    for (let i = 0; i < n; i++) bulbs.setColorAt(i, v ? cc.set(COLORS[(color + (i % 2)) % 5]) : dim);
    bulbs.instanceColor.needsUpdate = true;
    ctx.city(7, v);
    if (!quiet) announce(v ? "Đèn sáng" : "Đèn tắt");
    if (v && !quiet) { bit.cheer(); cat.cheer(); }
    if (secret) {
      flies.paint((x, y, z) => {
        const key = "" + x + y + z;
        return tried.has(key) && circ.g1 && circ.g2 && circuit(circ, x, y, z) === circuit(secret, x, y, z) ? 1 : 0;
      }, a * 4 + bb * 2 + c);
      if (flies.count === 8 && !solved) { solved = true; sfx.win(); ctx.say(CAP.s8[2]); finish("s8c"); ctx.solved(); }
    } else {
      save.mine = { ...circ, color };
      persist();
    }
    paintBar();
    hotsIn.forEach((h, k) => h.el.setAttribute("aria-pressed", String(!!inputs[k])));
    if (!quiet && !solved) ctx.say(line());
  }
  const line = () => (secret ? CAP.s8[1] : circ.g1 && circ.g2 ? `Sáng khi ${formula(circ)}` : CAP.s8[0]);

  const hotsIn = X.map((x, k) => ctx.hot({
    label: `Cầu dao ${names[k]}`, at: [x, 1.35, -2.1], size: 1.15, key: "s8" + "abc"[k], hint: k === 0,
    tap: () => {
      tried.add(inputs.join(""));
      inputs[k] ^= 1;
      tried.add(inputs.join(""));
      levers[k].set(inputs[k]);
      sfx.clack(inputs[k]);
      hotsIn[0].el.classList.remove("hint");
      apply();
      if (!secret && out() && finish("s8")) ctx.solved();
    },
  }));
  const negHot = ctx.hot({
    label: "Công tắc đảo C (NOT)", at: [1.75, 1.35, -2.1], size: 1.05, key: "s8not",
    tap: () => {
      circ.neg = !circ.neg;
      neg.set(circ.neg ? 1 : 0);
      sfx.clack(circ.neg);
      negHot.el.setAttribute("aria-pressed", String(circ.neg));
      apply();
    },
  });
  negHot.el.setAttribute("aria-pressed", String(circ.neg));
  if (circ.neg) neg.set(1, true);

  /* thanh dưới: màu đèn, ảnh, clip, thách bạn */
  const bar = $("#bar"), dots = el("div", { class: "swatches", role: "group", "aria-label": "Màu đèn" });
  COLORS.forEach((c, i) => dots.append(el("button", {
    type: "button", class: "sw", style: `--c:${c}`, "aria-label": "Đèn màu " + CNAMES[i], "data-k": "color" + i,
    on: { click: () => { color = i; lamp.color(c); sfx.tick(); apply(); announce("Đèn màu " + CNAMES[i]); } },
  })));
  const act = (key, text, fn) => el("button", { type: "button", class: "act", "data-k": key, text, on: { click: fn } });
  const info = () => ({
    ctx, color: COLORS[color], formula: formula(circ), challenge: !!secret, floor: ctx.i,
    link: `${location.origin}${location.pathname}#t=${encode({ ...circ, color })}`,
    ready: !!(circ.g1 && circ.g2), demo: (i) => demo(i),
  });
  const acts = el("div", { class: "acts" }, secret
    ? [act("own", "Tới lượt tớ chế", () => { location.hash = ""; location.reload(); }), act("notes", "Ghi lại", () => ctx.notes())]
    : [act("photo", "Ảnh 9:16", () => openShare("photo", info())), act("clip", "Quay clip", () => openShare("clip", info())),
      act("dare", "Thách bạn", () => openShare("dare", info()))]);
  bar.append(dots, acts);
  bar.hidden = true;
  function paintBar() { [...dots.children].forEach((d, i) => d.setAttribute("aria-pressed", String(i === color))); }
  /* tự gạt khi quay clip */
  function demo(i) {
    const seq = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], [0, 0, 1], [1, 0, 1], [1, 1, 0]];
    seq[i % 8].forEach((v, k) => { if (v !== inputs[k]) { inputs[k] = v; levers[k].set(v); sfx.clack(v); } });
    apply(true);
  }
  apply(true);
  return {
    cap: line,
    zoom: 0.96,
    extraBottom: () => (innerHeight < 500 ? 0 : 112),
    ui(on) { bar.hidden = !on; },
  };
}
