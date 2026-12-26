/* Máy số / máy chữ, bốn máy theo nhóm, và bạn thợ có chiều cao lẻ. */
import { machine, textCrate, crate, built, panel, fit, round, icon, puffs } from "../../core/kit-nha-may.js";
import { worker } from "../st3.js";
import { shop, movers, sfx } from "./world.js";

const sign = (ctx, text, w, x, y, z) => {
  const s = panel(w, 0.4, (g, W, H) => { round(g, 0, 0, W, H, H / 2, "#fff6df"); fit(g, text, W / 2, H / 2, W * 0.9, H * 0.74, "#10323a"); });
  s.position.set(x, y, z);
  ctx.group.add(s);
  return s;
};

export function typeScene(ctx) {
  shop(ctx);
  const mv = movers(ctx), spark = puffs(ctx.group, "#ffe08a");
  const X = [-1.08, 1.08], BASE = 0.75;
  ctx.b.box(0, BASE / 2, -0.3, 4.3, BASE, 1.3, "#e9c58b", { r: 0.1 });
  const M = ["plus", "aa"].map((ico, i) => {
    const m = machine(ctx.mat, { color: i ? "#4d94ff" : "#ff9f43", ico, w: 1.7, h: 1.5, sw: 2.05, sh: 0.62 });
    m.group.position.set(X[i], BASE, -0.3);
    ctx.group.add(m.group);
    sign(ctx, i ? "Máy chữ" : "Máy số", 1.5, X[i], 0.38, 0.45);
    return m;
  });
  const blocks = [0, 1].map(() => {
    const c = textCrate(ctx.mat, "2", { w: 0.8, h: 0.8 });
    ctx.group.add(c);
    return c;
  });
  const home = (instant) => blocks.forEach((c, k) => { c.visible = true; mv.go(c, [k ? 0.5 : -0.5, 5.15, 0.4], instant); });
  const text = ["2 + 2 = 4", '"2"+"2" = "22"'];
  return {
    box: [-2.15, 0, -0.7, 2.15, 5.7, 0.8], view: { yaw: 0.06, pitch: 0.2 },
    spots: [
      { key: "so", v: "so", at: [X[0], 1.75, 0.4], size: 1.8, label: "Máy số: cho hai khối 2 vào" },
      { key: "chu", v: "chu", at: [X[1], 1.75, 0.4], size: 1.8, label: "Máy chữ: cho hai khối 2 vào", hint: true },
    ],
    set(id, o = {}) {
      ctx.stopTimers();
      M.forEach((m) => m.print("?"));
      if (!id) return home(true);
      const i = id === "so" ? 0 : 1;
      home(true);
      sfx.belt(ctx);
      blocks.forEach((c, k) => ctx.later(k * 130, () => mv.go(c, [X[i] + (k ? 0.25 : -0.25), BASE + 2.0, -0.2], false, 0.6)));
      ctx.later(560, () => {
        blocks.forEach((c) => (c.visible = false));
        mv.pop(M[i].body);
        M[i].print(text[i]);
        spark(X[i], BASE + 2.0, 0.3);
        i ? sfx.glue(ctx) : sfx.sum(ctx);
      });
      ctx.later(1500, () => home(false));
    },
  };
}

export function groupScene(ctx) {
  shop(ctx);
  const mv = movers(ctx), spark = puffs(ctx.group, "#ffe27a");
  const DEF = [["so", "Số", "#ff9f43", "plus", "8,5"], ["vb", "Văn bản", "#4d94ff", "aa", "An"],
    ["lg", "Lôgic", "#22c99a", "bulb", "Đúng"], ["dpt", "Đa phương tiện", "#f0609e", "photo", ""]];
  const at = (i) => [i % 2 ? 1.08 : -1.08, i < 2 ? 2.35 : 0, -0.4];
  ctx.b.box(0, 2.22, -0.4, 4.3, 0.18, 1.25, "#e9c58b", { r: 0.06 });
  for (const x of [-2.12, 2.12]) ctx.b.box(x, 1.1, -0.8, 0.14, 2.2, 0.14, "#a9885a");
  const M = DEF.map(([, name, color, ico, val], i) => {
    const m = machine(ctx.mat, { color, ico, w: 1.55, h: 1.25, screen: false });
    m.group.position.set(...at(i));
    ctx.group.add(m.group);
    sign(ctx, name, 1.75, at(i)[0], at(i)[1] + 0.14, 0.3);
    const it = val ? textCrate(ctx.mat, val, { w: 0.95, h: 0.75 })
      : crate(ctx.mat, { w: 0.95, h: 0.75, draw: (g, W, H) => icon(g, "photo", W / 2, H / 2, H * 0.7, "#c2367c") });
    ctx.group.add(it);
    return { m, it };
  });
  const shelf = (i) => [(i - 1.5) * 1.02, 4.75, 0.3];
  const home = (instant) => M.forEach((d, i) => { d.it.visible = true; mv.go(d.it, shelf(i), instant); });
  const shown = ["8,5", "“An”", "Đúng", "ảnh ♪"];
  return {
    box: [-2.15, 0, -0.7, 2.15, 5.3, 0.8], view: { yaw: -0.07, pitch: 0.22 },
    spots: DEF.map(([id, name], i) => ({ key: id, v: id, at: [at(i)[0], at(i)[1] + 0.85, 0.3], size: 1.6, label: `Máy ${name}`, hint: i === 1 })),
    set(id, o = {}) {
      ctx.stopTimers();
      home(true);
      M.forEach((d) => d.m.clear());
      const i = DEF.findIndex((d) => d[0] === id);
      if (i < 0) return;
      const d = M[i];
      sfx.belt(ctx);
      mv.go(d.it, [at(i)[0], at(i)[1] + 1.85, -0.3], false, 0.7);
      ctx.later(480, () => {
        d.it.visible = false;
        d.m.print(shown[i]);
        mv.pop(d.m.body);
        spark(at(i)[0], at(i)[1] + 1.6, 0.3);
        sfx.voice(ctx, i);
      });
    },
    why(on) {
      if (on) { M[1].m.print("ÿØÿà?"); sfx.lost(ctx); } else M[1].m.clear();
    },
  };
}

export function numScene(ctx) {
  shop(ctx);
  const mv = movers(ctx), dust = puffs(ctx.group, "#ffc98a");
  const M1 = 2.05, HEIGHTS = [1.52, 1.75, 1.38, 1.9];
  let k = 0, mode = null;
  const me = worker(ctx.mat, "#4d94ff");
  me.position.set(-0.2, 0, 0.3);
  me.scale.set(1.3, 1, 1.3);
  ctx.group.add(me);
  ctx.b.box(-1.55, 2.2, 0, 0.4, 4.4, 0.14, "#fff1cf", { r: 0.06 });
  for (let i = 0; i <= 20; i++) ctx.b.box(-1.55 + (i % 10 ? 0.08 : 0), i * M1 * 0.1 + 0.01, 0.09, i % 10 ? 0.16 : 0.34, 0.03, 0.02, "#25525c", { r: 0 });
  ["0 m", "1 m", "2 m"].forEach((t, i) => ctx.label(t, -2.1, i * M1 + 0.16, 0.2, { size: 0.34, color: "#ffffff", halo: "rgba(5,30,36,.9)" }));
  const cut = built(ctx.mat, (b) => b.box(0, 0, 0, 0.9, 1, 0.3, "#ff9f43", { r: 0.08 }));
  ctx.group.add(cut);
  const tag = panel(3.3, 0.78);
  tag.position.set(0.15, 4.85, 0.3);
  ctx.group.add(tag);
  const v = () => HEIGHTS[k], vi = (h) => h.toFixed(2).replace(".", ",");
  function paint(text) {
    tag.redraw((g, W, H) => { round(g, 0, 0, W, H, H * 0.3, "#f4fffc"); fit(g, text, W / 2, H / 2, W * 0.92, H * 0.66, "#0d3138", 900, true); });
    mv.pop(tag);
  }
  function show(instant) {
    cut.visible = false;
    const whole = mode === "int";
    me.height(whole ? Math.trunc(v()) * M1 / 1.6 : v() * M1 / 1.6);
    paint(mode === "int" ? `int(${v()}) = ${Math.trunc(v())}` : mode === "float" ? `float: ${v()}` : `${vi(v())} m`);
    if (whole) {
      const lost = (v() - 1) * M1;
      cut.visible = true;
      cut.scale.set(1, lost, 1);
      cut.position.set(-0.2, M1 + lost / 2, 0.3);
      if (!instant) { mv.go(cut, [1.35, lost / 2, 0.5], false, 0.9); dust(-0.2, M1 + 0.2, 0.7); } else mv.go(cut, [1.35, lost / 2, 0.5], true);
    }
  }
  return {
    box: [-2.3, 0, -0.5, 1.9, 5.35, 0.8], view: { yaw: 0.08, pitch: 0.16 },
    spots: [{ key: "h", v: "h", at: [-0.2, 1.7, 0.5], size: 1.8, label: "Bạn thợ: chạm để đổi chiều cao", hint: true }],
    set(id, o = {}) {
      mode = id;
      show(o.instant);
      if (!o.instant) id === "int" ? sfx.chop(ctx, 0) : sfx.voice(ctx, 0);
    },
    tap() {
      k = (k + 1) % HEIGHTS.length;
      show(false);
      mv.pop(me);
      sfx.byte(ctx, k);
      return `Bạn thợ cao ${vi(v())} m, có phần lẻ.`;
    },
  };
}
