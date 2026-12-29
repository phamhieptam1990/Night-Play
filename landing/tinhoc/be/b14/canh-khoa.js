/* Cảnh 3: chìa khóa như mật khẩu (cửa, rương, trò chơi): giao bố mẹ thì được giữ giúp, giao bạn lạ thì đồ bay ra rồi tua lại.
   Cảnh 5: làm ổ khóa bằng ba hình, mẹ giữ tờ hình, mở lại. Không nhập chữ số, mật khẩu hay tên thật. */
import { shape, group } from "../core/world.js";
import { key3d } from "../core/nut3d.js";
import { tablet, CASE } from "../core/models-pc.js";
import { ball, block } from "../core/models-things.js";
import { heart, star } from "../core/draw2d.js";
import { chest, keyModel, door, card, adult, stool, pop } from "../core/an-toan.js";
import { ava, gameScreen, keyArt, oval } from "../core/hinh-an-toan.js";

const G = -0.75;
/* bạn lạ: tấm tròn trên que, có đám mây */
const stranger = () => group(shape((b) => {
  b.cyl(0, 0.3, -0.05, 0.035, 0.035, 0.6, "#8fa5d4", { seg: 8 });
  b.cyl(0, 0.03, -0.05, 0.25, 0.28, 0.07, "#8fa5d4", { seg: 20 });
}), card(0.82, 0.82, (g, W) => ava(g, W / 2, W / 2, W * 0.98, "may")));

export function s3(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.95, G, -0.6, 1.95, 2.45, 1.0] : [-3.1, G, -0.6, 3.1, 2.55, 1.0], { yaw: 0, pitch: 0.22, lift: 0 }, true);
  const st = ctx.mem("s3", () => ({ n: 0 }));
  /* cửa, rương, máy đứng ngay trên sàn, cùng hàng với người */
  const lx = tall ? -1.4 : -2.05, ly = G;
  const PEOPLE = tall ? [[-0.38, G], [0.47, G], [1.33, G]] : [[0.2, G], [1.38, G], [2.55, G]];
  const kAt = tall ? [0, 1.55, 0.9] : [-0.85, 1.45, 0.4];
  let thing = null, busy = false;
  /* ba vòng: cửa, rương, máy chơi */
  const build = () => {
    thing?.removeFromParent();
    const n = Math.min(st.n, 2);
    if (n === 0) { thing = door(); thing.scale.setScalar(0.74); }
    else if (n === 1) { thing = chest("#8a6cf0", { locked: true }); thing.scale.setScalar(1.05); }
    else { thing = tablet(CASE.green); thing.scale.setScalar(0.98); thing.userData.show(locked); thing.userData.open = () => {}; }
    ctx.add(thing, lx, ly, -0.35);
  };
  const locked = (g, W, H) => { g.fillStyle = "#35436e"; g.fillRect(0, 0, W, H); oval(g, W / 2, H / 2, W * 0.36, W * 0.36, "#fff6dc"); keyArt(g, W / 2, H / 2, W * 0.62); };
  build();
  const key = ctx.add(group(keyModel()), ...kAt);
  key.children[0].scale.setScalar(1.05);
  key.visible = st.n < 3;
  const mom = ctx.add(adult("me", 0.74), PEOPLE[0][0], PEOPLE[0][1], 0.3);
  const la = ctx.add(stranger(), PEOPLE[1][0], PEOPLE[1][1], 0.3);
  la.children[1].position.y = 1.05;
  const dad = ctx.add(adult("bo", 0.74), PEOPLE[2][0], PEOPLE[2][1], 0.3);
  const who = { me: mom, la, bo: dad };
  const NAME = { me: "Mẹ", la: "Bạn lạ", bo: "Bố" };
  for (const k in who) {
    ctx.touch.add({ key: k, obj: who[k], r: 0.45, off: [0, 0.65, 0], box: [0.9, 1.3], label: NAME[k], target: true, bob: false, tap: () => ctx.squash(who[k], 0.15) });
  }
  const openThing = async (k0, k1) => {
    if (thing.userData.open) await ctx.tween(350, (k) => thing.userData.open(k0 + (k1 - k0) * k));
  };
  const enable = () => ctx.touch.add({ key: "chia", obj: key, r: 0.45, label: "Chìa khóa", async drop(to) {
    if (busy || !who[to]) return false;
    busy = true;
    const p = who[to];
    await ctx.fly(key, [p.position.x, 0.6, 0.75], 350, 0.3);
    if (!ctx.alive()) return true;
    ctx.sfx.clack(true);
    await openThing(0, 1);
    if (thing.userData.show) thing.userData.show(gameScreen);
    if (to === "la") {
      /* đồ chơi bay ra khắp phòng rồi tua lại */
      ctx.sfx.swoosh();
      ctx.say("chia-la");
      ctx.bit.mood("wow", 1800);
      const toys = [ball, block, ball, block, ball].map((f, i) => {
        const t = ctx.add(f(), lx, ly + 0.6, -0.1);
        t.scale.setScalar(0.34);
        return { t, to: [(tall ? 0 : lx) + (i - 2) * (tall ? 0.7 : 0.5), G + 1.6 + Math.sin(i * 2) * 0.5, 0.8] };
      });
      await Promise.all(toys.map((o) => ctx.fly(o.t, o.to, 550, 0.8)));
      await ctx.voiceDone();
      await Promise.all(toys.map((o) => ctx.fly(o.t, [lx, ly + 0.6, -0.1], 450, 0.5)));
      toys.forEach((o) => o.t.removeFromParent());
      await openThing(1, 0);
      if (thing.userData.show) thing.userData.show(locked);
      await ctx.fly(key, kAt, 400, 0.4);
      busy = false;
      return true;
    }
    p.userData.love();
    st.n++;
    ctx.say("chia-" + (to === "me" ? "me" : "bo"));
    ctx.bit.cheer();
    await ctx.voiceDone();
    await ctx.sleep(500);
    if (!ctx.alive()) return true;
    await openThing(1, 0);
    p.userData.love(false);
    if (st.n >= 3) { key.visible = false; ctx.touch.off("chia"); ctx.done(); return true; }
    build();
    await pop(ctx, thing);
    thing.scale.setScalar(st.n === 1 ? 1.05 : 0.98);
    await ctx.fly(key, kAt, 400, 0.4);
    ctx.say(["s3", "s3b", "s3c"][st.n]);
    busy = false;
    return true;
  } });
  if (st.n >= 3) ctx.done();
  else enable();
  ctx.say(["s3", "s3b", "s3c", "s3c"][st.n]);
  ctx.touch.hint(() => !busy && st.n < 3 && ["chia", st.n % 2 ? "bo" : "me"]);
}

/* bốn hình của ổ khóa */
const SHAPES = [
  (g, x, y, s) => star(g, x, y, s * 0.45),
  (g, x, y, s) => heart(g, x, y + s * 0.04, s * 0.36),
  (g, x, y, s) => {
    for (let i = 0; i < 6; i++) oval(g, x + Math.cos((i * Math.PI) / 3) * s * 0.26, y + Math.sin((i * Math.PI) / 3) * s * 0.26, s * 0.18, s * 0.18, "#ff8fd0");
    oval(g, x, y, s * 0.18, s * 0.18, "#ffd23f");
  },
  (g, x, y, s) => {
    oval(g, x + s * 0.06, y, s * 0.38, s * 0.26, "#4cb2fa");
    g.fillStyle = "#4cb2fa"; g.beginPath(); g.moveTo(x - s * 0.24, y); g.lineTo(x - s * 0.48, y - s * 0.24); g.lineTo(x - s * 0.48, y + s * 0.24); g.fill();
    oval(g, x + s * 0.24, y - s * 0.07, s * 0.055, s * 0.055, "#17305c");
  },
];
const pic = (i) => (g, W, H) => SHAPES[i](g, W / 2, H / 2, Math.min(W, H) * 0.82);
const noteArt = (code) => (g, W, H) => {
  g.fillStyle = "#fff6dc"; g.beginPath(); g.roundRect(0, 0, W, H, H * 0.18); g.fill();
  code.forEach((c, i) => SHAPES[c](g, W * (0.19 + i * 0.31), H / 2, Math.min(W * 0.27, H * 0.7)));
};
const lockArt = (g, W, H) => {
  const x = W / 2, y = H * 0.6, s = Math.min(W, H);
  g.strokeStyle = "#8fa5d4"; g.lineWidth = s * 0.1; g.beginPath(); g.arc(x, y - s * 0.16, s * 0.17, Math.PI, 0); g.stroke();
  g.fillStyle = "#ffb300"; g.beginPath(); g.roundRect(x - s * 0.28, y - s * 0.16, s * 0.56, s * 0.42, s * 0.08); g.fill();
  oval(g, x, y + s * 0.03, s * 0.065, s * 0.065, "#6a4a00");
};

export function s5(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, G, -0.6, 1.75, 2.75, 1.0] : [-3.1, G, -0.6, 3.1, 2.55, 1.0], { yaw: 0, pitch: 0.22, lift: 0 }, true);
  const st = ctx.mem("s5", () => ({ cur: [0, 1, 2], code: null, done: 0 }));
  /* dọc: rương và mẹ đứng sàn hai bên ổ khóa vàng, ba ô hình ở trên; ngang: rương trên bàn */
  const cx = tall ? -1.18 : -2.05, cy = tall ? G : 0.05;
  if (!tall) ctx.add(stool(0.85, cy), cx, 0, -0.35);
  const box = ctx.add(chest("#4cb2fa", { locked: true }), cx, cy, tall ? -0.1 : -0.35);
  if (tall) box.scale.setScalar(0.85);
  box.userData.open(st.code ? 0 : 0.6);
  box.userData.lock(!!st.code);
  const mx = tall ? 1.22 : 2.3;
  const mom = ctx.add(adult("me", tall ? 0.7 : 0.72), mx, G, -0.2);
  const note = ctx.add(card(1.2, 0.5, noteArt(st.code || [0, 1, 2])), mx - (tall ? 0.5 : 0.55), tall ? 2.3 : 1.75, 0.1);
  note.visible = !!st.code;
  const wx = tall ? [-1.08, 0, 1.08] : [-0.85, 0.15, 1.15], wy = tall ? 1.3 : 1.0;
  const wheels = wx.map((x, i) => ctx.add(key3d(0.88, 0.88, "#8a6cf0", pic(st.cur[i]), 0.22), x, wy, 0.5));
  const lockKey = ctx.add(key3d(1.1, 0.88, "#ffc53d", lockArt, 0.22), tall ? 0 : 0.15, tall ? -0.22 : -0.2, 0.9);
  let busy = false;
  wheels.forEach((w, i) => ctx.touch.add({ key: "o" + i, obj: w, r: 0.45, box: [0.9, 0.88], label: "Ô hình " + (i + 1), bob: false, tap() {
    ctx.squash(w, 0.2);
    if (busy || st.done >= 2) return;
    st.cur[i] = (st.cur[i] + 1) % SHAPES.length;
    ctx.sfx.clack(true);
    w.userData.paint(pic(st.cur[i]));
  } }));
  ctx.touch.add({ key: "khoa", obj: lockKey, r: 0.5, box: [1.1, 0.86], label: "Ổ khóa", bob: false, async tap() {
    ctx.squash(lockKey, 0.2);
    if (busy || st.done >= 2) return;
    busy = true;
    if (!st.code) {
      st.code = [...st.cur];
      /* xáo để bé vặn lại: mỗi ô đổi sang hình kế */
      st.cur = st.code.map((c) => (c + 1) % SHAPES.length);
      ctx.sfx.clack(true);
      await ctx.tween(300, (k) => box.userData.open(0.6 * (1 - k)));
      box.userData.lock(true);
      note.userData.paint(noteArt(st.code));
      pop(ctx, note);
      mom.userData.love();
      wheels.forEach((w, i) => w.userData.paint(pic(st.cur[i])));
      ctx.say("dakhoa");
      busy = false;
      return;
    }
    if (st.cur.some((c, i) => c !== st.code[i])) {
      ctx.say("chuakhop");
      ctx.squash(note, 0.3);
      await ctx.tween(500, (k) => (lockKey.rotation.z = Math.sin(k * 20) * (1 - k) * 0.12));
      busy = false;
      return;
    }
    st.done++;
    st.code = null;
    box.userData.lock(false);
    await ctx.tween(400, (k) => box.userData.open(k));
    ctx.sfx.win();
    ctx.burst();
    ctx.say("moduoc");
    note.visible = false;
    mom.userData.love(false);
    await ctx.voiceDone();
    if (!ctx.alive()) return;
    if (st.done >= 2) return ctx.done();
    ctx.say("s5b");
    busy = false;
  } });
  if (st.done >= 2) { box.userData.open(1); box.userData.lock(false); ctx.done(); }
  if (st.code) mom.userData.love();
  ctx.say(st.code ? "dakhoa" : st.done ? "s5b" : "s5");
  ctx.touch.hint(() => {
    if (busy || st.done >= 2) return null;
    const bad = st.code ? st.cur.findIndex((c, i) => c !== st.code[i]) : -1;
    return [bad >= 0 ? "o" + bad : "khoa"];
  });
}
