/* Cảnh 4: tìm bước còn thiếu ở giữa (trồng cây, rửa tay). Cảnh 5: tự xếp buổi sáng lên đường đi, Bit đi qua từng việc. */
import { shape, group, panel } from "../core/world.js";
import { ball, sock } from "./them.js";
import { flower, can } from "../core/models-more.js";
import { key3d, playArt, textArt } from "../core/nut3d.js";
import { prize } from "../core/san.js";
import { sceneBit } from "../core/bit-canh.js";
import { brush, hat } from "./do-vat.js";
import { soil, seeds, tap, towel, soap, clock, bowl, bag } from "./do-vat2.js";

const G = -0.73;
const ROUNDS = [
  { say: "s4", good: "gieo", ok: "cayok", no: "caykhong", left: soil, right: () => { const c = can(); c.position.y = 0.3; return group(c); },
    pick: [["mu", hat, "Cái mũ"], ["gieo", seeds, "Túi hạt giống"], ["bong", ball, "Quả bóng"]] },
  { say: "s4b", good: "xaphong", ok: "taytot", no: "tayk", left: tap, right: towel,
    pick: [["xaphong", soap, "Bánh xà phòng"], ["tatchan", sock, "Chiếc tất"], ["qua", () => prize("tao"), "Quả táo"]] },
];

export function s4(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.7, G, -0.6, 1.7, 2.9, 1.6] : [-2.7, G, -0.6, 2.7, 2.3, 1.3], { yaw: 0, pitch: 0.34, lift: 0.1 }, true);
  const st = ctx.mem("s4", () => ({ round: 0 }));
  const R = () => ROUNDS[Math.min(st.round, 1)];
  const gap = tall ? 1.16 : 1.75, top = tall ? 1.35 : 0.85;
  const SLOT = [[-gap, top, -0.2], [0, top, -0.2], [gap, top, -0.2]];
  SLOT.forEach(([x, y, z], i) => {
    ctx.add(shape((b) => {
      b.cyl(0, -0.08, 0, 0.55, 0.6, 0.16, i === 1 ? "#ffe27a" : "#f2c48c", { seg: 28 });
      b.cyl(0, -(y - G) / 2 - 0.1, 0, 0.14, 0.18, y - G - 0.1, "#c88a52", { seg: 10 });
    }), x, y, z);
    if (i < 2) ctx.add(shape((b) => { b.box(-0.04, 0, 0, 0.16, 0.08, 0.05, "#2fb45f", { r: 0.02 }); b.cone(0.11, 0, 0, 0.11, 0.17, "#2fb45f", { rz: -Math.PI / 2, kz: 0.4 }); }), x + gap / 2, y - 0.08, 0.35);
  });
  const ask = ctx.add(panel(0.8, 0.8, (g, W) => textArt("?", 0.85, "#b97700")(g, W, W), { px: 150 }), 0, top + 0.55, -0.2);
  let parts = [], picks = [], busy = false;
  const clear = () => {
    parts.splice(0).forEach((o) => o.removeFromParent());
    picks.splice(0).forEach(([k, o]) => { ctx.touch.off(k); o.removeFromParent(); });
  };
  const PICK = tall ? [[-1.15, -0.45, 1.2], [0, -0.45, 1.35], [1.15, -0.45, 1.2]] : [[-1.5, -0.45, 0.9], [0, -0.45, 1.0], [1.5, -0.45, 0.9]];
  function build() {
    clear();
    const r = R();
    const left = ctx.add(r.left(), ...SLOT[0]), right = ctx.add(r.right(), ...SLOT[2]);
    parts.push(left, right);
    ask.visible = true;
    r.pick.forEach(([key, make, label], i) => {
      const o = ctx.add(make(), ...PICK[i]);
      picks.push([key, o]);
      ctx.touch.add({ key, obj: o, r: 0.48, off: [0, 0.4, 0], label, bob: false, async tap() {
        if (busy || st.round >= 2) return;
        busy = true;
        await choose(key, o, i, left, right);
        busy = false;
      } });
    });
  }
  async function choose(key, o, i, left, right) {
    const r = R(), good = key === r.good;
    ask.visible = false;
    ctx.sfx.swoosh();
    await ctx.fly(o, SLOT[1], 450, 0.7);
    await ctx.sleep(300);
    if (good && st.round === 1) left.userData.clean();
    if (st.round === 0) {
      const home = right.position.clone();
      await ctx.fly(right, [0.55, top + 0.45, 0], 380, 0.3);
      await ctx.tween(450, (k) => (right.rotation.z = 0.55 * Math.sin(k * Math.PI)));
      if (good) {
        const f = ctx.add(group(shape((b) => b.cyl(0, 0.4, 0, 0.04, 0.04, 0.8, "#35a85c", { seg: 8 })), flower()), ...SLOT[1]);
        f.children[1].position.y = 0.9;
        f.scale.setScalar(0.1);
        o.visible = false;
        ctx.sfx.fizz();
        await ctx.tween(600, (k) => f.scale.setScalar(0.1 + 0.9 * k), ctx.ease.back);
        parts.push(f);
      }
      await ctx.fly(right, [home.x, home.y, home.z], 380, 0.3);
    } else {
      ctx.sfx.fizz();
      await ctx.squash(o, 0.4);
    }
    if (!ctx.alive()) return;
    ctx.say(good ? r.ok : r.no);
    if (!good) {
      ctx.bit.mood("wow", 1200);
      await ctx.voiceDone();
      ask.visible = true;
      await ctx.fly(o, PICK[i], 450, 0.7);
      return;
    }
    ctx.bit.cheer();
    ctx.burst();
    st.round++;
    await ctx.voiceDone();
    await ctx.sleep(700);
    if (!ctx.alive()) return;
    if (st.round >= 2) return ctx.done();
    build();
    ctx.say(R().say);
  }
  build();
  if (st.round >= 2) ctx.done();
  ctx.say(R().say);
  ctx.touch.hint(() => !busy && st.round < 2 && [R().good]);
}

const VIEC = { thuc: [clock, "Thức dậy"], rang: [brush, "Đánh răng"], an: [bowl, "Ăn sáng"], hoc: [bag, "Đi học"] };
export function s5(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.7, G, -2.25, 1.7, 1.6, 2.6] : [-3.05, G, -0.8, 3.35, 1.5, 2.0], { yaw: 0, pitch: 0.6, lift: 0.08 }, true);
  const st = ctx.mem("s5", () => ({ path: [], done: false }));
  const STONE = tall ? [[-0.85, -0.6, -1.75], [0.85, -0.6, -1.75], [0.85, -0.6, 0.15], [-0.85, -0.6, 0.15]] : [-2.45, -1.15, 0.15, 1.45].map((x) => [x, -0.6, -0.2]);
  STONE.forEach(([x, y, z], i) => {
    ctx.add(shape((b) => {
      b.cyl(0, -0.08, 0, 0.55, 0.6, 0.12, "#e8d5b5", { seg: 26 });
      for (let k = 0; k <= i; k++) b.ball((k - i / 2) * 0.13, -0.02, 0.43, 0.05, "#8a93c9", { ky: 0.4 });
    }), x, y, z);
  });
  const HOME = tall ? [[-1.27, -0.5, 1.65], [-0.42, -0.5, 1.65], [0.42, -0.5, 1.65], [1.27, -0.5, 1.65]] : [-2.45, -1.15, 0.15, 1.45].map((x) => [x, -0.5, 1.7]);
  const MIX = ["an", "thuc", "hoc", "rang"];
  const objs = {};
  let me = null, busy = false;
  const at = (k) => [STONE[k][0], STONE[k][1], STONE[k][2]];
  MIX.forEach((key, i) => {
    const o = ctx.add(VIEC[key][0](), ...HOME[i]);
    o.scale.setScalar(tall ? 0.85 : 0.95);
    objs[key] = o;
    const k = st.path.indexOf(key);
    if (k >= 0) o.position.set(...at(k));
    ctx.touch.add({ key, obj: o, r: 0.42, off: [0, 0.45, 0], label: VIEC[key][1], bob: false, async tap() {
      if (busy || st.done) return;
      const j = st.path.indexOf(key);
      ctx.sfx.clack(true);
      if (j >= 0) {
        st.path.splice(j, 1);
        ctx.fly(o, HOME[i], 380, 0.5);
        st.path.forEach((other, n) => ctx.fly(objs[other], at(n), 300, 0.3));
        return;
      }
      const n = st.path.push(key) - 1;
      await ctx.fly(o, at(n), 380, 0.6);
      ctx.say(key);
    } });
  });
  const go = ctx.add(key3d(0.95, 0.85, "#27b35a", playArt, tall ? 0.6 : 0.42), ...(tall ? [0, -0.35, 2.85] : [2.85, -0.3, 1.0]));
  ctx.touch.add({ key: "chay", obj: go, r: 0.48, box: [0.95, 0.8], label: "Chạy", bob: false, async tap() {
    ctx.squash(go, 0.2);
    if (busy || st.done) return;
    if (st.path.length < 4) return ctx.say("dubon");
    busy = true;
    ctx.bit.visible = false;
    me = sceneBit(ctx, tall ? 0.42 : 0.45);
    /* làm việc gì trước khi thức dậy thì Bit nhắm mắt ngủ mà làm: buồn cười, không chê, cho xếp lại */
    const wake = st.path.indexOf("thuc");
    let asleep = false;
    me.pose = (m) => { if (asleep) m.eyes.forEach((e) => { e.open.visible = e.happy.visible = false; e.sleepy.visible = true; }); };
    const stand = (k) => [STONE[k][0] + 0.2, STONE[k][1], STONE[k][2] - 0.5];
    me.root.position.set(...stand(0));
    for (let k = 0; k < 4; k++) {
      const key = st.path[k];
      asleep = k < wake;
      ctx.sfx.tick();
      await ctx.fly(me.root, stand(k), 500, 0.6);
      ctx.say(asleep && key === "hoc" ? "ngugat" : key);
      await ctx.squash(objs[key], 0.3);
      await ctx.voiceDone();
      await ctx.sleep(300);
      if (!ctx.alive()) return;
    }
    if (wake > 0) {
      ctx.say("thulai");
      await ctx.voiceDone();
      if (!ctx.alive()) return;
      me.root.removeFromParent();
      ctx.bit.visible = true;
      busy = false;
      return;
    }
    st.done = true;
    me.happy = true;
    ctx.say("xongsang");
    await ctx.voiceDone();
    ctx.done();
  } });
  if (st.done) ctx.done();
  ctx.say("s5");
  ctx.touch.hint(() => !busy && !st.done && [["thuc", "rang", "an", "hoc"].find((k) => !st.path.includes(k)) || "chay"]);
}
