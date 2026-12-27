/* Cảnh 1: chỉnh ghế (xa/gần/vừa), kê sách cho màn hình, đặt ghế kê chân. Bit còng lưng tới khi cả ba đều ổn. */
import { shape, group } from "../core/world.js";
import { monitor, CASE } from "../core/models-pc.js";
import { table } from "../core/models-things.js";
import { chair } from "../core/models-more.js";
import { smile } from "../core/draw2d.js";
import { sceneBit } from "../core/bit-canh.js";

/* chỗ ghế: 0 sát bàn, 1 vừa, 2 xa */
const CHAIR = [-0.2, -0.75, -1.35];
const books = () => group(shape((b) => {
  ["#ff6f7f", "#3ec46d", "#a98bff"].forEach((c, i) => {
    b.box(i % 2 ? 0.03 : -0.02, 0.06 + i * 0.12, 0, 0.82, 0.11, 0.6, c, { r: 0.02 });
    b.box(0.03, 0.06 + i * 0.12, 0.3, 0.74, 0.055, 0.02, "#fff6dc", { r: 0.006 });
  });
}));
const stool = () => group(shape((b) => { b.box(0, 0.16, 0, 0.7, 0.14, 0.7, "#ffb13d", { r: 0.05 }); for (const x of [-0.24, 0.24]) b.box(x, -0.0, 0, 0.12, 0.3, 0.55, "#c88a52", { r: 0.03 }); }));

export function s1(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.95, -0.75, -0.8, 1.65, 2.3, 4.2] : [-2.6, -0.75, -0.6, 2.2, 2.2, 1.8], { yaw: 0, pitch: tall ? 0.6 : 0.22, lift: tall ? 0.08 : 0.16 }, true);
  const BOOK = tall ? [0.85, -0.75, 3.6] : [1.05, -0.75, 1.0], STOOL = tall ? [-0.75, -0.6, 3.5] : [-0.45, -0.6, 1.4];
  ctx.bit.visible = false;
  const st = ctx.mem("s1", () => ({ ghe: 2, sach: false, chan: false }));
  ctx.add(table(1.5, 1.1, 0.97), 0.95, 0.4, 0);
  const man = ctx.add(monitor(CASE.blue), 1.05, 0.4, -0.05);
  man.scale.setScalar(0.82);
  man.rotation.y = -0.6;
  man.userData.show(smile);
  ctx.touch.add({ key: "may", obj: man, r: 0.5, off: [0, 0.7, 0], label: "Màn hình", bob: false, under: true, tap: () => ctx.squash(man, 0.12) });
  const pile = ctx.add(books(), ...(st.sach ? [1.05, 0.4, -0.05] : BOOK));
  if (st.sach) man.position.y = 0.76;
  const seat = ctx.add(chair(), CHAIR[st.ghe], -0.75, 0);
  seat.scale.set(1, 1.4, 1);
  const kê = ctx.add(stool(), ...(st.chan ? [CHAIR[st.ghe] + 0.42, -0.6, 0] : STOOL));
  const bit = sceneBit(ctx, 0.55);
  bit.root.rotation.y = 0.75;
  const ok = () => st.ghe === 1 && st.sach && st.chan;
  let lean = 0.3, busy = false;
  bit.pose = (m, t, dt) => {
    bit.root.position.set(seat.position.x + 0.02, 0.16, 0);
    const want = (st.ghe === 1 ? 0 : st.ghe === 0 ? 0.24 : 0.2) + (st.sach ? 0 : 0.2) + (st.chan ? 0 : 0.06);
    lean += (want - lean) * Math.min(1, dt * 5);
    m.body.rotation.x = lean;
    m.body.position.set(0, -lean * 0.15, lean * 0.25);
    bit.happy = ok();
    bit.feet.forEach((f, i) => {
      f.position.y = st.chan ? -0.62 : -0.5 + Math.sin(t * 4 + i * 3) * 0.12;
      f.position.z = st.chan ? 0.55 : 0.35;
    });
  };
  const check = async () => {
    if (!ok()) return;
    ctx.say("thang");
    await ctx.voiceDone();
    ctx.done();
  };
  ctx.say("s1");
  ctx.touch.add({
    key: "ghe", obj: seat, r: 0.45, off: [-0.36, 1.2, 0.3], label: "Ghế", bob: false,
    async tap() {
      if (busy) return;
      busy = true;
      st.ghe = st.ghe === 2 ? 0 : st.ghe === 0 ? 1 : 2;
      ctx.sfx.swoosh();
      const to = CHAIR[st.ghe];
      if (st.chan) ctx.fly(kê, [to + 0.42, -0.6, 0], 420, 0);
      await ctx.fly(seat, [to, -0.75, 0], 420, 0);
      busy = false;
      ctx.say(["gangqua", "vua", "xaqua"][st.ghe]);
      check();
    },
  });
  ctx.touch.add({
    key: "sach", obj: pile, r: 0.45, off: [0, 0.18, 0.3], label: "Chồng sách", bob: !st.sach,
    async tap() {
      st.sach = !st.sach;
      const it = ctx.touch.get("sach");
      it.bob = false;
      pile.scale.copy(it.base);
      ctx.sfx.clack(st.sach);
      ctx.fly(man, [1.05, st.sach ? 0.76 : 0.4, -0.05], 420, 0.2);
      await ctx.fly(pile, st.sach ? [1.05, 0.4, -0.05] : BOOK, 420, 0.3);
      ctx.say(st.sach ? "caohon" : "thap");
      check();
    },
  });
  ctx.touch.add({
    key: "kechan", obj: kê, chong: true, r: 0.42, off: [0, 0.15, 0.35], label: "Ghế kê chân", bob: !st.chan,
    async tap() {
      st.chan = !st.chan;
      const it = ctx.touch.get("kechan");
      it.bob = false;
      kê.scale.copy(it.base);
      ctx.sfx.clack(st.chan);
      await ctx.fly(kê, st.chan ? [CHAIR[st.ghe] + 0.42, -0.6, 0] : STOOL, 420, 0.4);
      ctx.say(st.chan ? "chan" : "chanlung");
      check();
    },
  });
  ctx.touch.hint(() => (st.ghe !== 1 ? ["ghe"] : !st.sach ? ["sach"] : !st.chan ? ["kechan"] : null));
}
