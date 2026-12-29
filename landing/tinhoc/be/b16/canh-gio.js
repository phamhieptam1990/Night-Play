/* Cảnh 3: bốn hũ thời gian (chơi máy, chạy nhảy, ngủ, đọc sách), chia bi cho đều. Cảnh 4: chơi một lúc, chuông hẹn reo thì tắt máy; lần cuối Bit đi ngủ. */
import { THREE, shape, group } from "../core/world.js";
import { tablet, monitor, laptop, CASE } from "../core/models-pc.js";
import { roundButton } from "../core/models-more.js";
import { powerIcon, film, star } from "../core/draw2d.js";
import { card, stool, pop } from "../core/an-toan.js";
import { gameScreen, oval, box } from "../core/hinh-an-toan.js";
import { bell, moon } from "../b12/do.js";

const G = -0.75;
const INK = "#17305c";
const stroke = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; };
const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); };
/* hình trên biển của bốn hũ */
const JARS = [
  ["may", "#4cb2fa", (g, x, y, s) => { box(g, x - s * 0.24, y - s * 0.38, s * 0.48, s * 0.76, s * 0.07, "#35436e"); box(g, x - s * 0.18, y - s * 0.3, s * 0.36, s * 0.56, s * 0.03, "#8fd6ff"); }],
  ["chay", "#3ec46d", (g, x, y, s) => {
    oval(g, x + s * 0.08, y - s * 0.3, s * 0.12, s * 0.12, INK);
    stroke(g, INK, s * 0.11);
    path(g, [[x + s * 0.02, y - s * 0.16], [x - s * 0.07, y + s * 0.1], [x + s * 0.16, y + s * 0.22], [x + s * 0.1, y + s * 0.42]]); g.stroke();
    path(g, [[x - s * 0.07, y + s * 0.1], [x - s * 0.25, y + s * 0.33], [x - s * 0.42, y + s * 0.3]]); g.stroke();
    path(g, [[x - s * 0.3, y - s * 0.02], [x - s * 0.01, y - s * 0.12], [x + s * 0.3, y + s * 0.02]]); g.stroke();
  }],
  ["ngu", "#8a6cf0", (g, x, y, s) => {
    oval(g, x - s * 0.06, y, s * 0.36, s * 0.36, "#8a6cf0"); oval(g, x + s * 0.12, y - s * 0.11, s * 0.31, s * 0.31, "#ffffff");
    star(g, x + s * 0.25, y - s * 0.22, s * 0.11); star(g, x + s * 0.33, y + s * 0.16, s * 0.08);
  }],
  ["sach", "#ff9f43", (g, x, y, s) => {
    for (const d of [-1, 1]) {
      g.fillStyle = "#ff9f43"; path(g, [[x, y - s * 0.18], [x + d * s * 0.42, y - s * 0.3], [x + d * s * 0.42, y + s * 0.22], [x, y + s * 0.34]]); g.fill();
      stroke(g, "#fff", s * 0.04);
      for (const k of [-0.08, 0.06]) { path(g, [[x + d * s * 0.08, y + s * k], [x + d * s * 0.33, y + s * (k - 0.07)]]); g.stroke(); }
    }
  }],
];
const sunBall = () => group(shape((b) => b.ball(0, 0, 0, 0.21, "#ffc53d", { glow: 0.35 })));

export function s3(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, G, -0.5, 1.75, 3.25, 1.1] : [-3.1, G, -0.5, 3.1, 2.4, 1.1], { yaw: 0, pitch: 0.24, lift: 0 }, true);
  const st = ctx.mem("s3", () => ({ n: [0, 0, 0, 0] }));
  const gap = tall ? 0.87 : 1.35, jy = tall ? 1.0 : 0.45;
  ctx.add(stool(tall ? 1.75 : 2.85, jy), 0, 0, -0.1);
  const glass = new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.32, depthWrite: false });
  const jars = JARS.map(([key, color, art], i) => {
    const x = (i - 1.5) * gap;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.05, 24, 1, true), glass);
    tube.position.y = 0.6;
    const g = group(shape((b) => {
      b.cyl(0, 0.06, 0, 0.34, 0.34, 0.1, color, { seg: 24 });
      b.torus(0, 1.13, 0, 0.3, 0.04, color, { rx: Math.PI / 2, seg: 28 });
    }), tube);
    const sign = card(0.68, 0.68, (c, W, H) => { box(c, 0, 0, W, H, W * 0.2, "#fff"); art(c, W / 2, H / 2, W * 0.86); });
    sign.position.set(0, -0.42, 0.45);
    g.add(sign);
    ctx.add(g, x, jy, 0);
    ctx.touch.add({ key: "hu-" + key, obj: g, r: 0.4, off: [0, 0.3, 0.2], box: [0.8, 1.6], label: "Hũ " + ["chơi máy", "chạy nhảy", "đi ngủ", "đọc sách"][i],
      target: true, bob: false, tap: () => { ctx.squash(g, 0.12); ctx.say("hu-" + key); } });
    return g;
  });
  const put = (i, k) => {
    const b = sunBall();
    ctx.add(b, (i - 1.5) * gap, jy + 0.33 + k * 0.42, 0);
    return b;
  };
  st.n.forEach((c, i) => { for (let k = 0; k < c; k++) put(i, k); });
  const total = () => st.n.reduce((a, b) => a + b, 0);
  const home = tall ? [0, -0.4, 1.0] : [0, -0.35, 1.0];
  let ball = null, busy = false;
  const next = () => {
    if (total() >= 8) return;
    ball = ctx.add(sunBall(), ...home);
    /* đăng ký vùng chạm xong mới cho nảy ra, để cỡ gốc của viên bi không bị ghi lúc còn bé xíu */
    ctx.touch.add({ key: "bi", obj: ball, r: 0.34, label: "Viên bi thời gian", async drop(to) {
      const i = JARS.findIndex(([k]) => "hu-" + k === to);
      if (busy || i < 0) return false;
      busy = true;
      if (st.n[i] >= 2) {
        await ctx.fly(ball, [(i - 1.5) * gap, jy + 1.35, 0], 300, 0.3);
        ctx.squash(jars[i], 0.2);
        ctx.say("dayhu");
        if (i === 0) ctx.bit.mood("squint", 1600);
        busy = false;
        return false;
      }
      const k = st.n[i]++;
      ctx.touch.off("bi");
      await ctx.fly(ball, [(i - 1.5) * gap, jy + 1.35, 0], 320, 0.3);
      await ctx.fly(ball, [(i - 1.5) * gap, jy + 0.33 + k * 0.42, 0], 260, 0);
      ball.scale.setScalar(1);
      ctx.sfx.clack(true);
      ctx.say("hu-" + JARS[i][0]);
      busy = false;
      if (total() < 8) { next(); return true; }
      await ctx.voiceDone();
      ctx.say("daydu");
      ctx.bit.cheer();
      await ctx.voiceDone();
      ctx.done();
      return true;
    } });
    ball.scale.setScalar(1.25);
    ctx.touch.get("bi").base.copy(ball.scale);
  };
  if (total() >= 8) ctx.done();
  else next();
  ctx.say("s3");
  ctx.touch.hint(() => {
    const i = st.n.findIndex((c) => c < 2);
    return !busy && i >= 0 && ["bi", "hu-" + JARS[i][0]];
  });
}

const bellCard = (g, W, H) => {
  box(g, 0, 0, W, H, W * 0.2, "#fff6dc");
  g.fillStyle = "#ffb300"; g.beginPath(); g.arc(W / 2, H * 0.5, W * 0.26, Math.PI, 0); g.lineTo(W * 0.82, H * 0.7); g.lineTo(W * 0.18, H * 0.7); g.fill();
  oval(g, W / 2, H * 0.79, W * 0.08, W * 0.08, "#e59c00");
};

export function s4(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, G, -0.6, 1.75, 3.3, 1.2] : [-3.1, G, -0.6, 3.1, 2.4, 1.2], { yaw: 0, pitch: 0.28, lift: 0 }, true, { trong: true });
  const st = ctx.mem("s4", () => ({ n: 0, taps: 0 }));
  const sy = tall ? 0.65 : 0;
  ctx.add(stool(0.95, sy), 0, 0, -0.2);
  const btnAt = tall ? [0, -0.18, 0.9] : [1.9, 0.4, 0.6];
  const btn = ctx.add(roundButton((g, W, H) => powerIcon(g, W, H), "#27b35a", 0.48), ...btnAt);
  const bel = ctx.add(bell(), tall ? 1.15 : -1.9, tall ? 2.35 : 1.2, 0.1);
  bel.scale.setScalar(tall ? 0.8 : 0.95);
  let dev = null, model = null, busy = false, clock = 0;
  const draw = () => {
    const n = Math.min(st.n, 2);
    if (n === 0) return gameScreen;
    if (n === 1) return (g, W, H) => film(g, W, H, clock);
    return (g, W, H) => {
      gameScreen(g, W, H);
      for (let i = 0; i < 4; i++) star(g, W * (0.2 + i * 0.2), H * (0.3 + 0.16 * Math.sin(clock * 3 + i)), H * 0.09, "#fff6a8");
    };
  };
  const build = () => {
    dev?.removeFromParent();
    const n = Math.min(st.n, 2);
    model = [() => tablet(CASE.yellow), () => monitor(CASE.blue), () => laptop(CASE.purple)][n]();
    model.scale.setScalar([1.15, 1.1, 1.1][n]);
    dev = ctx.add(group(model), 0, sy, -0.15);
    ctx.touch.off("may");
    ctx.touch.add({ key: "may", obj: dev, r: 0.75, off: [0, 0.75, 0], label: "Màn hình đang chơi", bob: false, tap: play });
  };
  const due = () => st.taps >= 2;
  const show = () => model.userData.show(st.n >= 3 ? null : draw());
  ctx.tick((dt) => {
    clock += dt;
    if (st.n >= 3) return;
    if (st.n > 0 && Math.floor(clock * 8) !== Math.floor((clock - dt) * 8)) show();
    bel.rotation.z = due() ? Math.sin(clock * 16) * 0.22 : 0;
  });
  async function play() {
    if (busy || st.n >= 3) return;
    if (due()) return ctx.say("dengio");
    st.taps++;
    ctx.squash(dev, 0.12);
    ctx.sfx.fizz();
    ctx.burst();
    if (due()) { ctx.sfx.win(); ctx.say("dengio"); ctx.bit.mood("wow", 1200); }
  }
  async function off() {
    ctx.squash(btn, 0.25);
    if (busy || st.n >= 3) return;
    if (!due()) return ctx.say(st.n ? "s4b" : "s4");
    busy = true;
    ctx.sfx.off();
    model.userData.show(null);
    st.n++;
    st.taps = 0;
    bel.rotation.z = 0;
    if (st.n >= 3) {
      ctx.say("bitngu");
      night();
      await ctx.voiceDone();
      return ctx.done();
    }
    ctx.say("tatmay");
    ctx.bit.cheer();
    await ctx.voiceDone();
    await ctx.sleep(600);
    if (!ctx.alive()) return;
    build();
    show();
    await pop(ctx, dev);
    ctx.say("s4b");
    busy = false;
  }
  function night() {
    ctx.dim(0.45);
    ctx.bit.mood("sleepy", 600000);
    const m = ctx.add(moon(), tall ? -1.15 : 1.9, tall ? 2.5 : 1.75, 0.2);
    m.scale.setScalar(0.9);
  }
  ctx.touch.add({ key: "nguon", obj: btn, r: 0.52, label: "Nút nguồn", bob: false, tap: off });
  build();
  show();
  if (st.n >= 3) { night(); ctx.done(); }
  ctx.say(due() ? "dengio" : st.n ? "s4b" : "s4");
  ctx.touch.hint(() => !busy && st.n < 3 && [due() ? "nguon" : "may"]);
}
