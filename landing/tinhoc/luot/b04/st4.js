/* Trạm 4: vuốt chém đống bi làm đôi; lẻ một viên thì viên đó rơi vào khay. Khay đọc từ dưới lên. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round, wait, tween, squash } from "../core/kit-nha-may.js";
import { beads, screen, bin, GOLD, TEAL, PINK } from "./parts.js";

const CX = -0.55, D = 0.36, SLOTS = 5;

export function station4(ctx) {
  const { mat, group, snd, say } = ctx;
  const balls = beads(group, mat, 19, 0.165, TEAL), odd = beads(group, mat, SLOTS, 0.2, GOLD);
  const table = built(mat, (b) => {
    b.box(CX, 0.45, 0.2, 3.9, 0.22, 1.2, "#e9d3b0", { r: 0.08 });
    b.box(CX, 0.14, 0.2, 2.6, 0.4, 0.8, "#8a4a62", { r: 0.1 });
  });
  group.add(table);
  const tray = new THREE.Group();
  group.add(tray);
  const marks = Array.from({ length: SLOTS }, (_, k) => {
    const g = new THREE.Group();
    g.add(built(mat, (b) => b.box(0, 0, -0.15, 1.0, 0.62, 0.28, "#b9854a", { r: 0.1 })));
    const p = panel(0.86, 0.52);
    p.position.z = 0.02;
    g.add(p);
    g.position.set(0, -k * 0.7, 0);
    tray.add(g);
    return { g, p };
  });
  const blade = built(mat, (b) => {
    b.box(0, 0, 0, 0.07, 2.4, 0.1, "#fff6df", { r: 0.02, glow: 1 });
    b.box(0, 1.35, 0, 0.3, 0.34, 0.24, "#ff5d6c", { r: 0.08 });
  });
  blade.position.set(CX, 4.6, 0.75);
  blade.visible = false;
  group.add(blade);
  const out = screen(3.6, 1.05);
  group.add(out);
  let start = 19, n = 19, got = [], busy = false, from = null, tallNow = true, read = false;

  const mark = (k, v, lit) => marks[k].p.redraw((c, W, H) => {
    round(c, 0, 0, W, H, H * 0.3, lit ? GOLD : "#3a1a44");
    if (v !== undefined) fit(c, String(v), W / 2, H / 2 + 2, W * 0.8, H * 0.86, lit ? "#2a1030" : "#fff");
  });
  /* đống m viên = hai khối bằng nhau (3 viên một hàng) + viên lẻ nằm trên, giữa */
  function spot(i, m, gap) {
    const half = m >> 1;
    if (i >= half * 2) return [CX, 0.74 + Math.ceil(half / 3) * D + (half ? 0.06 : 0), 0.45];
    const side = i < half ? -1 : 1, k = i % half, cols = Math.min(3, half);
    const x = CX + side * (gap / 2 + D / 2 + (side < 0 ? cols - 1 - (k % 3) : k % 3) * D);
    return [x, 0.74 + Math.floor(k / 3) * D, 0.45];
  }
  function lay(instant, gap = 0.04, delay = 0) {
    for (let i = 0; i < 19; i++) {
      if (i >= n) { balls.hide(i); continue; }
      const to = spot(i, n, gap);
      instant ? balls.set(i, ...to) : balls.to(i, ...to, { ms: 360, up: 0.35, delay: delay + i * 14 });
    }
  }
  function paint(text) {
    out.show(text);
    out.pop();
  }
  async function chop() {
    if (busy || n < 1) return;
    busy = true;
    ctx.hint(false);
    const alive = ctx.token(), half = n >> 1, r = n % 2, k = got.length;
    snd("chop");
    blade.visible = true;
    await tween(200, (e) => (blade.position.y = 4.6 - 3.3 * e));
    lay(false, 1.0);
    await wait(420);
    if (!alive()) return;
    blade.visible = false;
    const slot = [tray.position.x, tray.position.y - k * 0.7, 0.3];
    if (r) {
      const at = spot(n - 1, n, 1.0);
      balls.hide(n - 1);
      odd.set(k, ...at);
      odd.to(k, ...slot, { ms: 520, up: 0.9, done: () => { odd.hide(k); mark(k, 1); squash(marks[k].g, 0.3); } });
      snd("tray", 1);
    } else {
      mark(k, 0);
      squash(marks[k].g, 0.3);
      snd("tray", 0);
    }
    paint([`${n} : 2 = ${half}`, [`dư ${r}`, "#8a3f00"]]);
    got.push(r);
    say(r ? `Lẻ 1 viên: ghi 1 vào khay.` : `Chia đều, dư 0: ghi 0.`);
    await wait(900);
    if (!alive()) return;
    /* nửa trái đi đóng gói, nửa phải ở lại */
    for (let i = 0; i < half; i++) balls.to(i, CX - 3.6, -0.6, 0.4, { ms: 420, up: 0.6, delay: i * 18, k: 0.3 });
    if (half) snd("belt");
    await wait(520);
    if (!alive()) return;
    n = half;
    if (n) {
      lay(true, 0.04);
      for (let i = 0; i < n; i++) { const to = spot(i, n, 0.04); balls.set(i, to[0], to[1] + 0.7, to[2]); balls.to(i, ...to, { ms: 260, up: 0 }); }
      paint([`Còn ${n}`]);
      busy = false;
      hotPile.el.classList.add("hint");
      return;
    }
    lay(true);
    await readUp(alive);
    busy = false;
  }
  async function readUp(alive) {
    say("Hết bi. Đọc khay từ dưới lên!");
    let s = "";
    for (let k = got.length - 1; k >= 0; k--) {
      await wait(430);
      if (!alive()) return;
      s += got[k];
      mark(k, got[k], true);
      squash(marks[k].g, 0.25);
      snd("rise", got.length - 1 - k);
      paint([s + " …"]);
    }
    read = true;
    paint([`${start} = ${s}`]);
    snd("good");
    say(`${start} viết nhị phân là ${s}.`);
    ctx.done();
    ctx.actions([{ key: "again", text: start === 19 ? "Chém số 13" : "Chém số 19", fn: () => reset(start === 19 ? 13 : 19) }]);
  }
  function reset(v) {
    start = n = v;
    got = [];
    busy = false;
    read = false;
    blade.visible = false;
    ctx.actions([]);
    for (let k = 0; k < SLOTS; k++) { mark(k); odd.hide(k); }
    lay(true);
    for (let i = 0; i < n; i++) { const to = spot(i, n, 0.04); balls.set(i, to[0], to[1] + 3, to[2]); balls.to(i, ...to, { ms: 420, up: 0, delay: i * 22 }); }
    snd("pour", v);
    paint([`${v} viên`]);
    say(`${v} viên bi. Vuốt ngang để chém đôi!`);
  }
  const hotPile = ctx.hot({
    label: "Đống bi: vuốt ngang hoặc chạm để chém đôi", key: "chop", at: [CX, 1.45, 0.5], w: 3.5, h: 2.1,
    drag(e) {
      if (from === null) return;
      if (Math.abs(e.clientX - from) > 36) { from = null; chop(); }
    },
    tap: () => chop(),
    drop() { from = null; },
  });
  hotPile.el.addEventListener("pointerdown", (e) => (from = e.clientX));
  return {
    title: "Máy chém đôi", intro: "19 viên bi. Vuốt ngang để chém đôi!",
    box: (t) => (t ? [-2.55, 0, 0.3, 2.65, 5.55, 0.3] : [-6.5, 0, 0.3, 2.65, 4.6, 0.3]),
    hots: [hotPile],
    layout(t) {
      tallNow = t;
      tray.position.set(2.05, t ? 3.95 : 4.0, 0.2);
      out.position.set(t ? -0.55 : -4.45, t ? 4.9 : 2.5, 0);
      out.scale.setScalar(t ? 1 : 1.05);
      out.userData.scale = out.scale.clone();
    },
    enter() {
      reset(19);
      hotPile.el.classList.add("hint");
    },
    demo: { chop },
    get state() { return { n, got: got.join(""), busy, read, start }; },
  };
}
