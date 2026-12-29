/* Cảnh 2: bạn lạ trong trò chơi hỏi nhà, trường, số điện thoại: gọi bố mẹ hoặc đưa máy cho mẹ. Cảnh 4: bạn lạ xin ảnh: đưa ảnh cho người lớn.
   Chạm nút gửi thì hình bay đi nửa đường rồi quay về (tua lại), không trách bé. */
import { group } from "../core/world.js";
import { tablet, CASE } from "../core/models-pc.js";
import { key3d } from "../core/nut3d.js";
import { photo } from "../core/models-things.js";
import { drawing } from "../core/draw2d.js";
import { card, adult, doorWith, stool, pop } from "../core/an-toan.js";
import { askCard, gameScreen, house, school, phoneNo, camera, bitPhoto } from "../core/hinh-an-toan.js";

/* nút gửi: hình điều được hỏi và mũi tên bay đi */
const sendArt = (fn) => (g, W, H) => {
  fn(g, W * 0.4, H * 0.52, Math.min(W, H) * 0.66);
  g.fillStyle = "#20a355";
  g.beginPath(); g.moveTo(W * 0.66, H * 0.28); g.lineTo(W * 0.95, H * 0.5); g.lineTo(W * 0.66, H * 0.72); g.fill();
};
const ASK = [["may", house, "hoi1", "me"], ["sao", school, "hoi2", "bo"], ["hoi", phoneNo, "hoi3", "me"]];

export function s2(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.75, -0.6, 1.75, 3.55, 1.1] : [-3.1, -0.75, -0.6, 3.1, 2.55, 1.1], { yaw: 0, pitch: 0.24, lift: 0 }, true);
  const st = ctx.mem("s2", () => ({ n: 0 }));
  const tx = tall ? -0.85 : -1.6, dx = tall ? 0.95 : 1.75;
  ctx.add(stool(0.6, -0.1), tx, 0, 0);
  const tab = ctx.add(group(tablet(CASE.yellow)), tx, -0.1, 0);
  tab.children[0].scale.setScalar(1.05);
  tab.children[0].userData.show(gameScreen);
  const bubble = ctx.add(card(1.75, 1.05, null), tall ? -0.55 : -0.9, tall ? 2.7 : 1.9, 0.3);
  /* chỗ máy tới tay mẹ: thu nhỏ, đứng cạnh, không che mẹ */
  const give = [dx - (tall ? 0.88 : 0.95), -0.45, 0.6];
  const sx = tall ? -0.2 : 0.1, sy = tall ? -0.3 : 0.15;
  const send = ctx.add(key3d(0.95, 0.85, "#4cb2fa", null, 0.22), sx, sy, 1.05);
  let dw = null, mom = null, busy = false;
  const ask = () => {
    const [kind, ic, line, who] = ASK[Math.min(st.n, 2)];
    bubble.userData.paint(askCard(kind, ic));
    send.userData.paint(sendArt(ic));
    return { line, who, ic };
  };
  const person = () => {
    const { who } = ask();
    if (st.n < 2) {
      dw = doorWith(ctx, who, dx, -0.75, -0.2, tall ? 0.95 : 1.05);
      ctx.touch.add({ key: "cua", obj: dw.door, r: 0.6, off: [0, 1.05, 0], box: [1.2, 1.9], label: "Cửa, gọi bố mẹ", bob: false, tap: call });
    } else {
      mom = ctx.add(adult("me", 0.85), dx, -0.75, 0.1);
      ctx.touch.add({ key: "me", obj: mom, r: 0.6, off: [0, 0.9, 0], label: "Mẹ", target: true, bob: false, tap: () => ctx.squash(mom, 0.15) });
      ctx.touch.add({ key: "may", obj: tab, r: 0.6, off: [0, 0.62, 0], label: "Máy tính bảng", bob: false, async drop(to) {
        if (busy || to !== "me") return false;
        busy = true;
        st.n = 3;
        ctx.touch.off("may");
        ctx.tween(400, (k) => tab.children[0].scale.setScalar(1.05 - 0.4 * k));
        await ctx.fly(tab, give, 450, 0.5);
        finish("dua");
      } });
    }
  };
  async function finish(say) {
    bubble.visible = false;
    send.visible = false;
    ctx.touch.off("gui");
    mom?.userData.love();
    ctx.say(say);
    ctx.bit.cheer();
    await ctx.voiceDone();
    await ctx.sleep(500);
    if (!ctx.alive()) return;
    if (st.n >= 3) return ctx.done();
    await dw.back();
    if (!ctx.alive()) return;
    ctx.touch.off("cua");
    dw.door.removeFromParent();
    dw.man.removeFromParent();
    send.visible = true;
    person();
    addSend();
    await pop(ctx, bubble);
    ctx.say(ask().line);
    busy = false;
  }
  async function call() {
    ctx.squash(dw.door, 0.05);
    if (busy) return;
    busy = true;
    st.n++;
    await dw.come();
    if (!ctx.alive()) return;
    finish("goidung");
  }
  const addSend = () => ctx.touch.add({ key: "gui", obj: send, r: 0.48, box: [0.95, 0.85], label: "Gửi câu trả lời", bob: false, async tap() {
    ctx.squash(send, 0.2);
    if (busy) return;
    busy = true;
    const { ic } = ask();
    const fl = ctx.add(card(0.55, 0.55, (g, W) => ic(g, W / 2, W / 2, W * 0.95)), sx, sy, 1.2);
    ctx.sfx.swoosh();
    const to = [bubble.position.x, bubble.position.y - 0.4, 0.6];
    await ctx.fly(fl, to, 550, 0.4);
    ctx.say("khoan");
    ctx.bit.mood("wow", 1500);
    await ctx.fly(fl, [sx, sy, 1.2], 650, 0.3);
    fl.removeFromParent();
    busy = false;
  } });
  if (st.n >= 3) {
    bubble.visible = send.visible = false;
    mom = ctx.add(adult("me", 0.85), dx, -0.75, 0.1);
    mom.userData.love();
    tab.position.set(...give);
    tab.children[0].scale.setScalar(0.65);
    ctx.touch.add({ key: "me", obj: mom, r: 0.6, off: [0, 0.9, 0], label: "Mẹ", bob: false, tap: () => ctx.squash(mom, 0.15) });
    ctx.done();
  } else {
    person();
    addSend();
  }
  ctx.say(st.n === 0 ? "s2" : st.n < 3 ? ASK[st.n][2] : "dua");
  if (st.n === 0) ctx.voiceDone().then(() => ctx.alive() && st.n === 0 && !busy && ctx.say("hoi1"));
  ctx.touch.hint(() => (busy || st.n >= 3 ? null : st.n < 2 ? ["cua"] : ["may", "me"]));
}

const catShot = (g, W, H) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  const s = W * 0.7, x = W / 2, y = H * 0.48;
  g.fillStyle = "#ff9f43";
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * s * 0.42, y - s * 0.1); g.lineTo(x + d * s * 0.36, y - s * 0.52); g.lineTo(x + d * s * 0.08, y - s * 0.34); g.fill(); }
  g.beginPath(); g.arc(x, y, s * 0.38, 0, 7); g.fill();
  g.fillStyle = "#20143a";
  for (const d of [-1, 1]) { g.beginPath(); g.arc(x + d * s * 0.14, y - s * 0.05, s * 0.05, 0, 7); g.fill(); }
  g.fillStyle = "#c4455f"; g.beginPath(); g.arc(x, y + s * 0.11, s * 0.045, 0, 7); g.fill();
};
const famShot = (g, W, H) => drawing(g, W, H, 1);
const SHOT = [[bitPhoto, "xin1", "may", "me"], [famShot, "xin2", "sao", "bo"], [catShot, "xin3", "hoi", "ba"]];

export function s4(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.75, -0.6, 1.75, 3.55, 1.1] : [-3.1, -0.75, -0.6, 3.1, 2.55, 1.1], { yaw: 0, pitch: 0.24, lift: 0 }, true);
  const st = ctx.mem("s4", () => ({ n: 0 }));
  const px = tall ? -0.15 : -0.1, py = tall ? 0.45 : -0.05;
  const gx = tall ? -1.15 : -2.05, ax = tall ? 1.15 : 1.9;
  const bubble = ctx.add(card(1.75, 1.05, null), tall ? -0.3 : -1.0, tall ? 2.6 : 1.85, 0.3);
  const send = ctx.add(key3d(0.9, 0.85, "#4cb2fa", sendArt(camera), 0.22), gx, tall ? 0.25 : 0.2, 0.7);
  let shot = null, man = null, busy = false;
  const round = () => {
    const [draw, , kind, who] = SHOT[Math.min(st.n, 2)];
    bubble.userData.paint(askCard(kind, camera));
    man?.removeFromParent();
    ctx.touch.off("lon");
    man = ctx.add(adult(who, 0.85), ax, -0.75, 0.1);
    ctx.touch.add({ key: "lon", obj: man, r: 0.6, off: [0, 0.9, 0], label: "Người lớn", target: true, bob: false, tap: () => ctx.squash(man, 0.15) });
    ctx.touch.off("anh");
    shot?.removeFromParent();
    shot = ctx.add(group(photo(draw)), px, py, 0.5);
    shot.children[0].scale.setScalar(1.1);
    ctx.touch.add({ key: "anh", obj: shot, r: 0.5, off: [0, 0.48, 0], label: "Tấm ảnh", async drop(to) {
      if (busy) return false;
      if (to === "gui") { fly(); return true; }
      if (to !== "lon") return false;
      busy = true;
      st.n++;
      ctx.touch.off("anh");
      await ctx.fly(shot, [ax - 0.5, -0.35, 0.65], 400, 0.4);
      shot.children[0].scale.setScalar(0.62);
      man.userData.love();
      bubble.visible = false;
      ctx.say("cat-anh");
      ctx.bit.cheer();
      await ctx.voiceDone();
      await ctx.sleep(500);
      if (!ctx.alive()) return true;
      if (st.n >= 3) { ctx.done(); return true; }
      round();
      await pop(ctx, bubble);
      ctx.say(SHOT[st.n][1]);
      busy = false;
      return true;
    } });
  };
  /* ảnh bay tới bong bóng rồi quay về */
  async function fly() {
    busy = true;
    const home = [px, py, 0.5];
    ctx.sfx.swoosh();
    await ctx.fly(shot, [bubble.position.x, bubble.position.y - 0.6, 0.6], 550, 0.4);
    ctx.say("khoan-anh");
    ctx.bit.mood("wow", 1500);
    await ctx.fly(shot, home, 650, 0.3);
    busy = false;
  }
  if (st.n >= 3) {
    bubble.visible = false;
    man = ctx.add(adult("ba", 0.85), ax, -0.75, 0.1);
    man.userData.love();
    ctx.touch.add({ key: "lon", obj: man, r: 0.6, off: [0, 0.9, 0], label: "Người lớn", bob: false, tap: () => ctx.squash(man, 0.15) });
    ctx.done();
  } else round();
  ctx.touch.add({ key: "gui", obj: send, r: 0.46, box: [0.9, 0.85], label: "Gửi ảnh đi", target: true, bob: false, tap() {
    ctx.squash(send, 0.2);
    if (!busy && st.n < 3) fly();
  } });
  ctx.say(st.n === 0 ? "s4" : "cat-anh");
  if (st.n === 0) ctx.voiceDone().then(() => ctx.alive() && st.n === 0 && !busy && ctx.say("xin1"));
  ctx.touch.hint(() => !busy && st.n < 3 && ["anh", "lon"]);
}
