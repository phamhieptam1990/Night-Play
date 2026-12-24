/* Trạm 6: dàn đèn 7 bit (128 mã ASCII); gắn thêm đèn thứ tám thì có 256. */
import { built, panel, fit, round, squash, tween, wait, puffs, blob } from "../core/kit-nha-may.js";
import { bitChar } from "./types.js";
import { glow } from "../core/fx.js";
import * as THREE from "/vu-tru/lib/three.module.min.js";

const SP = 0.72, COL = 1.3, ROWS = [3.15, 1.15];

export function station6(ctx) {
  const { mat, group, snd, say } = ctx;
  const stand = built(mat, (b) => {
    b.box(0, 0.55, 0, 5.8, 0.5, 1.0, "#31535c", { r: 0.16 });
    for (const x of [-2.4, 2.4]) b.box(x, 0.18, 0, 0.3, 0.36, 0.7, "#23424a");
  });
  /* điện thoại: hai kệ, mỗi kệ bốn đèn */
  const racks = built(mat, (b) => {
    for (const y of ROWS) b.box(0, y - 0.66, -0.15, 5.3, 0.22, 0.8, "#31535c", { r: 0.09 });
    for (const x of [-2.6, 2.6]) b.box(x, 1.45, -0.35, 0.18, 2.9, 0.3, "#23424a");
  });
  group.add(stand, racks);
  const shade = blob(5.6, 1.4);
  shade.position.y = 0.012;
  group.add(shade);
  const lamps = Array.from({ length: 8 }, (_, i) => {
    const bit = 7 - i, g = new THREE.Group(), off = built(mat, (b) => b.ball(0, 0, 0, 0.27, "#5c7f86", { seg: 18, seg2: 14 }));
    const on = built(mat, (b) => b.ball(0, 0, 0, 0.29, "#ffe27a", { seg: 18, seg2: 14, glow: 1 }));
    g.add(built(mat, (b) => { b.cyl(0, -0.33, 0, 0.17, 0.19, 0.2, "#d7e8ea"); }), off, on);
    const halo = glow(0xffd65a, 1.5, 0.8);
    g.add(halo);
    const w = panel(0.6, 0.3, (c, W, H) => fit(c, String(1 << bit), W / 2, H / 2, W * 0.96, H * 0.8, "#ffe9a8"));
    w.position.set(0, -0.78, 0.55);
    g.add(w);
    group.add(g);
    return { g, on, off, halo, w, bit };
  });
  const screen = panel(4.4, 1.25);
  screen.position.set(0, 3.0, -0.1);
  group.add(screen);
  const plus = built(mat, (b) => {
    b.torus(0, 0, 0, 0.27, 0.05, "#7ff0c0");
    b.box(0, 0, 0, 0.3, 0.08, 0.08, "#7ff0c0", { glow: 0.6 });
    b.box(0, 0, 0, 0.08, 0.3, 0.08, "#7ff0c0", { glow: 0.6 });
  });
  group.add(plus);
  const spark = puffs(group, "#ffe27a", 22);
  let n = 7, value = 0, finished = false, gotA = false, tall = false;
  /* chỗ đứng của đèn mang giá trị 2^bit (bit 7 bên trái nhất; dùng cả cho nút ＋) */
  const spot = (bit) => (tall ? [(1.5 - (bit % 4)) * COL, ROWS[bit > 3 ? 0 : 1]]
    : [((n - 1) / 2 - bit) * SP, 1.45]);

  function paint() {
    lamps.forEach((l) => {
      const used = l.bit < n, lit = used && !!(value & (1 << l.bit));
      l.g.visible = used;
      l.g.position.set(...spot(l.bit), 0);
      l.g.scale.setScalar(tall ? 1.55 : 1.22);
      l.w.position.set(0, tall ? -0.62 : -0.78, tall ? 0.3 : 0.55);
      l.on.visible = l.halo.visible = lit;
      l.off.visible = !lit;
    });
    plus.visible = n === 7;
    const px = tall ? spot(7) : [-4 * SP, 1.45];
    plus.position.set(...px, 0);
    plus.scale.setScalar(tall ? 1.5 : 1.15);
    hots.forEach((h, i) => {
      const bit = 7 - i;
      const [x, y] = spot(bit);
      h.at.splice(0, 3, x, y - 0.1, 0.3);
      h.w = tall ? 1.2 : 0.7;
      h.h = tall ? 1.55 : 1.4;
      h.el.hidden = bit >= n;
      h.el.setAttribute("aria-pressed", String(!!(value & (1 << bit))));
    });
    hotP.at.splice(0, 3, ...px, 0.3);
    hotP.w = hotP.h = tall ? 1.2 : 0.75;
    hotP.el.hidden = n === 8;
    const bits = value.toString(2).padStart(n, "0"), ch = bitChar(value);
    screen.redraw((c, W, H) => {
      round(c, 0, 0, W, H, H * 0.2, "#f4fffc");
      fit(c, bits, W / 2, H * 0.3, W * 0.9, H * 0.4, "#0d3138", 900, true);
      fit(c, `= ${value}  →  ${ch}`, W / 2, H * 0.73, W * 0.92, H * 0.34, "#8a3f00", 900, true);
    });
  }
  function toggle(bit) {
    value ^= 1 << bit;
    ctx.hint(false);
    const on = !!(value & (1 << bit));
    snd(on ? "on" : "off");
    paint();
    squash(lamps[7 - bit].g, 0.3);
    if (value === 65 && !gotA) return win();
    if (n === 8 && value > 127) say("Số trên 127: phần mở rộng.");
    else if (!gotA) say(value > 32 && value < 127 ? `Ra “${bitChar(value)}” rồi. Giờ tìm A = 65.` : "Đèn cộng lại cho đủ 65.");
  }
  async function win() {
    gotA = true;
    const alive = ctx.token();
    snd("good");
    spark(0, 2.6, 0.5);
    tween(500, (k, raw) => screen.scale.setScalar(screen.userData.base * (1 + Math.sin(raw * Math.PI) * 0.12)));
    say("A! Máy chỉ nhớ đèn bật, tắt.");
    await wait(2200);
    if (!alive()) return;
    say(n === 7 ? "7 đèn: đủ 128 kí tự. Chạm ＋ đi." : "8 đèn: đủ 256 kí tự.");
    finish();
  }
  function finish() {
    if (finished) return;
    finished = true;
    ctx.done();
  }
  function more() {
    n = 8;
    ctx.hint(false);
    snd("grow");
    paint();
    ctx.reframe(false);
    spark(...spot(7), 0.5);
    tween(420, (k) => lamps[0].g.scale.setScalar((tall ? 1.55 : 1.22) * (0.2 + 0.8 * k)));
    say("Thêm 1 đèn: gấp đôi, 256 chỗ.");
    if (gotA) finish();
  }
  const hots = lamps.map((l) => ctx.hot({ label: `Đèn giá trị ${1 << l.bit}`, key: "bit" + l.bit, at: [0, 1.25, 0.3], w: 0.64, h: 1.2, tap: () => toggle(l.bit) }));
  const hotP = ctx.hot({ label: "Gắn thêm đèn thứ tám", key: "plus", at: [0, 1.35, 0.3], w: 0.64, h: 1.0, tap: more });
  return {
    title: "Đèn bật, đèn tắt", intro: "Bật đèn sao cho ra chữ A.",
    box: (isTall) => (isTall ? [-2.7, 0.1, 0.3, 2.7, 5.85, 0.3] : [(n === 7 ? -3.25 : -2.9), 0, 0.3, (n === 7 ? 2.55 : 2.9), 3.75, 0.3]),
    hots: [...hots, hotP],
    layout(isTall) {
      tall = isTall;
      stand.visible = !tall;
      racks.visible = tall;
      shade.scale.setScalar(tall ? 0.95 : 1.05);
      screen.position.set(0, tall ? 5.05 : 3.1, -0.1);
      screen.userData.base = tall ? 1.18 : 1.05;
      screen.scale.setScalar(screen.userData.base);
      screen.userData.scale = screen.scale.clone();
      paint();
    },
    enter() {
      n = 7; value = 0; finished = false; gotA = false;
      paint();
      hots[1].el.classList.add("hint");
    },
    demo: { bit: toggle, more, set: (v) => { for (let b = 0; b < 8; b++) if (((v ^ value) >> b) & 1) toggle(b); } },
    get state() { return { value, n, gotA }; },
  };
}
