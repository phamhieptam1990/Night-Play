/* Cảnh 1: gửi hình cho bạn, bạn vui hay buồn. Cảnh 2: lỡ tay làm bạn buồn thì xin lỗi rồi sửa giúp. */
import { shape, group } from "../core/world.js";
import { key3d } from "../core/nut3d.js";
import { teddy, block, photo } from "../core/models-things.js";
import { plant } from "../core/models-more.js";
import { robotModel } from "../core/robot.js";
import { heart, star, drawing } from "../core/draw2d.js";
import { cat, card, stool, pop } from "../core/an-toan.js";
import { oval } from "../core/hinh-an-toan.js";

const G = -0.75;
const FRIENDS = [() => cat(), () => teddy(), () => robotModel()];
/* bạn: vui thì có tim và nhảy; buồn thì gục xuống, chảy giọt nước mắt */
function friend(ctx, n, x, y, z, s) {
  const body = FRIENDS[n]();
  body.scale.setScalar(s * [1.15, 0.9, 1.0][n]);
  const tim = card(0.55, 0.55, (g, W) => heart(g, W / 2, W * 0.5, W * 0.4));
  tim.position.set(0.55 * s, 1.55 * s, 0.3);
  const tear = shape((b) => b.ball(0, 0, 0, 0.075, "#4cb2fa", { ky: 1.5, glow: 0.3 }));
  tear.position.set(0.17 * s, 0.82 * s, 0.55 * s);
  const g = group(body, tim, tear);
  ctx.add(g, x, y, z);
  const mood = (m) => {
    tim.visible = m === "vui";
    tear.visible = m === "buon";
    body.rotation.z = m === "buon" ? 0.22 : 0;
    body.position.y = m === "buon" ? -0.04 : 0;
  };
  ctx.tick((dt, t) => {
    if (tear.visible) tear.position.y = 0.82 * s - ((t * 0.5) % 0.25);
    else if (tim.visible && !ctx.world.reduce) body.position.y = Math.abs(Math.sin(t * 6)) * 0.08;
  });
  mood("");
  return { g, mood };
}
const rainCloud = (g, x, y, s) => {
  for (const [dx, dy, r] of [[-0.2, 0, 0.17], [0.02, -0.12, 0.22], [0.23, 0.01, 0.15], [0.02, 0.05, 0.18]]) oval(g, x + dx * s, y + dy * s, r * s, r * s, "#7c86b8");
  for (const dx of [-0.18, 0.02, 0.22]) oval(g, x + dx * s, y + s * 0.33, s * 0.04, s * 0.085, "#4cb2fa");
};
const sunPic = (g, x, y, s) => { star(g, x, y, s * 0.46, "#ff9f2e"); oval(g, x, y, s * 0.26, s * 0.26, "#ffdd4a"); };
const flowerPic = (g, x, y, s) => {
  for (let i = 0; i < 6; i++) oval(g, x + Math.cos((i * Math.PI) / 3) * s * 0.26, y + Math.sin((i * Math.PI) / 3) * s * 0.26, s * 0.18, s * 0.18, "#ff8fd0");
  oval(g, x, y, s * 0.18, s * 0.18, "#ffd23f");
};
const PICS = [["tim", "Trái tim", (g, x, y, s) => heart(g, x, y + s * 0.04, s * 0.36)], ["hoa", "Bông hoa", flowerPic], ["mua", "Đám mây mưa", rainCloud], ["nang", "Mặt trời", sunPic]];
const face = (fn) => (g, W, H) => fn(g, W / 2, H / 2, Math.min(W, H) * 0.86);

export function s1(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, G, -0.6, 1.75, 3.3, 1.2] : [-3.1, G, -0.6, 3.1, 2.4, 1.2], { yaw: 0, pitch: 0.26, lift: 0 }, true);
  const st = ctx.mem("s1", () => ({ n: 0 }));
  const fy = tall ? 1.15 : 0.55;
  ctx.add(stool(0.85, fy), 0, 0, -0.2);
  let f = friend(ctx, Math.min(st.n, 2), 0, fy, -0.15, tall ? 1.2 : 1.05), busy = false;
  const at = (i) => (tall ? [(i - 1.5) * 0.88, -0.1, 0.85] : [(i - 1.5) * 1.3, -0.25, 0.8]);
  const tiles = PICS.map(([key, name, fn], i) => {
    const t = ctx.add(key3d(0.82, 0.82, key === "mua" ? "#8fa5d4" : "#ff7a85", face(fn), 0.26), ...at(i));
    ctx.touch.add({ key: "h-" + key, obj: t, r: 0.42, box: [0.82, 0.82], label: "Gửi " + name.toLowerCase(), bob: false, tap: () => send(i, t) });
    return t;
  });
  async function send(i, t) {
    ctx.squash(t, 0.2);
    if (busy || st.n >= 3) return;
    busy = true;
    const [key, , fn] = PICS[i];
    const fl = ctx.add(card(0.55, 0.55, face(fn)), ...at(i));
    ctx.sfx.swoosh();
    await ctx.fly(fl, [-0.55, fy + 1.3, 0.3], 500, 0.6);
    if (!ctx.alive()) return;
    if (key === "mua") {
      f.mood("buon");
      ctx.say("buon");
      ctx.bit.mood("wow", 1400);
      await ctx.sleep(900);
      fl.removeFromParent();
      busy = false;
      return;
    }
    f.mood("vui");
    ctx.say("vui");
    ctx.bit.mood("happy", 1200);
    st.n++;
    await ctx.voiceDone();
    await ctx.sleep(500);
    if (!ctx.alive()) return;
    fl.removeFromParent();
    if (st.n >= 3) return ctx.done();
    f.g.removeFromParent();
    f = friend(ctx, st.n, 0, fy, -0.15, tall ? 1.2 : 1.05);
    await pop(ctx, f.g);
    ctx.say("banmoi");
    busy = false;
  }
  if (st.n >= 3) { f.mood("vui"); ctx.done(); }
  ctx.say(st.n ? "banmoi" : "s1");
  ctx.touch.hint(() => !busy && st.n < 3 && ["h-" + PICS[[0, 1, 3][st.n % 3]][0]]);
}

/* đồ bị đổ của từng bạn: build() trả { o, set(đã sửa) } */
function mess(ctx, n, x, y, z) {
  if (n === 0) {
    const blocks = [0, 1, 2].map(() => { const b = block(); b.scale.setScalar(0.42); return b; });
    const o = ctx.add(group(...blocks), x, y, z);
    const spot = (k) => blocks.forEach((b, i) => {
      const a = [[-0.35, 0, 0.15], [0.25, 0, 0.3], [0.05, 0, -0.1]][i], c = [0, i * 0.34, 0];
      b.position.set(a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k + Math.sin(Math.PI * k) * 0.25, a[2] + (c[2] - a[2]) * k);
      b.rotation.z = (1 - k) * (i - 1) * 0.7;
    });
    return { o, spot, r: 0.55, off: [0, 0.3, 0] };
  }
  if (n === 1) {
    const art = (rain) => (g, W, H) => { drawing(g, W, H, 1); if (rain) rainCloud(g, W / 2, H / 2, W * 1.0); };
    const p = photo(art(true));
    p.scale.setScalar(1.05);
    const o = ctx.add(group(p), x, y, z);
    const panelMesh = p.children.find((c) => c.redraw);
    return { o, spot: (k) => k >= 1 && panelMesh?.redraw(art(false)), r: 0.55, off: [0, 0.5, 0] };
  }
  const p = plant();
  p.scale.setScalar(0.95);
  const o = ctx.add(group(p), x, y, z);
  return { o, spot: (k) => { p.rotation.z = -1.45 * (1 - k); p.position.y = (1 - k) * 0.25; }, r: 0.55, off: [0, 0.45, 0] };
}
const sorry = () => card(0.9, 0.7, (g, W, H) => {
  g.fillStyle = "#fff6dc"; g.beginPath(); g.roundRect(0, 0, W, H, H * 0.14); g.fill();
  g.strokeStyle = "#ff8fb3"; g.lineWidth = W * 0.04; g.stroke();
  flowerPic(g, W * 0.32, H / 2, H * 0.76);
  heart(g, W * 0.72, H * 0.54, H * 0.22);
});

export function s2(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, G, -0.6, 1.75, 3.3, 1.2] : [-3.1, G, -0.6, 3.1, 2.4, 1.2], { yaw: 0, pitch: 0.28, lift: 0 }, true);
  const st = ctx.mem("s2", () => ({ n: 0, sorry: false }));
  const fx = tall ? 0.75 : 0.9, fy = tall ? 0.9 : 0.2, mx = tall ? -0.95 : -1.3;
  ctx.add(stool(0.68, fy), fx, 0, -0.2);
  ctx.add(stool(0.68, fy), mx, 0, -0.2);
  let f = null, m = null, busy = false, paper = null;
  const home = tall ? [0, -0.15, 0.9] : [-0.2, -0.1, 0.8];
  /* thiệp đã tặng dựng dưới sàn trước bàn bạn, không che mặt */
  const leaned = [fx, G + 0.4, 0.7];
  const build = () => {
    const n = Math.min(st.n, 2);
    f?.g.removeFromParent();
    m?.o.removeFromParent();
    ctx.touch.off("do");
    ctx.touch.off("ban");
    f = friend(ctx, n, fx, fy, -0.15, tall ? 1.0 : 0.95);
    f.mood(st.sorry ? "" : "buon");
    m = mess(ctx, n, mx, fy, -0.15);
    m.spot(0);
    ctx.touch.add({ key: "ban", obj: f.g, r: 0.55, off: [0, 0.65, 0], label: "Bạn", target: true, bob: false, tap: () => ctx.squash(f.g, 0.12) });
    ctx.touch.add({ key: "do", obj: m.o, r: m.r, off: m.off, label: "Đồ bị đổ", bob: false, tap: fix });
  };
  const addPaper = () => {
    paper = ctx.add(sorry(), ...home);
    ctx.touch.add({ key: "thiep", obj: paper, r: 0.48, label: "Thiệp xin lỗi", async drop(to) {
      if (busy || to !== "ban") return false;
      busy = true;
      st.sorry = true;
      ctx.touch.off("thiep");
      await ctx.fly(paper, leaned, 420, 0.5);
      f.mood("");
      ctx.sfx.clack(true);
      ctx.say("xinloi");
      busy = false;
      return true;
    } });
  };
  async function fix() {
    if (busy || st.n >= 3) return;
    if (!st.sorry) return ctx.say("xinloitruoc");
    busy = true;
    ctx.sfx.clack(true);
    await ctx.tween(600, (k) => m.spot(k));
    m.spot(1);
    f.mood("vui");
    ctx.say("dasua");
    ctx.bit.cheer();
    st.n++;
    st.sorry = false;
    await ctx.voiceDone();
    await ctx.sleep(500);
    if (!ctx.alive()) return;
    if (st.n >= 3) return ctx.done();
    paper.removeFromParent();
    build();
    pop(ctx, f.g);
    await pop(ctx, m.o);
    addPaper();
    ctx.say(["s2", "s2b", "s2c"][st.n]);
    busy = false;
  }
  build();
  if (st.n >= 3) { m.spot(1); f.mood("vui"); ctx.done(); }
  else if (st.sorry) paper = ctx.add(sorry(), ...leaned);
  else addPaper();
  ctx.say(st.sorry ? "xinloi" : ["s2", "s2b", "s2c", "dasua"][st.n]);
  ctx.touch.hint(() => !busy && st.n < 3 && (st.sorry ? ["do"] : ["thiep", "ban"]));
}
