/* Cảnh 4: điệu nhảy lặp hai động tác. Cảnh 5: vòng hoa tự tạo: vài bông trong vòng, lặp mấy lần thì ra vòng hoa. */
import { shape, group } from "../core/world.js";
import { stand } from "./vuon.js";
import { flower } from "../core/models-more.js";
import { key3d, INK } from "../core/nut3d.js";
import { ring, dial, count, LEAN } from "../core/vong.js";
import { makeRobot } from "../core/robot.js";
import { view, G } from "./canh-tuoi.js";

const line = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; };
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const head = (g, x, y, s) => { dot(g, x, y, s * 0.18, "#ff8a4c"); for (const k of [-1, 1]) dot(g, x + k * s * 0.06, y - s * 0.02, s * 0.03, INK); };
const MOVES = {
  xoay: { c: "#4cb2fa", ten: "Xoay", art(g, W, H) {
    const s = Math.min(W, H), x = W / 2, y = H / 2;
    head(g, x, y, s); line(g, "#2f8fe0", s * 0.07);
    g.beginPath(); g.arc(x, y, s * 0.3, -0.2, Math.PI * 1.5); g.stroke();
    g.beginPath(); g.moveTo(x - s * 0.1, y - s * 0.38); g.lineTo(x + s * 0.02, y - s * 0.3); g.lineTo(x - s * 0.1, y - s * 0.2); g.stroke();
  } },
  nhay: { c: "#3ec46d", ten: "Nhảy lên", art(g, W, H) {
    const s = Math.min(W, H), x = W / 2, y = H / 2;
    head(g, x, y - s * 0.12, s); line(g, "#20a355", s * 0.07);
    g.beginPath(); g.moveTo(x, y + s * 0.34); g.lineTo(x, y + s * 0.12); g.moveTo(x - s * 0.1, y + s * 0.2); g.lineTo(x, y + s * 0.11); g.lineTo(x + s * 0.1, y + s * 0.2); g.stroke();
  } },
  lac: { c: "#ff9f43", ten: "Lắc lư", art(g, W, H) {
    const s = Math.min(W, H), x = W / 2, y = H / 2;
    head(g, x, y, s); line(g, "#e8791a", s * 0.06);
    for (const k of [-1, 1]) for (const r of [0.27, 0.37]) { g.beginPath(); g.arc(x, y, s * r, k > 0 ? -0.6 : Math.PI - 0.6, k > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); }
  } },
};
const HOA = {
  do: { c: "#ff5d73", ten: "Hoa đỏ" },
  vang: { c: "#ffc53d", ten: "Hoa vàng" },
  tim: { c: "#a98bff", ten: "Hoa tím" },
};
const flowerArt = (c) => (g, W, H) => {
  const s = Math.min(W, H), x = W / 2, y = H / 2;
  for (let i = 0; i < 6; i++) dot(g, x + Math.cos((i * Math.PI) / 3) * s * 0.2, y + Math.sin((i * Math.PI) / 3) * s * 0.2, s * 0.14, c);
  dot(g, x, y, s * 0.11, "#fff6c0");
};

/* khung chung: hàng lựa chọn, vòng ôm các ô, hàng nút số */
function board(ctx, name, { kinds, art, color, label, max, full }) {
  const tall = ctx.portrait;
  view(ctx, tall, tall ? [-1.92, G, -0.5, 1.92, 4.25, 0.5] : [-3.5, G + 0.1, -0.5, 3.0, 2.85, 0.5]);
  const cx = tall ? 0 : 1.15;
  const Y = tall ? { ring: 1.65, pick: 0.55, dial: -0.33 } : { ring: 1.95, pick: 0.75, dial: -0.2 };
  const list = ctx.mem(name, () => []);
  const r = ctx.add(ring(0.68, max === 2 ? 1.75 : 2.15), cx, Y.ring, -0.1);
  const step = max === 2 ? 0.86 : 0.8, slot = (i) => [cx + (i - (max - 1) / 2) * step, Y.ring, 0.05];
  for (let i = 0; i < max; i++) ctx.add(group(shape((b) => b.box(0, 0, 0, 0.72, 0.72, 0.04, "#cbbcf5", { r: 0.018 }))), ...slot(i)).position.z = -0.08;
  const cards = [];
  let locked = () => false, turning = false;
  const paint = () => {
    cards.splice(0).forEach((c, i) => { ctx.touch.off("o" + i); c.removeFromParent(); });
    list.forEach((k, i) => {
      const c = ctx.add(key3d(0.74, 0.74, color(k), art(k), LEAN), ...slot(i));
      cards.push(c);
      ctx.touch.add({ key: "o" + i, obj: c, r: 0.38, box: [0.74, 0.74], label: "Bỏ ô " + (i + 1), bob: false, tap() {
        if (locked()) return;
        list.splice(i, 1);
        ctx.sfx.tick();
        paint();
      } });
    });
  };
  kinds.forEach((k, i) => {
    const b = ctx.add(key3d(0.9, 0.82, color(k), art(k), LEAN), cx + (i - 1) * 1.05, Y.pick, 0.2);
    ctx.touch.add({ key: k, obj: b, r: 0.45, box: [0.9, 0.8], label: label(k), bob: false, tap() {
      ctx.squash(b, 0.18);
      if (locked()) return;
      if (list.length >= max) return full();
      list.push(k);
      ctx.sfx.clack(true);
      paint();
      if (MOVES[k]) ctx.say(k);
    } });
  });
  paint();
  ctx.tick((dt) => { if (turning) r.userData.spin.rotation.z -= dt * 4.5; });
  return { tall, cx, Y, list, cards, turn: (on) => (turning = on), lock: (f) => (locked = f) };
}

export function s4(ctx) {
  const b = board(ctx, "s4", { kinds: ["xoay", "nhay", "lac"], art: (k) => MOVES[k].art, color: (k) => MOVES[k].c,
    label: (k) => "Động tác " + MOVES[k].ten.toLowerCase(), max: 2, full: () => ctx.say("s4") });
  const st = ctx.mem("s4st", () => ({ done: false }));
  const at = b.tall ? [0, 2.65, 0] : [-2.2, 0.55, 0];
  ctx.add(stand(1.9, at[1], G), at[0], 0, -0.1);
  const robot = makeRobot(ctx, at, b.tall ? 1.05 : 1.25);
  const d = dial(ctx, { name: "v4", start: 2, x: b.cx, y: b.Y.dial, z: 0.4, async onPlay(n) {
    if (b.list.length < 2) return ctx.say("haidt");
    b.turn(true);
    for (let k = 0; k < n; k++) {
      ctx.say(count(k));
      d.show(k + 1);
      for (const m of b.list) {
        ctx.sfx.swoosh();
        await (m === "xoay" ? robot.spin(700) : m === "nhay" ? robot.jump(600) : robot.shake(700));
        robot.g.rotation.set(0, 0, 0);
        await ctx.sleep(150);
        if (!ctx.alive()) return;
      }
    }
    b.turn(false);
    st.done = true;
    robot.cheer();
    ctx.say("dep");
    await ctx.voiceDone();
    ctx.done();
  } });
  b.lock(() => d.busy);
  if (st.done) ctx.done();
  ctx.say("s4");
  ctx.touch.hint(() => !d.busy && !st.done && [b.list.length === 0 ? "nhay" : b.list.length === 1 ? "xoay" : "chay"]);
}

export function s5(ctx) {
  const b = board(ctx, "s5", { kinds: ["do", "vang", "tim"], art: (k) => flowerArt(HOA[k].c), color: (k) => HOA[k].c,
    label: (k) => HOA[k].ten, max: 3, full: () => ctx.say("s5") });
  const st = ctx.mem("s5st", () => ({ made: null }));
  const C = b.tall ? [0, 3.1, -0.1] : [-2.25, 1.0, -0.1], R = b.tall ? 0.66 : 0.95;
  ctx.add(shape((s) => s.torus(0, 0, 0, R, 0.07, "#4fbf72", { seg: 48 })), ...C);
  let wreath = [];
  const bloom = (k, i, total) => {
    const a = Math.PI / 2 - (i / total) * Math.PI * 2, f = flower(HOA[k].c);
    const s = Math.min(1, (Math.PI * 2 * R) / total / 0.62);
    f.scale.setScalar(s);
    wreath.push(ctx.add(f, C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R, C[2] + 0.1 + i * 0.002));
    return s;
  };
  const d = dial(ctx, { name: "v5", start: 3, x: b.cx, y: b.Y.dial, z: 0.4, async onPlay(n) {
    if (!b.list.length) return ctx.say("chonhoa");
    wreath.splice(0).forEach((f) => f.removeFromParent());
    const unit = [...b.list], total = unit.length * n;
    st.made = { unit, n };
    b.turn(true);
    for (let k = 0; k < n; k++) {
      ctx.say(count(k));
      d.show(k + 1);
      for (let j = 0; j < unit.length; j++) {
        const s = bloom(unit[j], k * unit.length + j, total), f = wreath.at(-1);
        ctx.sfx.clack(true);
        await ctx.tween(260, (t) => f.scale.setScalar(s * t), ctx.ease.back);
        if (!ctx.alive()) return;
      }
      await ctx.voiceDone();
      if (!ctx.alive()) return;
    }
    b.turn(false);
    ctx.say("vonghoa");
    ctx.bit.mood("wow", 1500);
    await ctx.voiceDone();
    ctx.done();
  } });
  b.lock(() => d.busy);
  if (st.made) {
    const { unit, n } = st.made, total = unit.length * n;
    for (let i = 0; i < total; i++) bloom(unit[i % unit.length], i, total);
    ctx.done();
  }
  ctx.say("s5");
  ctx.touch.hint(() => !d.busy && !st.made && [b.list.length < 2 ? ["do", "vang"][b.list.length] : "chay"]);
}
