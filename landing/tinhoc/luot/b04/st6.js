/* Trạm 6: két của robot. Xoay sáu vòng 0/1 cho ra đúng tổng 11011 + 11010 thì cửa mở. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round, tween, wait, puffs, squash, ease } from "../core/kit-nha-may.js";
import { beads, screen, bin, GOLD, TEAL, PINK } from "./parts.js";

const A = 27, B = 26, N = 6, GX = 0.8, ANSWER = bin(A + B, N);
const X = (bit) => (2.5 - bit) * GX;

export function station6(ctx) {
  const { mat, group, snd, say } = ctx;
  const out = screen(3.9, 0.9);
  out.position.set(0, 5.45, 0);
  /* đề toán (màn + hai hàng bi): màn dọc ở trên két, màn ngang đứng bên trái */
  const top = new THREE.Group();
  group.add(top);
  top.add(out);
  /* hai số cộng viết bằng bi: bi sáng là 1, vòng trống là 0 */
  top.add(built(mat, (b) => {
    for (const [v, y] of [[A, 4.55], [B, 3.8]]) for (let bit = 0; bit < N; bit++) b.torus(X(bit), y, -0.3, 0.26, 0.035, "#c98fb0", { seg: 20 });
    b.box(0, 3.35, -0.3, N * GX + 0.2, 0.08, 0.1, "#fff0d6", { r: 0.03 });
  }));
  group.add(built(mat, (b) => {
    /* hộc két phía sau cửa: thỏi vàng */
    b.box(0, 1.75, -0.75, 5.3, 2.7, 0.2, "#2a1030", { r: 0.08 });
    for (let k = 0; k < 9; k++) b.box(-1.6 + (k % 5) * 0.8 + (k > 4 ? 0.4 : 0), 0.75 + (k > 4 ? 0.34 : 0), -0.4, 0.68, 0.3, 0.4, GOLD, { r: 0.08, glow: 0.5 });
  }));
  [[A, 4.55, TEAL], [B, 3.8, PINK]].forEach(([v, y, c]) => {
    const set = beads(top, mat, N, 0.25, c);
    for (let bit = 0; bit < N; bit++) v >> bit & 1 ? set.set(bit, X(bit), y, -0.2) : set.hide(bit);
  });
  const hinge = new THREE.Group();
  hinge.position.set(-2.6, 0, 0.1);
  group.add(hinge);
  const door = new THREE.Group();
  door.position.set(2.6, 0, 0);
  hinge.add(door);
  door.add(built(mat, (b) => {
    b.box(0, 1.75, 0, 5.2, 2.7, 0.3, "#b9854a", { r: 0.12 });
    b.box(0, 1.75, 0.12, 4.95, 2.45, 0.1, "#8a5f3e", { r: 0.04 });
    for (const x of [-2.3, 2.3]) for (const y of [0.75, 2.75]) b.ball(x, y, 0.2, 0.1, "#ffd08a");
  }));
  const dials = Array.from({ length: N }, (_, bit) => {
    const g = new THREE.Group(), face = panel(0.7, 1.15);
    g.add(built(mat, (b) => b.box(0, 0, -0.06, 0.74, 1.22, 0.1, "#e9d3b0", { r: 0.05 })), face);
    face.position.z = 0.012;
    g.position.set(X(bit), 1.7, 0.26);
    door.add(g);
    return { g, face, v: 0 };
  });
  const lamp = built(mat, (b) => b.ball(0, 0, 0, 0.15, "#5fe0c8", { glow: 1 }));
  lamp.position.set(0, 2.85, 0.25);
  lamp.visible = false;
  door.add(lamp);
  /* robot giữ két */
  const bot = new THREE.Group();
  bot.add(built(mat, (b) => {
    b.box(0, 0, 0, 0.8, 0.55, 0.5, "#6fb4ff", { r: 0.18 });
    b.box(0, 0.54, 0, 0.66, 0.46, 0.46, "#dff0ff", { r: 0.16 });
    b.box(0, 0.54, 0.22, 0.5, 0.24, 0.05, "#2a1030", { r: 0.08 });
    for (const x of [-0.12, 0.12]) b.ball(x, 0.55, 0.27, 0.055, "#7ff0c0", { glow: 1 });
    b.cyl(0, 0.9, 0, 0.02, 0.02, 0.24, "#d9a35a");
    b.ball(0, 1.04, 0, 0.08, "#ff5d6c", { glow: 0.8 });
    for (const x of [-0.5, 0.5]) b.cyl(x, -0.02, 0.05, 0.08, 0.08, 0.42, "#4d8fd6", { rz: x > 0 ? -0.5 : 0.5 });
  }));
  group.add(bot);
  const spark = puffs(group, "#ffe27a", 34);
  let open = false, hint = 0;
  const value = () => dials.reduce((s, d, bit) => s + (d.v << bit), 0);
  function draw(bit) {
    const d = dials[bit];
    d.face.redraw((c, W, H) => {
      round(c, 0, 0, W, H, W * 0.22, "#fff8ea");
      fit(c, String(d.v ^ 1), W / 2, H * 0.13, W * 0.6, H * 0.2, "#c3a7b8");
      fit(c, String(d.v), W / 2, H * 0.52, W * 0.8, H * 0.48, "#2a1030");
      fit(c, String(d.v ^ 1), W / 2, H * 0.9, W * 0.6, H * 0.2, "#c3a7b8");
    });
  }
  function paint() {
    out.show(open ? [["= " + ANSWER, "#2a1030"], ["27 + 26 = 53", "#0f6b55"]] : ["11011 + 11010 = ?", [`vòng số: ${bin(value(), N)}`, "#8a3f00"]]);
    hots.forEach((h, i) => i < N && h.el.setAttribute("aria-label", `Vòng số cột ${1 << i}, đang là ${dials[i].v}. Chạm để xoay`));
  }
  async function turn(bit) {
    if (open) return void say("Két mở rồi: 110101 là 53.");
    ctx.hint(false);
    const d = dials[bit];
    d.v ^= 1;
    draw(bit);
    snd("dial", d.v);
    tween(220, (k, raw) => (d.g.rotation.x = Math.sin(raw * Math.PI) * (d.v ? -0.7 : 0.7)), (k) => k);
    paint();
    if (value() !== A + B) return void say(`Vòng số đang là ${value()}.`);
    open = true;
    paint();
    const alive = ctx.token();
    lamp.visible = true;
    snd("good");
    say("Cạch! 11011 + 11010 = 110101.");
    await wait(900);
    if (!alive()) return;
    snd("door");
    /* màn ngang: đề toán đứng bên trái, cửa mở vuông góc để khỏi che */
    const swing = innerHeight > innerWidth ? -1.95 : -1.5;
    tween(1100, (k) => (hinge.rotation.y = swing * k), ease.io);
    await wait(500);
    spark(0, 1.6, 0.4);
    squash(bot, 0.35);
    ctx.done();
    await wait(1700);
    if (alive()) say("27 + 26 = 53. Két mở!");
  }
  /* robot mách từng cột, không chấm đúng sai */
  const TIPS = ["Cột phải: 1 + 0 = 1.", "Cột 2: 1 + 1 = 10, viết 0 nhớ 1.", "Cột 4: 0 + 0 + nhớ 1 = 1.",
    "Cột 8: 1 + 1 = 10, viết 0 nhớ 1.", "Cột 16: 1 + 1 + nhớ 1 = 11.", "Cột 32: chỉ còn số nhớ, 1."];
  const hots = dials.map((d, bit) => ctx.hot({ label: "Vòng số", key: "v" + bit, at: [X(bit), 1.7, 0.5], w: 0.78, h: 1.3, tap: () => turn(bit) }));
  hots.push(ctx.hot({ label: "Robot giữ két: chạm để nghe mách", key: "bot", at: [0, 0.55, 1.2], w: 1.4, h: 1.0,
    tap() { ctx.hint(false); squash(bot, 0.25); snd("hop"); say(TIPS[hint++ % TIPS.length]); } }));
  return {
    title: "Két của robot", intro: "Xoay vòng số cho ra tổng. Robot mách.",
    box: (t) => (t ? [-2.75, -0.2, 0.3, 2.75, 5.95, 0.3] : [-8.1, -0.1, 0.3, 2.75, 3.3, 0.3]),
    hots,
    layout(t) { top.position.set(t ? 0 : -5.45, t ? 0 : -2.7, 0); bot.position.set(0, 0.28, 1.0); bot.scale.setScalar(0.85); bot.userData.scale = bot.scale.clone(); },
    enter() {
      open = false; hint = 0;
      hinge.rotation.y = 0;
      lamp.visible = false;
      dials.forEach((d, bit) => { d.v = 0; draw(bit); });
      paint();
      hots[0].el.classList.add("hint");
    },
    demo: { turn, solve: () => dials.forEach((d, bit) => { if (d.v !== (((A + B) >> bit) & 1)) turn(bit); }) },
    get state() { return { value: value(), open }; },
  };
}
