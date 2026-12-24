/* Trạm 4: vuốt chém câu thành từng kí tự. Dấu cách cũng là một kí tự. */
import { crate, built, panel, fit, round, squash, tween, wait, puffs } from "../core/kit-nha-may.js";
import { chars } from "./types.js";

export const TEXT = "Chào 10A!";
const W = 0.52, GAP = 0.09, HIGH = 1.35;

export function station4(ctx) {
  const { mat, group, snd, say } = ctx;
  const list = chars(TEXT), n = list.length;
  let Y = 1.35, tallNow = false;
  const table = built(mat, (b) => b.box(0, 0, 0.5, 5.5, 0.3, 1.05, "#e9c58b", { r: 0.1 }));
  const legs = built(mat, (b) => { for (const x of [-2.4, 2.4]) b.box(x, 0.5, 0.35, 0.22, 1, 0.5, "#a9885a"); });
  group.add(table, legs);
  const counter = panel(3.6, 0.85);
  counter.position.set(0, 3.15, -0.2);
  group.add(counter);
  const saw = built(mat, (b) => {
    b.cyl(0, 0, 0, 0.36, 0.36, 0.05, "#e3eef0", { rx: Math.PI / 2, seg: 24 });
    for (let i = 0; i < 12; i++) b.cone(Math.cos(i * 0.5236) * 0.4, Math.sin(i * 0.5236) * 0.4, 0, 0.07, 0.16, "#c2d4d8", { rz: i * 0.5236 - Math.PI / 2, seg: 4 });
    b.cyl(0, 0, 0.05, 0.09, 0.09, 0.08, "#ff9f43", { rx: Math.PI / 2 });
  });
  group.add(saw);
  const dust = puffs(group, "#fff1cf", 14);
  const tiles = list.map((c) => {
    const t = crate(mat, { w: W, h: HIGH, color: c === " " ? "#bfeee0" : "#fff1cf",
      draw: (g, w, h) => fit(g, c === " " ? "␣" : c, w / 2, h / 2, w * 0.94, h * 0.52, "#123a43") });
    group.add(t);
    return t;
  });
  let cuts = new Set(), last = null, told = false, goal = 0;
  /* chỗ đứng của từng mảnh: dồn khít, mỗi vết chém hở thêm một khe */
  const xs = () => {
    let x = -(n * W + cuts.size * GAP) / 2;
    return list.map((_, i) => {
      if (cuts.has(i)) x += GAP;
      const at = x + W / 2;
      x += W;
      return at;
    });
  };
  const edge = (i) => { const p = xs(); return (p[i - 1] + p[i]) / 2; };
  function place(ms = 220) {
    xs().forEach((x, i) => {
      const t = tiles[i], from = t.position.x;
      tween(ms, (k) => (t.position.x = from + (x - from) * k));
    });
  }
  const board = (text) => {
    counter.redraw((g, w, h) => {
      round(g, 0, 0, w, h, h * 0.25, "#f4fffc");
      fit(g, text, w / 2, h / 2, w * 0.92, h * 0.55, "#0d3138", 900, true);
    });
    squash(counter, 0.12);
  };
  function cut(i) {
    if (i < 1 || i >= n || cuts.has(i)) return;
    const x = edge(i);
    cuts.add(i);
    ctx.hint(false);
    place();
    board(cuts.size === n - 1 ? `len("${TEXT}") = ${n}` : `${cuts.size + 1} mảnh`);
    dust(x, Y + 0.7, 0.8);
    snd("chop");
    for (const k of [i - 1, i]) squash(tiles[k], 0.18);
    goal = x;
    const space = list.indexOf(" ");
    if (!told && cuts.has(space) && cuts.has(space + 1)) {
      told = true;
      snd("boing");
      say("Ơ, dấu cách cũng là một mảnh!");
      tween(900, (k, raw) => (tiles[space].rotation.z = Math.sin(raw * 18) * (1 - raw) * 0.4));
    }
    if (cuts.size === n - 1) done();
  }
  async function done() {
    const alive = ctx.token();
    snd("good");
    say(`${n} kí tự, kể cả dấu cách!`);
    tiles.forEach((t, i) => wait(i * 70).then(() => squash(t, 0.3)));
    await wait(2000);
    if (!alive()) return;
    say("Văn bản là một dãy kí tự.");
    ctx.done();
  }
  const at = (e) => ctx.world(e.clientX, e.clientY, 0.8)[0];
  const hot = ctx.hot({
    label: "Câu chữ trên bàn cưa: vuốt ngang để chém, hoặc nhấn Enter để chém từng nhát", key: "saw", at: [0, Y, 0.8], w: 5.3, h: 1.9,
    drag(e) {
      const x = at(e);
      goal = x;
      snd("saw");
      if (last !== null) {
        const a = Math.min(last, x), b = Math.max(last, x), found = [];
        for (let i = 1; i < n; i++) if (!cuts.has(i) && edge(i) >= a && edge(i) <= b) found.push(i);
        found.forEach(cut);
      }
      last = x;
    },
    drop() { last = null; },
    tap(e) {
      const free = list.map((_, i) => i).filter((i) => i && !cuts.has(i));
      if (!free.length) return;
      if (!e.detail) return cut(free[0]);
      const x = at(e);
      cut(free.sort((a, b) => Math.abs(edge(a) - x) - Math.abs(edge(b) - x))[0]);
    },
  });
  hot.el.addEventListener("pointerdown", (e) => (last = at(e)));
  return {
    title: "Chém một câu chữ", intro: "Vuốt ngang! Chém câu này ra đi.",
    box: (tall) => (tall ? [-2.72, -0.1, 0.5, 2.72, 4.6, 0.5] : [-2.75, 0, 0.5, 2.75, 3.75, 0.5]),
    hots: [hot],
    /* điện thoại: bàn cao lên, bảng đếm to đặt dưới bàn cho kín màn; ngang: bảng ở trên */
    layout(tall) {
      tallNow = tall;
      Y = tall ? 2.6 : 1.35;
      table.position.y = Y - HIGH / 2 - 0.15;
      legs.scale.y = Math.max(0.1, table.position.y);
      counter.position.set(0, tall ? 0.8 : 3.25, tall ? 0.9 : -0.2);
      counter.scale.setScalar(tall ? 1.3 : 1.15);
      counter.userData.scale = counter.scale.clone();
      hot.at[1] = Y;
      tiles.forEach((t) => (t.position.y = Y));
    },
    enter() {
      cuts = new Set();
      last = null;
      told = false;
      goal = -2.15;
      saw.position.set(-2.15, Y + HIGH / 2 + 0.55, 0.55);
      snd("thud");
      xs().forEach((x, i) => {
        const t = tiles[i], drop = 2 + i * 0.16;
        t.rotation.z = 0;
        t.position.set(x, Y + drop, 0.5);
        tween(420 + i * 45, (k) => (t.position.y = Y + (1 - k) * drop), (v) => v * v).then(() => squash(t, 0.14));
      });
      board(`“${TEXT}”`);
      hot.el.classList.add("hint");
    },
    tick(dt, t) {
      saw.position.x += (goal - saw.position.x) * Math.min(1, dt * 14);
      if (!ctx.reduce) saw.rotation.z -= dt * 7;
      saw.position.y = Y + HIGH / 2 + 0.55 + (ctx.reduce ? 0 : Math.sin(t * 3) * 0.05);
    },
    demo: { cut, all: () => { for (let i = 1; i < n; i++) cut(i); } },
    get state() { return { cuts: cuts.size, n }; },
  };
}
