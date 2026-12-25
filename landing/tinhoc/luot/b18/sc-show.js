/* Cảnh 5: đèn soi type() lên sáu món. Cảnh 6: thả giá trị vào print(), mỗi dấu phẩy chèn một dấu cách (ô ␣). */
import { el } from "../core/ui.js";
import { glow } from "../core/fx.js";
import { scene, mesh, tag } from "../core/garden-io-scene.js";
import { makeCard, KIND } from "../core/garden-io-props.js";
import { TOKENS, TYPES, typeOfOut } from "./levels.js";

const SAY = { int: "int: số nguyên.", float: "float: số thực.", str: "str: xâu kí tự.", bool: "bool: chỉ True hoặc False." };

export function typeScene(env) {
  const s = scene(env, { seed: 97, robot: 0.6, board: { y: 1.55, h: 1.05 }, front: 1.4 }), board = s.board;
  const at = TYPES.map((v, i) => [(i % 3 - 1) * 1.12 + 0.06, i < 3 ? 0.95 : 0.14, i < 3 ? -0.3 : 0.62]);
  s.group.add(mesh(env.mat, (b) => {
    b.box(0.06, 0.18, -0.34, 3.3, 0.9, 0.36, "#d9b074", { r: 0.06 });
    b.box(0.06, -0.24, 0.62, 3.3, 0.14, 0.5, "#d9b074", { r: 0.04 });
  }));
  const cards = TYPES.map((v, i) => {
    const c = s.add(makeCard(s.group, env.mat, env.reduce, { w: 1.0, h: 0.66 }));
    c.put(...at[i]);
    return c;
  });
  const light = glow("#ffd23f", 1.7, 0.95);
  s.group.add(light);
  const lamp = mesh(env.mat, (b) => {
    b.cone(0, 0, 0, 0.2, 0.26, "#3c5a63", { seg: 14 });
    b.ball(0, -0.13, 0, 0.1, "#ffe27a", { glow: 1, seg: 10, seg2: 8 });
  });
  s.group.add(lamp);
  s.home(-1.65, 1.25);
  const known = new Map();
  const paint = () => cards.forEach((c, i) => { const t = known.get(TYPES[i]); c.set(TYPES[i], t || "none", t ? t : "?"); });
  const aim = (i) => {
    light.position.set(at[i][0], at[i][1], at[i][2] - 0.1);
    lamp.position.set(at[i][0], at[i][1] + 0.55, at[i][2] + 0.1);
    light.layers.mask = s.group.layers.mask;
    cards.forEach((c, k) => c.scale(k === i ? 1.12 : 1));
  };
  s.hots = TYPES.map((v, i) => ({
    key: "mon" + i, label: `Soi kiểu của ${v}`, at: at[i], size: 0.86, hint: i === 0,
    tap: () => (env.p().v === v ? env.play() : env.change("v", v)),
  }));
  s.set = (p) => { paint(); aim(TYPES.indexOf(p.v)); board.set({ head: `type(${p.v})`, lines: ["?"] }); };
  s.run = async (p, res, me) => {
    s.set(p);
    env.line(0);
    env.sfx.gate(true);
    s.robot.cheer();
    await env.wait(350);
    if (!env.live(me)) return null;
    const t = typeOfOut(res.output);
    known.set(p.v, t);
    paint();
    board.set({ head: `type(${p.v})`, lines: [res.output.trim()], tone: "good" });
    board.group.userData.color = KIND[t];
    env.sfx.yes();
    env.line(-1);
    const n = new Set(known.values()).size;
    return { ok: n === 4, cap: `${SAY[t]} ${n === 4 ? "Đủ bốn kiểu!" : `Gặp ${n}/4 kiểu.`}` };
  };
  return s;
}

export function printScene(env) {
  const s = scene(env, { seed: 101, robot: 0.66, board: { y: 1.0, h: 1.3 } }), board = s.board;
  s.group.add(mesh(env.mat, (b) => {
    b.box(0, -0.2, 0.45, 3.35, 0.2, 0.75, "#5a7c8f", { r: 0.06 });
    for (let x = -1.55; x <= 1.6; x += 0.31) b.cyl(x, -0.09, 0.45, 0.07, 0.07, 0.72, "#c3d5de", { rx: Math.PI / 2, seg: 8 });
  }));
  tag(s.group, 0.3).move(0, -0.2, 0.9).set("print()");
  const cards = [0, 1, 2, 3].map(() => s.add(makeCard(s.group, env.mat, env.reduce, { w: 0.64, h: 0.58 })));
  const gaps = [0, 1, 2].map(() => s.add(makeCard(s.group, env.mat, env.reduce, { w: 0.2, h: 0.36 })));
  s.home(-1.25, -0.35);
  const chip = (i) => el("button", {
    type: "button", class: "io-chip", "data-k": "tok" + i, text: TOKENS[i], "aria-label": `Thả ${TOKENS[i]} vào print`,
    on: { click: () => { const list = env.p().items; if (list.length < 4) { env.sfx.roll(i); env.change("items", [...list, TOKENS[i]]); } } },
  });
  s.tools = el("div", { class: "io-row", role: "group", "aria-label": "Giá trị để thả vào print" }, [
    ...TOKENS.map((t, i) => chip(i)),
    el("button", { type: "button", class: "io-chip alt", "data-k": "tok-del", text: "⌫", "aria-label": "Lấy ra hết",
      on: { click: () => { env.sfx.swap(); env.change("items", []); } } }),
  ]);
  const value = (t) => (t === "ten" ? ["An", "str"] : t === "tuoi" ? ["15", "int"] : [t.slice(1, -1), "str"]);
  const place = (items) => {
    const step = 0.86;
    cards.forEach((c, i) => {
      if (i >= items.length) return c.set(null);
      const [text, kind] = value(items[i]);
      c.set(text, kind, items[i].startsWith('"') ? "xâu" : items[i]);
    });
    gaps.forEach((g, i) => (i < items.length - 1 ? g.set("␣", "none") : g.set(null)));
    const x = (i) => (i - (items.length - 1) / 2) * step;
    gaps.forEach((g, i) => g.put(x(i) + step / 2, 0.22, 0.5));
    return x;
  };
  s.set = (p) => {
    const x = place(p.items);
    p.items.forEach((t, i) => cards[i].put(x(i), 0.22, 0.5));
    board.set({ head: "màn hình", lines: [p.items.length ? "?" : "▌"] });
  };
  let before = 0;
  s.run = async (p, res, me) => {
    const n = p.items.length, x = place(p.items);
    p.items.forEach((t, i) => cards[i].put(x(i), 0.22, 0.5));
    if (n > before) { const c = cards[n - 1]; c.put(x(n - 1), 1.7, 0.9); c.fly(x(n - 1), 0.22, 0.5, { arc: 0.2 }); }
    before = n;
    env.line(2);
    await env.wait(500);
    if (!env.live(me)) return null;
    const out = res.output.replace(/\n$/, "");
    board.set({ head: "in ra (␣ là dấu cách)", lines: [out.replace(/ /g, "␣") || " "], tone: n > 2 ? "good" : "plain" });
    env.sfx.yes();
    env.line(-1);
    if (!n) return { ok: false, out: "", cap: "print() trống chỉ in một dòng trắng." };
    return { ok: n > 2, out, cap: n > 2 ? "Mỗi dấu phẩy thành một dấu cách." : "Thả thêm cho đủ ba giá trị." };
  };
  return s;
}
