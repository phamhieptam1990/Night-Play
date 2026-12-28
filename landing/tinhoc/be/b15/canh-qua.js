/* Cảnh 1: cửa sổ lạ nhấp nháy. Chạm vào thì đồ lặt vặt bay đầy phòng rồi tua lại; bàn tay dừng rồi gọi người lớn ở cửa thì đóng được. */
import { group } from "../core/world.js";
import { tablet, CASE } from "../core/models-pc.js";
import { ball, block, gift, cloth } from "../core/models-things.js";
import { key3d } from "../core/nut3d.js";
import { popup, hand, gameScreen } from "../core/hinh-an-toan.js";
import { doorWith, stool } from "../core/an-toan.js";

const KIND = ["qua", "cup", "cun"];
const handArt = (g, W, H) => hand(g, W / 2, H / 2, Math.min(W, H) * 0.9);

export function s1(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.75, -0.6, 1.75, 3.55, 1.1] : [-3.1, -0.75, -0.6, 3.1, 2.55, 1.1], { yaw: 0, pitch: 0.24, lift: 0 }, true);
  const st = ctx.mem("s1", () => ({ n: 0, stop: false }));
  const tx = tall ? -0.55 : -0.9, ty = tall ? 0.75 : -0.1;
  ctx.add(stool(0.75, ty), tx, 0, -0.1);
  const tab = ctx.add(group(tablet(CASE.blue)), tx, ty, -0.1);
  const model = tab.children[0];
  model.scale.setScalar(tall ? 1.65 : 1.45);
  let blink = 0, acc = 0, busy = false;
  const paint = () => model.userData.show(st.n >= 3 ? gameScreen : popup(KIND[st.n], st.stop ? 0 : blink));
  paint();
  ctx.tick((dt) => {
    acc += dt;
    if (acc < 0.45 || st.stop || busy || st.n >= 3) return;
    acc = 0;
    blink ^= 1;
    paint();
  });
  const stop = ctx.add(key3d(1.0, 0.92, "#4cb2fa", handArt, 0.22), tall ? -0.55 : 0.45, tall ? -0.25 : 0.25, 1.0);
  const dw = doorWith(ctx, "me", tall ? 1.05 : 2.3, -0.75, -0.3, tall ? 0.95 : 1.05);
  if (st.stop) stop.scale.setScalar(0.85);
  const junk = () => {
    const make = [() => gift("#ff5d9e"), ball, block, cloth, () => gift("#3ec46d"), ball, block, () => gift("#ffc53d")];
    return make.map((f, i) => {
      const o = ctx.add(group(f()), tx, ty + 1.2, 0.2);
      o.scale.setScalar(0.38);
      return { o, to: [(i % 4 - 1.5) * (tall ? 0.85 : 1.5), -0.75 + (i < 4 ? 0 : tall ? 1.55 : 1.2) + (i % 2) * 0.25, 1.1 - (i % 3) * 0.3] };
    });
  };
  ctx.touch.add({ key: "may", obj: tab, r: 0.75, off: [0, 1.1, 0.1], label: "Cửa sổ nhận quà", bob: false, async tap() {
    if (busy || st.n >= 3) return;
    if (st.stop) return ctx.say("dung");
    busy = true;
    ctx.sfx.fizz();
    ctx.say("rac");
    ctx.bit.mood("wow", 2000);
    const list = junk();
    await Promise.all(list.map((j) => ctx.fly(j.o, j.to, 600, 1.0)));
    await ctx.voiceDone();
    await ctx.sleep(400);
    ctx.sfx.swoosh();
    await Promise.all(list.map((j) => ctx.fly(j.o, [tx, ty + 1.2, 0.2], 500, 0.6)));
    list.forEach((j) => j.o.removeFromParent());
    busy = false;
  } });
  ctx.touch.add({ key: "dung", obj: stop, r: 0.5, box: [1.0, 0.9], label: "Bàn tay dừng lại", bob: false, tap() {
    ctx.squash(stop, 0.2);
    if (busy || st.n >= 3) return;
    st.stop = true;
    stop.scale.setScalar(0.85);
    ctx.sfx.clack(true);
    paint();
    ctx.say("dung");
  } });
  ctx.touch.add({ key: "cua", obj: dw.door, r: 0.6, off: [0, 1.05, 0], box: [1.15, 1.9], label: "Cửa, gọi người lớn", bob: false, async tap() {
    ctx.squash(dw.door, 0.04);
    if (busy || st.n >= 3 || dw.out) return;
    if (!st.stop) return ctx.say("dungtruoc");
    busy = true;
    await dw.come();
    st.n++;
    st.stop = false;
    stop.scale.setScalar(1);
    model.userData.show(gameScreen);
    ctx.sfx.power();
    ctx.say("dong");
    ctx.bit.cheer();
    await ctx.voiceDone();
    await ctx.sleep(400);
    if (!ctx.alive()) return;
    if (st.n >= 3) return ctx.done();
    await dw.back();
    paint();
    busy = false;
    ctx.say("lai");
  } });
  if (st.n >= 3) { dw.show(); ctx.done(); }
  ctx.say(st.n === 0 ? "s1" : "lai");
  ctx.touch.hint(() => !busy && st.n < 3 && [st.stop ? "cua" : "dung"]);
}
