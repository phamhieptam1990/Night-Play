/* Cảnh 8: phòng của em. Tự nối dây, chọn cổng, màu đèn; chụp ảnh/clip 9:16; link thách bạn nối lại mạch. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { pendant } from "./props.js";
import { shell } from "./house.js";
import { makeBit, makeCat } from "./actors.js";
import { fireflies, chip } from "./gates.js";
import { wiring, SOURCE_AT } from "./wiring.js";
import { emptyNet, lamp, complete, formula, value, encode } from "./net.js";
import { CAP, save, persist, finish } from "./logic.js";
import { sfx } from "../core/sound.js";
import { $, el, announce } from "../core/ui.js";
import { openShare } from "./export.js";

export const COLORS = ["#ffb35c", "#ff6fa8", "#5ff0d0", "#7cb8ff", "#c99bff"];
const CNAMES = ["cam ấm", "hồng", "ngọc", "xanh", "tím"];

export function mine(ctx) {
  const b = ctx.b, secret = ctx.challenge, g = ctx.group;
  shell(b, { wall: "#4d4a8c", floor: "#b98a68", trim: "#332f62", spots: [[2.25, 0.8, 0.8, 0.8], [-2.4, 1.3, 0.5, 0.5]] });
  b.cyl(2.25, 0.28, 0.8, 0.62, 0.78, 0.52, "#ff7f8f", { seg: 18 });
  b.ball(2.25, 0.62, 0.8, 0.55, "#ff94a2", { ky: 0.45 });
  b.box(-0.2, 0.02, 0.4, 3.0, 0.04, 2.0, "#4f7fd0", { r: 0.02 });

  const old = save.mine?.links ? save.mine : null;
  const net = emptyNet();
  if (!secret && old) Object.assign(net, { links: { ...old.links }, t1: old.t1, t2: old.t2 });
  let color = secret ? secret.color : old?.color || 0, solved = false, warn = 0;
  const inputs = [0, 0, 0], tried = new Set();
  let preview = null;
  const names = ["A", "B", "C"];
  /* dây từ chấm "đèn" lên bóng trần */
  const feed = ctx.wire([[[2.6, 1.75, -2.32], [2.6, 3.05, -2.32], [2.62, 3.3, -1.7]]], { count: 10, speed: 1.6 });
  const light = pendant(ctx, 2.62, 2.75, -1.55, 0, { power: 2.7, color: COLORS[color], shade: "#4c4680" });
  const flies = secret ? fireflies(ctx, 3.75, -1.6) : null;

  /* dây đèn nháy đổi theo màu đã chọn */
  const n = 16, bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 8, 6), new THREE.MeshBasicMaterial(), n);
  const m = new THREE.Matrix4(), cc = new THREE.Color(), dim = new THREE.Color("#4a5288");
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    bulbs.setMatrixAt(i, m.makeTranslation(-2.95 + u * 5.9, 3.42 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.16, -2.32));
  }
  g.add(bulbs);

  const bit = makeBit(ctx, -1.5, 0, 0.7, 1.0), cat = makeCat(ctx, 2.25, 0.82, 0.8, 0.95);
  const keys = names.map((name) => {
    const [x, y] = SOURCE_AT[name];
    const k = chip(ctx, [x, y, -2.34], 0.62);
    k.set(name);
    return k;
  });

  const out = () => (secret ? lamp(secret.net, inputs) : lamp(net, inputs));
  const board = wiring(ctx, {
    net, values: inputs, key: "s8",
    change: () => { warn = 0; apply(); },
    refuse: () => { ctx.say(CAP.s8[5]); },
  });

  function apply(quiet) {
    const v = secret ? (complete(net) ? lamp(net, inputs) : 0) : lamp(net, inputs);
    board.redraw();
    light.set(v);
    feed.flow([], !!v);
    keys.forEach((k, i) => k.color(inputs[i] ? "#b86e00" : "#39427f"));
    for (let i = 0; i < n; i++) bulbs.setColorAt(i, v ? cc.set(COLORS[(color + (i % 2)) % 5]) : dim);
    bulbs.instanceColor.needsUpdate = true;
    ctx.city(7, v);
    if (!quiet) announce(v ? "Đèn sáng" : "Đèn tắt");
    if (v && !quiet) { bit.cheer(); cat.cheer(); }
    if (secret) {
      let ok = 0;
      flies.paint((x, y, z) => {
        const good = tried.has("" + x + y + z) && complete(net) && lamp(net, [x, y, z]) === lamp(secret.net, [x, y, z]);
        ok += good ? 1 : 0;
        return good ? 1 : 0;
      }, inputs[0] * 4 + inputs[1] * 2 + inputs[2]);
      if (ok === 8 && !solved) { solved = true; sfx.win(); ctx.say(CAP.s8[2]); finish("s8c"); ctx.solved(); }
    } else if (!preview) {
      save.mine = { ...net, links: { ...net.links }, color };
      persist();
    }
    paintBar();
    hotsIn.forEach((h, k) => h.el.setAttribute("aria-pressed", String(!!inputs[k])));
    if (!quiet && !solved) ctx.say(line());
    if (!quiet && !secret && !preview && v && complete(net) && finish("s8")) ctx.solved();
  }
  /* một câu ngắn đúng với tình trạng mạch đang nối */
  function line() {
    if (complete(net)) {
      if (secret) return "Bấm A B C, soi đom đóm coi khớp chưa.";
      const t = `Sáng khi ${formula(net)}`;
      return t.length > 46 ? "Mạch xịn đó! Chụp khoe liền đi." : t;
    }
    if (secret) return CAP.s8[1];
    if (!Object.keys(net.links).length) return inputs.some(Boolean) ? CAP.s8[4] : CAP.s8[0];
    const hot = names.some((s, i) => inputs[i] && value(net, s, inputs));
    return hot ? CAP.s8[4] : CAP.s8[3];
  }

  const hotsIn = names.map((name, k) => ctx.hot({
    label: `Công tắc ${name}`, at: [...SOURCE_AT[name], -2.1], size: 0.66, key: "s8" + "abc"[k],
    tap: () => {
      tried.add(inputs.join(""));
      inputs[k] ^= 1;
      tried.add(inputs.join(""));
      sfx.clack(inputs[k]);
      apply();
    },
  }));

  /* thanh dưới: màu đèn, ảnh, clip, thách bạn */
  const bar = $("#bar"), dots = el("div", { class: "swatches", role: "group", "aria-label": "Màu đèn" });
  COLORS.forEach((c, i) => dots.append(el("button", {
    type: "button", class: "sw", style: `--c:${c}`, "aria-label": "Đèn màu " + CNAMES[i], "data-k": "color" + i,
    on: { click: () => { color = i; light.color(c); sfx.tick(); apply(); announce("Đèn màu " + CNAMES[i]); } },
  })));
  const act = (key, text, fn) => el("button", { type: "button", class: "act", "data-k": key, text, on: { click: fn } });
  const info = () => ({
    ctx, color: COLORS[color], formula: formula(net), challenge: !!secret, floor: ctx.i,
    link: `${location.origin}${location.pathname}#t=${encode(net, color)}`,
    ready: complete(net), demo: (i) => demo(i),
  });
  const acts = el("div", { class: "acts" }, secret
    ? [act("own", "Tới lượt tớ chế", () => { location.hash = ""; location.reload(); }), act("notes", "Ghi lại", () => ctx.notes())]
    : [act("photo", "Ảnh 9:16", () => openShare("photo", info())), act("clip", "Quay clip", () => openShare("clip", info())),
      act("dare", "Thách bạn", () => openShare("dare", info()))]);
  bar.append(dots, acts);
  bar.hidden = true;
  function paintBar() { [...dots.children].forEach((d, i) => d.setAttribute("aria-pressed", String(i === color))); }
  /* tự bấm công tắc khi quay clip */
  function demo(i) {
    const seq = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], [0, 0, 1], [1, 0, 1], [1, 1, 0]];
    seq[i % 8].forEach((v, k) => { if (v !== inputs[k]) { inputs[k] = v; sfx.clack(v); } });
    apply(true);
  }
  /* sổ tay mượn bảng này để chạy thử mạch mẫu; restore() trả lại đúng mạch và công tắc của em */
  function show(sample, v) {
    preview ||= { links: { ...net.links }, t1: net.t1, t2: net.t2, inputs: [...inputs] };
    if (sample) Object.assign(net, { links: { ...sample.links }, t1: sample.t1, t2: sample.t2 });
    if (v) inputs.splice(0, 3, ...v);
    apply(true);
    return lamp(net, inputs);
  }
  function restore() {
    if (!preview) return;
    Object.assign(net, { links: preview.links, t1: preview.t1, t2: preview.t2 });
    inputs.splice(0, 3, ...preview.inputs);
    preview = null;
    apply(true);
  }
  apply(true);
  return {
    cap: line, show, restore, empty: () => !Object.keys(net.links).length,
    zoom: 1.0,
    shotZoom: 1.0,
    box: [-2.98, 0.2, -2.4, 2.98, 3.55, -2.2],
    view: { yaw: 0.07, pitch: 0.34, lift: 0.22 },
    extraBottom: () => (innerHeight < 500 ? 0 : 112),
    ui(on) { bar.hidden = !on; },
  };
}
