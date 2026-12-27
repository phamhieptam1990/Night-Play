/* Cảnh 1: tưới năm chậu bằng năm lần bấm. Cảnh 2: chiếc vòng lặp, chọn số rồi chạy một lần. Cảnh 3: nhảy dây theo số vòng. */
import { group, shape } from "../core/world.js";
import { key3d, textArt } from "../core/nut3d.js";
import { ring, dial, count, LEAN } from "../core/vong.js";
import { makeRobot } from "../core/robot.js";
import { can, drops } from "../core/models-more.js";
import { pot, balloon, rope, stand } from "./vuon.js";

export const G = -0.73;
const HOA = ["#ff8fd0", "#ff7a85", "#a98bff", "#ffb13d", "#4cb2fa"];
/* ngoài sân, nhìn gần như thẳng: hàng trên là vườn, hàng dưới là bảng điều khiển */
export function view(ctx, tall, box) {
  ctx.frame(box, { yaw: 0, pitch: LEAN, lift: 0 }, true, { san: true, gon: true });
}
export const canArt = (g, W, H) => {
  const s = Math.min(W, H), x = W / 2, y = H / 2;
  g.save();
  g.translate(x, y);
  g.strokeStyle = g.fillStyle = "#1f8fc4"; g.lineCap = g.lineJoin = "round";
  /* quai trên, thân, vòi dài có hoa sen, giọt nước */
  g.lineWidth = s * 0.07; g.beginPath(); g.arc(-s * 0.14, -s * 0.06, s * 0.17, Math.PI, 0); g.stroke();
  g.beginPath(); g.roundRect(-s * 0.36, -s * 0.07, s * 0.44, s * 0.4, s * 0.07); g.fill();
  g.lineWidth = s * 0.09; g.beginPath(); g.moveTo(s * 0.04, s * 0.2); g.lineTo(s * 0.3, -s * 0.12); g.stroke();
  g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(s * 0.23, -s * 0.2); g.lineTo(s * 0.39, -s * 0.07); g.stroke();
  g.fillStyle = "#57c4f2";
  for (const [dx, dy] of [[0.4, 0.05], [0.35, 0.17], [0.43, 0.24]]) { g.beginPath(); g.arc(s * dx, s * dy, s * 0.04, 0, 7); g.fill(); }
  g.restore();
};

/* năm chậu trên bậc; water(i) cho robot tới tưới chậu i */
function garden(ctx, tall, wet, low) {
  const gap = tall ? 0.74 : 1.02, y = tall ? (low ? 1.5 : 1.95) : 1.25, s = tall ? 0.92 : 1.0;
  ctx.add(stand(gap * 5 + 0.1, y, G), 0, 0, -0.2);
  const pots = HOA.map((c, i) => {
    const p = ctx.add(pot(c), (i - 2) * gap, y, -0.1);
    p.scale.setScalar(s);
    if (i < wet) p.userData.water();
    return p;
  });
  const robot = makeRobot(ctx, [(Math.min(wet, 4) - 2) * gap, y, 0.3], tall ? 0.62 : 0.72);
  const tin = ctx.add(can(), 0, 0, 0);
  tin.visible = false;
  async function water(i) {
    await robot.hop([(i - 2) * gap - 0.1, y, 0.3], 330, 0.25);
    tin.position.set((i - 2) * gap - 0.3, y + 1.25, 0.1);
    tin.visible = true;
    const d = ctx.add(drops(), (i - 2) * gap + 0.12, y + 1.28, 0.12);
    ctx.sfx.fizz();
    await ctx.tween(380, (k) => { tin.rotation.z = -0.6 * Math.min(1, k * 2); d.position.y = y + 1.28 - 0.62 * k; });
    d.removeFromParent();
    tin.visible = false;
    pots[i].userData.water();
    ctx.squash(pots[i], 0.25);
  }
  return { water, robot };
}

export function s1(ctx) {
  const tall = ctx.portrait;
  view(ctx, tall, tall ? [-1.92, G, -0.6, 1.92, 2.85, 0.6] : [-3.0, G + 0.1, -0.5, 3.0, 2.6, 0.5]);
  const st = ctx.mem("s1", () => ({ n: 0 }));
  const g = garden(ctx, tall, st.n, true);
  /* bình tưới to đặt trên khúc gỗ: chạm chính cái bình */
  ctx.add(shape((b) => b.cyl(0, 0, 0, 0.75, 0.85, 0.36, "#c88a52", { seg: 28 })), 0, G + 0.18, 0.3);
  const big = can();
  big.scale.setScalar(2.1);
  const key = ctx.add(group(big), 0, G + 0.76, 0.35);
  let busy = false;
  ctx.touch.add({ key: "tuoi", obj: key, r: 0.75, box: [1.6, 1.2], label: "Bình tưới", bob: false, async tap() {
    ctx.squash(key, 0.15);
    if (busy || st.n >= 5) return;
    busy = true;
    const i = st.n++;
    ctx.say(count(i));
    await g.water(i);
    if (!ctx.alive()) return;
    busy = false;
    if (st.n < 5) return;
    await ctx.voiceDone();
    ctx.say("moi");
    ctx.bit.mood("rub", 2600);
    await ctx.voiceDone();
    ctx.done();
  } });
  if (st.n >= 5) ctx.done();
  ctx.say("s1");
  ctx.touch.hint(() => !busy && st.n < 5 && ["tuoi"]);
}

/* chiếc vòng ôm một lệnh */
function loop(ctx, x, y, art, label) {
  const r = ctx.add(ring(0.72), x, y, 0);
  const card = ctx.add(key3d(0.82, 0.82, "#39b6e8", art, LEAN), x, y, 0.1);
  ctx.touch.add({ key: "lenh", obj: card, r: 0.42, box: [0.82, 0.8], label, bob: false, chong: true, tap: () => ctx.squash(card, 0.15) });
  let turning = false;
  ctx.tick((dt) => { if (turning) r.userData.spin.rotation.z -= dt * 4.5; });
  return { turn: (on) => (turning = on) };
}

export function s2(ctx) {
  const tall = ctx.portrait;
  view(ctx, tall, tall ? [-1.92, G, -0.6, 1.92, 3.45, 0.6] : [-3.0, G + 0.1, -0.5, 3.0, 2.6, 0.5]);
  const st = ctx.mem("s2", () => ({ wet: 0 }));
  const g = garden(ctx, tall, st.wet);
  const lp = loop(ctx, tall ? 0 : -2.15, tall ? 1.05 : 0.22, canArt, "Lệnh tưới cây trong vòng lặp");
  const d = dial(ctx, { name: "v2", start: 2, x: tall ? 0 : 0.75, y: tall ? -0.2 : 0.15, z: 0.4, async onPlay(n) {
    if (st.wet >= 5) return;
    lp.turn(true);
    for (let k = 0; k < n && st.wet < 5; k++) {
      const i = st.wet++;
      ctx.say(count(k));
      d.show(k + 1);
      await g.water(i);
      await ctx.voiceDone();
      if (!ctx.alive()) return;
    }
    lp.turn(false);
    if (st.wet < 5) return ctx.say("conkhat");
    ctx.say("domoi");
    g.robot.cheer();
    await ctx.voiceDone();
    ctx.done();
  } });
  if (st.wet >= 5) ctx.done();
  ctx.say("s2");
  ctx.touch.hint(() => !d.busy && st.wet < 5 && [d.n < 5 - st.wet ? "cong" : "chay"]);
}

const jumpArt = (g, W, H) => {
  const s = Math.min(W, H), x = W / 2, y = H / 2;
  g.strokeStyle = "#ff4d6d"; g.lineWidth = s * 0.07; g.lineCap = "round";
  g.beginPath(); g.arc(x, y - s * 0.02, s * 0.34, 0.1, Math.PI - 0.1); g.stroke();
  g.fillStyle = "#ff8a4c"; g.beginPath(); g.arc(x, y - s * 0.1, s * 0.17, 0, 7); g.fill();
  g.strokeStyle = "#17305c"; g.lineWidth = s * 0.05;
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(x + k * s * 0.24, y - s * 0.2); g.lineTo(x + k * s * 0.36, y - s * 0.34); g.stroke(); }
};
const BONG = ["#ff5d73", "#ffc53d", "#3ec46d", "#4cb2fa", "#a98bff"];
export function s3(ctx) {
  const tall = ctx.portrait;
  view(ctx, tall, tall ? [-1.92, G, -0.6, 1.92, 3.6, 0.6] : [-3.0, G + 0.1, -0.5, 3.0, 2.75, 0.5]);
  const st = ctx.mem("s3", () => ({ round: 0, left: 3 }));
  const gap = tall ? 0.72 : 0.9, y = tall ? 3.1 : 2.15, floor = tall ? 1.65 : 1.1;
  ctx.add(stand(tall ? 2.6 : 3.2, floor, G), 0, 0, -0.2);
  const robot = makeRobot(ctx, [0, floor, 0], 0.8);
  const jr = ctx.add(rope(0.6), 0, floor + 0.5, 0);
  let bs = [];
  const hang = () => {
    bs.forEach((b) => b.removeFromParent());
    const many = st.round ? 5 : 3;
    bs = Array.from({ length: st.left }, (_, i) => ctx.add(balloon(BONG[i]), (i - (many - 1) / 2) * gap, y, -0.3));
  };
  hang();
  const lp = loop(ctx, tall ? 0 : -2.15, tall ? 0.95 : 0.22, jumpArt, "Lệnh nhảy dây trong vòng lặp");
  const d = dial(ctx, { name: "v3", start: 1, x: tall ? 0 : 0.75, y: tall ? -0.25 : 0.15, z: 0.4, async onPlay(n) {
    if (st.round >= 2) return;
    lp.turn(true);
    const had = st.left;
    for (let k = 0; k < n; k++) {
      ctx.say(count(k));
      d.show(k + 1);
      await Promise.all([
        ctx.tween(620, (t) => (jr.rotation.x = -t * Math.PI * 2), (x) => x),
        ctx.sleep(150).then(() => robot.jump(440)),
      ]);
      if (!ctx.alive()) return;
      if (bs.length) {
        const b = bs.pop();
        st.left--;
        ctx.sfx.fizz();
        ctx.fly(b, [b.position.x, b.position.y + 3, b.position.z], 900, 0).then(() => b.removeFromParent());
      } else ctx.sfx.meow();
      await ctx.voiceDone();
      if (!ctx.alive()) return;
    }
    lp.turn(false);
    if (st.left > 0) return ctx.say("thieu");
    st.round++;
    ctx.say(n > had ? "du" : "vua");
    ctx.bit.mood("happy", 1400);
    await ctx.voiceDone();
    if (st.round >= 2) return ctx.done();
    await ctx.sleep(400);
    st.left = 5;
    hang();
    ctx.say("s3b");
  } });
  if (st.round >= 2) ctx.done();
  ctx.say(st.round === 1 ? "s3b" : "s3");
  ctx.touch.hint(() => !d.busy && st.round < 2 && [d.n < st.left ? "cong" : "chay"]);
}
