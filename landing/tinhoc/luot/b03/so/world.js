/* Thế giới chung của sổ bài 3: xưởng máy đèn ấm tràn màn, vật bay tới chỗ, và các tiếng của xưởng. */
import { built } from "../../core/kit-nha-may.js";
import { glow } from "../../core/fx.js";

export function light(ctx) {
  ctx.mat.uniforms.uAmb.value.setRGB(0.66, 0.7, 0.72);
  ctx.mat.uniforms.uSun.value.setRGB(0.46, 0.4, 0.3);
}
/* sàn gạch, tường rộng có cửa sổ, ống và đèn treo; đồ trang trí nằm sau hoặc hai bên vật chính */
export function shop(ctx, { floor = 0 } = {}) {
  light(ctx);
  const b = ctx.b;
  b.box(0, floor - 0.3, 0, 48, 0.58, 7, "#3f7680", { r: 0.1 });
  for (let x = -12; x <= 12; x++) b.box(x * 1.0, floor, 0.3, 0.94, 0.02, 5.6, x % 2 ? "#4f8b93" : "#5a969d", { r: 0 });
  b.box(0, 9, -2.9, 48, 22, 0.3, "#25606a", { r: 0 });
  for (let i = -7; i <= 7; i++) {
    const x = i * 3.1 + 1.2;
    b.box(x, 4.2, -2.7, 1.3, 1.8, 0.1, "#1c4a53", { r: 0.2 });
    for (const dx of [-0.28, 0.28]) for (const dy of [-0.4, 0.4])
      b.box(x + dx, 4.2 + dy, -2.63, 0.46, 0.68, 0.03, (i + dx * 8 + dy * 5) % 3 ? "#3c7880" : "#b0a96c", { r: 0.06, glow: 0.12 });
  }
  b.cyl(0, floor + 0.55, -2.4, 0.13, 0.13, 46, "#ff9f43", { rz: Math.PI / 2 });
  b.cyl(0, 6.6, -2.5, 0.17, 0.17, 46, "#2d626b", { rz: Math.PI / 2 });
  for (const x of [-9, -6, -3.1, 3.1, 6, 9]) {
    b.cyl(x, floor + 2.4, -2.45, 0.1, 0.1, 4.6, "#1f5059");
    b.torus(x, 2.4 + floor, -2.45, 0.15, 0.05, "#c79d5c", { rx: Math.PI / 2 });
  }
  for (const x of [-2.7, 2.7]) {
    b.cyl(x, 8.6, -1.4, 0.02, 0.02, 5, "#1c4048", { seg: 5 });
    b.cone(x, 6.05, -1.4, 0.42, 0.36, "#ffd65a", { seg: 18 });
    b.ball(x, 5.85, -1.4, 0.13, "#fff6c9", { glow: 1 });
    const halo = glow(0xffdf8c, 2.4, 0.4);
    halo.position.set(x, 5.8, -1.3);
    ctx.group.add(halo);
  }
  /* bánh răng quay ở hai góc */
  for (const [x, y, r, s] of [[-3.6, 2.6, 0.75, 0.32], [3.7, 1.9, 0.55, -0.5]]) {
    const g = built(ctx.mat, (c) => {
      c.torus(0, 0, 0, r * 0.72, r * 0.2, "#4a8a8d", { seg: 28 });
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        c.box(Math.cos(a) * r, Math.sin(a) * r, 0, r * 0.3, r * 0.22, 0.14, "#4a8a8d", { rz: a, r: 0.03 });
      }
      for (let i = 0; i < 3; i++) c.box(0, 0, 0, r * 1.3, r * 0.14, 0.1, "#4a8a8d", { rz: (i * Math.PI) / 3 });
    });
    g.position.set(x, y + floor, -2.3);
    ctx.group.add(g);
    if (!ctx.reduce) ctx.tick((dt) => (g.rotation.z += dt * s));
  }
}
/* vật tự trượt tới chỗ: go(vật, [x,y,z], tức thì, độ vồng); pop(vật) nảy một cái */
export function movers(ctx) {
  const list = new Map();
  const of = (o) => {
    if (!list.has(o)) list.set(o, { from: o.position.clone(), to: o.position.clone(), k: 1, up: 0, pop: 0, base: o.scale.clone() });
    return list.get(o);
  };
  ctx.tick((dt) => list.forEach((m, o) => {
    if (m.k < 1) {
      m.k = Math.min(1, m.k + dt * 2.6);
      const e = 1 - (1 - m.k) ** 3;
      o.position.lerpVectors(m.from, m.to, e);
      o.position.y += Math.sin(Math.PI * m.k) * m.up;
    }
    if (m.pop > 0) {
      m.pop = Math.max(0, m.pop - dt * 3);
      const s = Math.sin((1 - m.pop) * Math.PI * 3) * m.pop * 0.25;
      o.scale.set(m.base.x * (1 + s), m.base.y * (1 - s), m.base.z * (1 + s));
    }
  }));
  return {
    go(o, at, instant, up = 0) {
      const m = of(o);
      m.to.set(...at);
      m.up = up;
      if (instant || ctx.reduce) { o.position.copy(m.to); m.k = 1; } else { m.from.copy(o.position); m.k = 0; }
    },
    pop(o) { if (!ctx.reduce) of(o).pop = 1; },
  };
}

/* tiếng của xưởng: mỗi việc một chất liệu */
const fx = (ctx, name, gap, make) => ctx.sound.fx(name, gap, make, 0.4);
export const sfx = {
  belt: (ctx) => fx(ctx, "belt", 120, ({ tone, hiss }) => { hiss(0, 0.34, 0.07, "bandpass", 500, 1400, 2); for (let i = 0; i < 4; i++) tone(150 + i * 18, i * 0.07, 0.05, "square", 0.03); }),
  sum: (ctx) => fx(ctx, "sum", 120, ({ tone }) => [523, 784, 1046].forEach((f, i) => tone(f, i * 0.07, 0.3, "triangle", 0.07))),
  glue: (ctx) => fx(ctx, "glue", 120, ({ tone, hiss }) => { tone(220, 0, 0.2, "sine", 0.12, 440); hiss(0.08, 0.18, 0.08, "lowpass", 900, 300); tone(660, 0.2, 0.2, "triangle", 0.06); }),
  drop: (ctx, k = 0) => fx(ctx, "drop", 55, ({ tone, hiss }) => { tone(240 + k * 60, 0, 0.12, "sine", 0.13, 120 + k * 40); hiss(0, 0.04, 0.1, "bandpass", 1600); }),
  voice: (ctx, k) => fx(ctx, "voice", 90, ({ tone }) => [[523, 659], [392, 523, 659], [880, 440], [659, 988, 784]][k].forEach((f, i) => tone(f, i * 0.09, 0.16, k === 2 ? "square" : "triangle", 0.06))),
  chop: (ctx, k = 0) => fx(ctx, "chop", 50, ({ tone, hiss }) => { hiss(0, 0.07, 0.18, "highpass", 2600 - k * 90); tone(330 * 2 ** (k / 12), 0.02, 0.14, "triangle", 0.08); }),
  stamp: (ctx, code) => fx(ctx, "stamp", 90, ({ tone, hiss }) => { tone(120, 0, 0.1, "square", 0.09, 60); hiss(0, 0.05, 0.17, "lowpass", 1400); tone(300 + code * 6, 0.09, 0.22, "triangle", 0.07); }),
  lever: (ctx, up) => fx(ctx, "lever", 90, ({ tone, hiss }) => { hiss(0, 0.05, 0.13, "bandpass", 900); tone(up ? 320 : 520, 0.03, 0.18, "sawtooth", 0.035, up ? 640 : 260); }),
  pipe: (ctx) => fx(ctx, "pipe", 200, ({ tone, hiss }) => { hiss(0, 0.6, 0.11, "bandpass", 350, 2200, 3); tone(180, 0, 0.55, "sine", 0.05, 620); }),
  lost: (ctx) => fx(ctx, "lost", 200, ({ tone }) => [392, 330, 262].forEach((f, i) => tone(f, i * 0.11, 0.18, "sine", 0.07, f * 0.9))),
  byte: (ctx, k) => fx(ctx, "byte", 80, ({ tone }) => tone(440 * 2 ** (k / 4), 0, 0.2, "sine", 0.11, 300 * 2 ** (k / 4))),
  done: (ctx) => fx(ctx, "done", 200, ({ tone }) => [784, 988, 1175].forEach((f, i) => tone(f, i * 0.08, 0.4, "sine", 0.07))),
};
