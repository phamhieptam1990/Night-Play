/* Trạm 5: xoay đĩa chữ, máy dập mã số ASCII; cần gạt hoa/thường lệch đúng 32. */
import { built, panel, fit, round, squash, tween, wait, textCrate, puffs } from "../core/kit-nha-may.js";
import { code } from "./types.js";
import * as THREE from "/vu-tru/lib/three.module.min.js";

export const RING = ["A", "B", "C", "D", "E", "F", "G", "a", "b", "c", "0", "1", "2", " "];
const R = 1.55, CY = 2.35, STEPA = (Math.PI * 2) / RING.length, show = (c) => (c === " " ? "␣" : c);
const other = (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());

export function station5(ctx) {
  const { mat, group, snd, say } = ctx;
  const disc = new THREE.Group();
  disc.position.set(0, CY, -0.2);
  disc.add(built(mat, (b) => {
    b.cyl(0, 0, 0, R + 0.34, R + 0.34, 0.3, "#e9c58b", { rx: Math.PI / 2, seg: 48 });
    b.torus(0, 0, 0.16, R + 0.34, 0.07, "#c79d5c", { seg: 48 });
    b.cyl(0, 0, 0.18, R - 0.4, R - 0.4, 0.14, "#2b6470", { rx: Math.PI / 2, seg: 40 });
  }));
  const keys = RING.map((c, i) => {
    const k = textCrate(mat, show(c), { w: 0.56, h: 0.56, d: 0.2, color: c === " " ? "#bfeee0" : "#fff1cf" });
    k.position.set(Math.sin(i * STEPA) * R, Math.cos(i * STEPA) * R, 0.3);
    disc.add(k);
    return k;
  });
  group.add(disc);
  const press = built(mat, (b) => {
    b.box(0, 0.45, 0, 0.9, 0.34, 0.7, "#ff6b6b", { r: 0.12 });
    b.cyl(0, 0.9, 0, 0.13, 0.13, 0.6, "#d7e8ea");
    b.box(0, 0.2, 0, 0.66, 0.16, 0.5, "#c94b4b", { r: 0.05 });
  });
  group.add(press);
  const screen = panel(1.9, 1.05);
  screen.position.set(0, CY, 0.25);
  group.add(screen);
  const tape = panel(3.2, 0.46);
  tape.position.set(-0.3, 0.24, 0.6);
  group.add(tape);
  const lever = new THREE.Group();
  lever.position.set(1.75, 0.15, 0.55);
  lever.add(built(mat, (b) => b.box(0, 0, 0, 0.62, 0.3, 0.5, "#31535c", { r: 0.1 })));
  const stick = new THREE.Group();
  stick.add(built(mat, (b) => { b.cyl(0, 0.35, 0, 0.05, 0.05, 0.7, "#d7e8ea"); b.ball(0, 0.74, 0, 0.17, "#ff9f43"); }));
  lever.add(stick);
  const sign = panel(0.9, 0.34, (g, w, h) => { round(g, 0, 0, w, h, h / 2, "#fff6df"); fit(g, "a ⇄ A", w / 2, h / 2, w * 0.9, h * 0.72, "#10323a"); });
  sign.position.set(0, -0.02, 0.3);
  lever.add(sign);
  group.add(lever);
  const spark = puffs(group, "#ffe27a", 18);
  let turn = 0, goal = 0, at = 0, seenC = [], last = null, dragging = false, busy = 0, flips = 0, finished = false;

  const index = (t) => ((Math.round(-t / STEPA) % RING.length) + RING.length) % RING.length;
  const near = (d) => (d > RING.length / 2 ? d - RING.length : d < -RING.length / 2 ? d + RING.length : d);
  function print(text, small) {
    screen.redraw((g, w, h) => {
      round(g, 0, 0, w, h, h * 0.2, "#f4fffc");
      fit(g, text, w / 2, small ? h * 0.34 : h / 2, w * 0.9, h * 0.48, "#0d3138", 900, true);
      if (small) fit(g, small, w / 2, h * 0.76, w * 0.9, h * 0.27, "#8a3f00", 800, true);
    });
    squash(screen, 0.14);
  }
  function paintTape() {
    tape.redraw((g, w, h) => {
      if (!seenC.length) return;
      round(g, 0, 0, w, h, h / 2, "rgba(6,30,36,.75)");
      fit(g, seenC.slice(-5).map((c) => `${show(c)}=${code(c)}`).join("  "), w / 2, h / 2, w * 0.94, h * 0.6, "#ffe9a8", 800, true);
    });
  }
  async function stamp(extra) {
    const me = ++busy, alive = ctx.token(), c = RING[at];
    hot.el.setAttribute("aria-valuenow", at);
    hot.el.setAttribute("aria-valuetext", `${c === " " ? "dấu cách" : c}, mã ${code(c)}`);
    tween(260, (k, raw) => (press.position.y = CY + R + 0.25 - Math.sin(raw * Math.PI) * 0.34));
    await wait(130);
    if (!alive() || me !== busy) return;
    snd("stamp");
    spark(0, CY + R, 0.6);
    squash(keys[at], 0.3);
    print(`${show(c)} → ${code(c)}`, extra);
    const fresh = !seenC.includes(c);
    if (fresh) seenC.push(c);
    paintTape();
    if (!extra) {
      if (seenC.length === 1) say(`Máy lưu “${show(c)}” bằng số ${code(c)}.`);
      else if (c === " ") say("Dấu cách cũng có mã: 32.");
      else if (seenC.length === 3) say("Chữ liền nhau thì số liền nhau.");
      else if (seenC.length >= 4 && !flips) say("Gạt cần a ⇄ A thử xem.");
    }
    check();
  }
  async function check() {
    if (seenC.length >= 3 && !flips) hotL.el.classList.add("hint");
    if (finished || seenC.length < 4 || !flips) return;
    finished = true;
    const alive = ctx.token();
    await wait(1900);
    if (!alive()) return;
    say("Bảng số chung đó tên là ASCII.");
    ctx.done();
  }
  function snap(extra) {
    at = index(goal);
    const base = -at * STEPA;
    goal = base + Math.round((goal - base) / (Math.PI * 2)) * Math.PI * 2;
    stamp(extra);
  }
  const step = (d) => { goal -= d * STEPA; ctx.hint(false); snd("dial"); snap(); };
  const angle = (e) => { const [x, y] = ctx.world(e.clientX, e.clientY, 0.1); return Math.atan2(x, y - CY); };
  const hot = ctx.hot({
    label: "Đĩa chữ: kéo vòng tròn để xoay, hoặc dùng phím mũi tên", key: "wheel", at: [0, CY, 0.3], w: (R + 0.34) * 2, h: (R + 0.34) * 2,
    drag(e) {
      const a = angle(e);
      if (last !== null) {
        goal -= Math.atan2(Math.sin(a - last), Math.cos(a - last));
        if (index(goal) !== at) { at = index(goal); snd("dial"); }
      }
      last = a;
      dragging = true;
      ctx.hint(false);
    },
    drop() { last = null; dragging = false; snap(); },
    tap(e) {
      if (!e.detail) return step(1);
      step(near(((index(goal) + Math.round(angle(e) / STEPA) + RING.length) % RING.length) - index(goal)));
    },
  });
  hot.el.style.borderRadius = "50%";
  hot.el.setAttribute("role", "slider");
  hot.el.setAttribute("aria-valuemin", 0);
  hot.el.setAttribute("aria-valuemax", RING.length - 1);
  hot.el.addEventListener("pointerdown", (e) => (last = angle(e)));
  hot.el.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    step(d);
  });
  function flip() {
    const c = RING[at], o = other(c), to = RING.indexOf(o);
    ctx.hint(false);
    tween(320, (k, raw) => (stick.rotation.z = Math.sin(raw * Math.PI) * -0.8));
    snd("lever");
    if (o === c || to < 0) return say("Xoay tới A, B hoặc C rồi gạt.");
    goal -= near(to - at) * STEPA;
    at = to;
    flips++;
    const up = code(o) > code(c);
    stamp(`${code(c)} ${up ? "+" : "−"} 32 = ${code(o)}`);
    say(up ? "Chữ thường: cộng thêm đúng 32." : "Chữ hoa: bớt đúng 32.");
  }
  const hotL = ctx.hot({ label: "Cần gạt đổi chữ hoa, chữ thường", key: "case", at: [1.75, 0.17, 0.7], w: 1.0, h: 0.6, tap: flip });
  return {
    title: "Mỗi chữ một con số", intro: "Xoay đĩa. Xem máy gọi chữ là gì.",
    box: (tall) => (tall ? [-2.15, -0.1, -0.4, 2.3, CY + R + 1.45, 0.8] : [-2.15, -0.05, 0.3, 2.3, CY + R + 1.4, 0.3]),
    hots: [hot, hotL],
    enter() {
      turn = goal = 3 * STEPA;
      at = index(goal);
      seenC = []; flips = 0; finished = false; last = null; dragging = false;
      press.position.set(0, CY + R + 0.25, 0.35);
      screen.redraw((g, w, h) => { round(g, 0, 0, w, h, h * 0.2, "#f4fffc"); fit(g, "? → ?", w / 2, h / 2, w * 0.8, h * 0.5, "#0d3138", 900, true); });
      paintTape();
      hot.el.classList.add("hint");
    },
    tick(dt) {
      turn += (goal - turn) * (ctx.reduce ? 1 : Math.min(1, dt * (dragging ? 30 : 11)));
      disc.rotation.z = turn;
      for (const k of keys) k.rotation.z = -turn;
    },
    demo: { to: (c) => step(RING.indexOf(c) - index(goal)), flip },
    get state() { return { at: RING[index(goal)], seen: seenC.join(""), flips }; },
  };
}
