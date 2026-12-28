/* Cảnh 1: gạt trời mưa/nắng, Bit tự lấy ô hoặc mũ. Cảnh 3: trời tối thì đèn tự sáng, sáng thì đèn tự nghỉ. */
import { $ } from "../../luot/core/ui.js";
import { THREE, shape, group, panel, isDark } from "../core/world.js";
import { key3d } from "../core/nut3d.js";
import { LEAN } from "../core/vong.js";
import { umbrella, sunHat, cloud, sunny } from "../core/do-neu.js";
import { sceneBit } from "../core/bit-canh.js";
import { teddy, table } from "../core/models-things.js";
import { deskLamp } from "../core/models-more.js";
import { noi, the, front, G } from "./noi.js";
import { rainArt, sunArt, moonArt, lampArt } from "./hinh.js";

/* cần gạt hai đầu: vòng sáng chạy về đầu đang chọn */
function gat(ctx, x, y, z, rain, tap) {
  const face = (g, W, H) => {
    g.save(); sunArt(g, W / 2, H); g.translate(W / 2, 0); rainArt(g, W / 2, H); g.restore();
  };
  const base = key3d(1.9, 0.88, "#ff9f43", face, LEAN);
  const ring = shape((b) => b.torus(0, 0, 0, 0.37, 0.055, "#20a355", { seg: 36, glow: 0.6 }));
  ring.position.set(rain ? 0.45 : -0.45, 0, 0.12);
  base.add(ring);
  ctx.add(base, x, y, z);
  ctx.touch.add({ key: "troi", obj: base, r: 0.9, box: [1.9, 0.86], label: "Cần gạt đổi trời", bob: false, tap });
  return (on) => ctx.tween(240, (k) => (ring.position.x = (on ? -0.45 + 0.9 * k : 0.45 - 0.9 * k)));
}

export function s1(ctx) {
  const tall = ctx.portrait;
  front(ctx, tall ? [-1.9, G, -0.6, 1.9, 4.5, 0.9] : [-3.1, G + 0.1, -0.5, 3.1, 2.85, 0.9]);
  const st = ctx.mem("s1", () => ({ rain: false, n: 0 }));
  ctx.bit.visible = false;
  const S = 0.72, floor = tall ? 0.42 : -0.15;
  ctx.add(shape((b) => b.cyl(0, 0, 0, 0.8, 0.95, floor - G, "#f2c48c", { seg: 32 })), 0, (floor + G) / 2, 0);
  const me = sceneBit(ctx, S);
  me.root.position.set(0, floor, 0);
  /* trời: mặt trời hoặc mây mưa */
  const skyAt = tall ? [-1.05, 3.7, -0.3] : [-2.3, 2.15, -0.3];
  const sun = ctx.add(sunny(), ...skyAt), mây = ctx.add(cloud(), ...skyAt);
  sun.scale.setScalar(0.85);
  mây.scale.setScalar(0.95);
  /* giá treo: mũ bên trái, ống ô bên phải */
  const hx = tall ? -1.45 : -2.0, ux = tall ? 1.5 : 2.0;
  ctx.add(shape((b) => {
    b.cyl(hx, G + 0.45, 0, 0.05, 0.07, 0.9, "#c88a52", { seg: 10 });
    b.cyl(hx, G + 0.04, 0, 0.3, 0.34, 0.08, "#c88a52", { seg: 20 });
    b.cyl(ux, G + 0.3, 0, 0.24, 0.2, 0.55, "#4cb2fa", { seg: 20 });
  }));
  const hat = ctx.add(sunHat()), um = ctx.add(umbrella());
  const HAT = { peg: [hx, G + 0.92, 0, 0.5], on: [0, floor + 2.32 * S, 0.12, 0.92 * S] };
  const UM = { peg: [ux, G + 0.2, 0, 0.5, 0, 0], on: [0.96 * S, floor + 1.0 * S, 0.5, S, 0.36, 1] };
  const putHat = (k) => {
    const a = HAT.peg, b = HAT.on;
    hat.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(Math.PI * k) * 0.4, a[2] + (b[2] - a[2]) * k);
    hat.scale.setScalar(a[3] + (b[3] - a[3]) * k);
  };
  const putUm = (k) => {
    const a = UM.peg, b = UM.on;
    um.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(Math.PI * k) * 0.3, a[2] + (b[2] - a[2]) * k);
    um.scale.setScalar(a[3] + (b[3] - a[3]) * k);
    um.rotation.z = b[4] * k;
    um.userData.open(a[5] + (b[5] - a[5]) * k);
  };
  /* mưa: giọt nước rơi, chạm ô thì dừng */
  const rainG = new THREE.Group();
  const drop = new THREE.BoxGeometry(0.03, 0.17, 0.03), blue = new THREE.MeshBasicMaterial({ color: isDark() ? "#9fd4ff" : "#2f8fe0" });
  const W = tall ? 1.85 : 3.0, TOP = tall ? 3.65 : 2.4;
  for (let i = 0; i < 46; i++) {
    const d = new THREE.Mesh(drop, blue);
    d.userData = { x: ((i * 0.618) % 1) * 2 * W - W, p: (i * 0.377) % 1 };
    rainG.add(d);
  }
  ctx.add(rainG);
  ctx.tick((dt, t) => {
    sun.userData.rays.rotation.z = t * 0.5;
    mây.position.x = skyAt[0] + Math.sin(t * 0.9) * 0.08;
    if (!rainG.visible) return;
    for (const d of rainG.children) {
      const u = d.userData, k = (t * 0.75 + u.p) % 1, low = Math.abs(u.x) < 1.2 * S + 0.1 ? floor + 3.9 * S : G;
      d.position.set(u.x, TOP - k * (TOP - G), 0.3);
      d.visible = d.position.y > low;
    }
  });
  const link = noi(ctx, [skyAt[0] + 0.55, skyAt[1] - 0.55, 0], [-0.55 * S, floor + 3.0 * S, 0.5], 5, 0.1, true);
  link.set(false);
  const weather = (rain) => {
    sun.visible = !rain;
    mây.visible = rain;
    rainG.visible = rain;
    ctx.dim(rain ? 0.16 : 0);
  };
  const wear = (rain) => { putHat(rain ? 0 : 1); putUm(rain ? 1 : 0); };
  let busy = false;
  const move = gat(ctx, tall ? 0 : 2.45, tall ? -0.32 : 1.75, tall ? 1.0 : 0, st.rain, async () => {
    if (busy) return;
    busy = true;
    st.rain = !st.rain;
    st.n++;
    ctx.sfx.clack(true);
    move(st.rain);
    weather(st.rain);
    ctx.say(st.rain ? "mua" : "nang");
    me.pose = (m, t) => (m.body.rotation.z = Math.sin(t * 10) * 0.03);
    await link.run();
    if (!ctx.alive()) return;
    ctx.sfx.swoosh();
    await ctx.tween(650, (k) => { putHat(st.rain ? 1 - k : k); putUm(st.rain ? k : 1 - k); });
    if (!ctx.alive()) return;
    me.pose = null;
    me.happy = true;
    ctx.later(1100, () => (me.happy = false));
    link.set(false);
    busy = false;
    if (st.n < 3) return;
    await ctx.voiceDone();
    ctx.done();
  });
  weather(st.rain);
  wear(st.rain);
  if (st.n >= 3) ctx.done();
  ctx.say("s1");
  ctx.touch.hint(() => !busy && st.n < 3 && ["troi"]);
}

const skyArt = (night) => (g, W, H) => {
  g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(0, 0, W, H, W * 0.08); g.fill();
  const p = W * 0.06;
  g.fillStyle = night ? "#1b2157" : "#8fd6ff"; g.beginPath(); g.roundRect(p, p, W - p * 2, H - p * 2, W * 0.04); g.fill();
  const dot = (x, y, r, c) => { g.beginPath(); g.arc(W * x, H * y, W * r, 0, 7); g.fillStyle = c; g.fill(); };
  if (night) {
    dot(0.66, 0.36, 0.16, "#ffe27a"); dot(0.73, 0.31, 0.14, "#1b2157");
    for (const [x, y] of [[0.2, 0.24], [0.38, 0.5], [0.24, 0.7], [0.82, 0.68], [0.5, 0.2], [0.58, 0.72]]) dot(x, y, 0.018, "#ffffff");
  } else {
    dot(0.68, 0.34, 0.14, "#ffc400");
    for (const [x, y, r] of [[0.22, 0.56, 0.09], [0.33, 0.5, 0.12], [0.45, 0.57, 0.08]]) dot(x, y, r, "#ffffff");
  }
  g.fillStyle = "#ffffff"; g.fillRect(W * 0.485, p, W * 0.03, H - p * 2);
};

export function s3(ctx) {
  const tall = ctx.portrait;
  front(ctx, tall ? [-1.85, G, -0.7, 1.85, 3.75, 1.0] : [-3.0, G + 0.1, -0.6, 3.0, 2.75, 1.0], { trong: true });
  const st = ctx.mem("s3", () => ({ night: false, n: 0 }));
  const wx = tall ? 0 : -1.55, wy = tall ? 2.8 : 1.45;
  const win = ctx.add(group(), wx, wy, -0.45);
  const view = panel(1.9, 1.55, skyArt(st.night), { px: 170 });
  win.add(view);
  const tx = tall ? 0.15 : 0.95;
  ctx.add(table(2.3, 0.9), tx, 0.02, 0);
  const bear = ctx.add(teddy(), tx - 0.65, 0.02, 0);
  bear.scale.setScalar(0.55);
  const lamp = ctx.add(deskLamp(), tx + 0.55, 0.02, 0.05);
  lamp.scale.setScalar(1.15);
  /* mắt cảm biến của đèn */
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 10), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
  lamp.add(eye);
  eye.position.set(0, 0.14, 0.33);
  const rx = tall ? -0.7 : 2.45, ry = tall ? -0.4 : 1.95, step = 1.3;
  const cardA = the(ctx, st.night ? moonArt : sunArt, rx, ry, tall ? 0.9 : 0.2, 0.68);
  const cardB = the(ctx, lampArt(st.night), rx + (tall ? step : 0), ry - (tall ? 0 : 1.15), tall ? 0.9 : 0.2, 0.68, "#ff9f43");
  const cardLink = tall ? noi(ctx, [rx + 0.34, ry, 1.0], [rx + step - 0.34, ry, 1.0], 3, 0) : noi(ctx, [rx, ry - 0.34, 0.3], [rx, ry - 0.81, 0.3], 3, 0);
  const link = noi(ctx, [wx + (tall ? 0.6 : 0.95), wy - (tall ? 0.8 : 0.3), 0], [tx + 0.45, tall ? 1.7 : 1.6, 0.2], 5, 0.2, true);
  const dark = () => {
    if (!st.night) return ctx.dim(0);
    const e = $("#dim").getBoundingClientRect();
    const [x, y] = ctx.world.stage.project(tx + 0.55, 0.9, 0.1), r = ctx.world.stage.unit(tx + 0.55, 0.9, 0.1) * 1.6;
    ctx.dim(0.62, [x - e.left, y - e.top, r]);
  };
  const light = (on) => { lamp.userData.light(on); eye.material.color.set(on ? "#2ee68a" : "#ffffff"); };
  light(st.night);
  link.set(false);
  /* đợi máy ảnh đặt xong mới khoét vùng sáng quanh đèn */
  if (st.night) ctx.later(60, dark);
  let busy = false;
  ctx.touch.add({ key: "cuaso", obj: win, r: 0.9, box: [1.9, 1.5], label: "Cửa sổ, đổi ngày và đêm", bob: false, async tap() {
    ctx.squash(win, 0.08);
    if (busy) return;
    busy = true;
    st.night = !st.night;
    st.n++;
    ctx.sfx.clack(true);
    view.redraw(skyArt(st.night));
    cardA.userData.paint(st.night ? moonArt : sunArt);
    dark();
    ctx.say(st.night ? "toi" : "sang");
    ctx.bit.mood(st.night ? "sleepy" : "happy", 1600);
    await link.run();
    await cardLink.run();
    if (!ctx.alive()) return;
    light(st.night);
    cardB.userData.paint(lampArt(st.night));
    ctx.sfx.power();
    ctx.squash(lamp, 0.15);
    await ctx.sleep(600);
    link.set(false);
    cardLink.set(false);
    busy = false;
    if (st.n < 3) return;
    await ctx.voiceDone();
    ctx.done();
  } });
  if (st.n >= 3) ctx.done();
  ctx.say("s3");
  ctx.touch.hint(() => !busy && st.n < 3 && ["cuaso"]);
}
