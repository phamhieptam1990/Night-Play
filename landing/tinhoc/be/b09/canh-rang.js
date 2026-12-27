/* Cảnh 1: Bit đánh răng (bàn chải, kem, chải, súc miệng): đảo thứ tự thì có chuyện buồn cười. Cảnh 2: bánh mì kẹp, đặt trước nằm dưới. */
import { group, shape } from "../core/world.js";
import { table } from "../core/models-things.js";
import { cup } from "../core/models-more.js";
import { sceneBit } from "../core/bit-canh.js";
import { brush, paste, tube, plate, FILL } from "./do-vat.js";
import { strip, ART } from "./dai.js";

const G = -0.75;
export function s1(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.7, G, -0.6, 1.7, 3.3, 1.7] : [-2.5, G, -0.6, 2.9, 2.95, 1.3], { yaw: 0, pitch: 0.24, lift: 0.1 }, true);
  ctx.bit.visible = false;
  const st = ctx.mem("s1", () => ({ n: 0 }));
  const S = tall ? 1.08 : 1.02;
  const at = tall ? [0, G + 0.34, -0.35] : [-0.7, G, -0.2];
  if (tall) ctx.add(shape((b) => b.cyl(0, 0.17, 0, 0.9, 1.0, 0.34, "#a7e08a", { seg: 30 })), 0, G, -0.35);
  const me = sceneBit(ctx, S);
  me.root.position.set(...at);
  const paint = strip(ctx, [ART.chai, ART.kem, ART.rang, ART.coc], tall ? 0 : -0.3, tall ? 3.1 : 2.6, -0.5);
  const mouth = [at[0], at[1] + 1.38 * S, at[2] + 1.12 * S];
  const nose = [at[0], at[1] + 1.56 * S, at[2] + 1.24 * S];
  /* chỗ đồ vật: dọc thì trên bàn trước mặt, ngang thì bên phải */
  const POS = tall ? { chai: [-1.15, -0.2, 1.15], kem: [0, -0.2, 1.25], coc: [1.15, -0.2, 1.15] }
    : { chai: [0.85, -0.2, 0.5], kem: [1.75, -0.2, 0.6], coc: [2.65, -0.2, 0.5] };
  ctx.add(table(tall ? 3.4 : 2.9, 0.9, -0.2 - G - 0.18), tall ? 0 : 1.75, -0.2, tall ? 1.15 : 0.45);
  const inHand = ctx.add(brush(), mouth[0] + 0.62, mouth[1] - 0.75, mouth[2]);
  inHand.scale.setScalar(0.85);
  inHand.rotation.z = 0.55;
  const blob = ctx.add(paste(), inHand.position.x - 0.5, inHand.position.y + 0.8, mouth[2] + 0.18);
  const show = () => { inHand.visible = st.n >= 1 && st.n < 4; blob.visible = st.n === 2; paint(st.n); };
  show();
  const items = { chai: ctx.add(brush(), ...POS.chai), kem: ctx.add(tube(), ...POS.kem), coc: ctx.add(cup(), ...POS.coc) };
  items.chai.scale.setScalar(1.25);
  items.kem.scale.setScalar(1.2);
  items.coc.scale.setScalar(1.2);
  let busy = false;
  const foam = () => ctx.add(group(shape((b) => {
    for (const [x, y, r] of [[-0.2, -0.05, 0.11], [0, -0.1, 0.14], [0.2, -0.04, 0.1], [0.1, 0.07, 0.08], [-0.1, 0.08, 0.07]]) b.ball(x, y, 0, r, "#f2fbff", { glow: 0.45 });
  })), mouth[0], mouth[1] - 0.05, mouth[2] + 0.1);
  async function scrub(wet) {
    const home = inHand.position.clone();
    await ctx.fly(inHand, [mouth[0] + 0.5, mouth[1] - 0.8, mouth[2] + 0.2], 250, 0);
    const bubbles = wet ? foam() : null;
    for (let i = 0; i < 5; i++) {
      ctx.sfx.tick();
      await ctx.tween(150, (k) => (inHand.position.x = mouth[0] + 0.5 + (i % 2 ? -0.28 + 0.28 * k : -0.28 * k)));
    }
    if (bubbles) await ctx.tween(400, (k) => bubbles.scale.setScalar(1 + k * 0.4));
    bubbles?.removeFromParent();
    await ctx.fly(inHand, [home.x, home.y, home.z], 250, 0);
  }
  const act = {
    async chai() {
      if (st.n === 0) { st.n = 1; show(); ctx.say("banchai"); return ctx.squash(inHand, 0.3); }
      return act.bit();
    },
    async kem() {
      if (st.n === 0) {
        /* chưa có bàn chải: kem bay lên mũi */
        const dab = ctx.add(paste(), ...POS.kem);
        dab.position.y += 1.1;
        await ctx.fly(dab, nose, 480, 0.7);
        dab.scale.setScalar(1.5);
        ctx.sfx.meow();
        ctx.say("mui");
        me.happy = true;
        await ctx.voiceDone();
        await ctx.sleep(400);
        await ctx.tween(350, (k) => dab.scale.setScalar(1.5 * (1 - k)));
        dab.removeFromParent();
        me.happy = false;
        return;
      }
      if (st.n !== 1) return ctx.squash(items.kem, 0.25);
      st.n = 2;
      ctx.sfx.fizz();
      ctx.say("kem");
      show();
      ctx.squash(blob, 0.4);
    },
    async bit() {
      if (st.n === 0) { ctx.say("truocchai"); return ctx.squash(items.chai, 0.3); }
      if (st.n === 1) { ctx.say("kho"); return scrub(false); }
      if (st.n !== 2) return;
      st.n = 3;
      blob.visible = false;
      ctx.say("chai");
      me.happy = true;
      await scrub(true);
      me.happy = false;
      paint(st.n);
    },
    async coc() {
      const [x, y, z] = POS.coc;
      await ctx.fly(items.coc, [mouth[0] + 0.55, mouth[1] - 0.5, mouth[2]], 380, 0.4);
      const drip = ctx.add(group(shape((b) => {
        for (let i = 0; i < 9; i++) b.ball(Math.cos(i * 0.7) * (0.3 + (i % 3) * 0.13), Math.sin(i * 0.7) * (0.3 + (i % 2) * 0.12), 0, 0.055, "#57c4f2", { ky: 1.4, glow: 0.5 });
      })), mouth[0], mouth[1], mouth[2] + 0.15);
      ctx.sfx.fizz();
      const good = st.n === 3;
      if (good) { st.n = 4; show(); ctx.say("sach"); me.happy = true; }
      else ctx.say("uot");
      await ctx.tween(600, (k) => { drip.scale.setScalar(0.4 + k); drip.position.y = mouth[1] - (good ? 0 : k * 0.5); });
      drip.removeFromParent();
      await ctx.fly(items.coc, [x, y, z], 380, 0.4);
      if (good) { await ctx.voiceDone(); ctx.done(); }
    },
  };
  const run = async (k) => {
    if (busy || st.n >= 4) return;
    busy = true;
    await act[k]();
    busy = false;
  };
  const add = (key, obj, label, off, r, extra) => ctx.touch.add({ key, obj, r, off, label, bob: false, ...extra, tap: () => { if (obj !== me.root) ctx.squash(obj, 0.18); run(key); } });
  add("chai", items.chai, "Bàn chải", [0, 0.6, 0], 0.45);
  add("kem", items.kem, "Kem đánh răng", [0, 0.55, 0], 0.45);
  add("coc", items.coc, "Cốc nước", [0, 0.3, 0], 0.42);
  add("bit", me.root, "Bit", [0, 1.45, 0.9], 0.62, { chong: true });
  if (st.n >= 4) ctx.done();
  ctx.say("s1");
  ctx.touch.hint(() => !busy && st.n < 4 && [["chai", "kem", "bit", "coc"][st.n]]);
}

const LOP = [["trung", "trung", "Trứng"], ["banh1", "banh", "Lát bánh mì thứ nhất"], ["rau", "rau", "Rau"], ["banh2", "banh", "Lát bánh mì thứ hai"]];
export function s2(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.7, G, -0.9, 1.7, 2.6, 2.6] : [-3.2, G, -0.9, 3.2, 1.9, 1.5], { yaw: 0, pitch: tall ? 0.55 : 0.4, lift: 0.1 }, true);
  ctx.add(table(tall ? 3.4 : 6.4, tall ? 3.5 : 2.4, -0.18 - G), 0, 0, tall ? 0.9 : 0.3);
  const st = ctx.mem("s2", () => ({ on: [], done: false }));
  const P = tall ? [0, 0, -0.15] : [0, 0, 0.15];
  ctx.add(plate(), ...P).scale.setScalar(tall ? 1.2 : 1.1);
  const HOME = tall ? [[-0.95, 0, 0.95], [0.95, 0, 0.95], [-0.95, 0, 2.3], [0.95, 0, 2.3]] : [[-2.45, 0, -0.45], [-1.8, 0, 1.0], [1.8, 0, 1.0], [2.45, 0, -0.45]];
  const stackAt = (i) => [P[0], 0.1 + i * 0.2, P[2]];
  const objs = {};
  let busy = false;
  LOP.forEach(([key, kind, label], i) => {
    const o = ctx.add(FILL[kind](), ...HOME[i]);
    objs[key] = o;
    const k = st.on.indexOf(key);
    if (k >= 0) { o.position.set(...stackAt(k)); return; }
    live(key, label, i);
  });
  function live(key, label, i) {
    const o = objs[key];
    o.position.set(...HOME[i]);
    ctx.touch.add({ key, obj: o, r: 0.5, off: [0, 0.1, 0], box: [1.15, 0.7], label, bob: false, async tap() {
      if (busy || st.done) return;
      busy = true;
      ctx.touch.off(key);
      const n = st.on.push(key) - 1;
      await ctx.fly(o, stackAt(n), 420, 0.9);
      if (!ctx.alive()) return;
      ctx.sfx.clack(true);
      ctx.squash(o, 0.25);
      if (n < 3) { ctx.say("lop"); busy = false; return; }
      judge();
    } });
  }
  async function judge() {
    const good = st.on[0].startsWith("banh") && st.on[3].startsWith("banh");
    const all = st.on.map((k) => objs[k]);
    await ctx.sleep(600);
    if (good) {
      st.done = true;
      const b = ctx.world.layout().bit;
      const mouth = ctx.world.under(b.x + b.s * 0.3, b.y - b.s * 0.55, all[0].position);
      ctx.say("ngon");
      ctx.bit.mood("wow", 1500);
      await Promise.all(all.map((o, i) => ctx.fly(o, [mouth.x, mouth.y + i * 0.05, mouth.z], 800, 0.8)));
      await ctx.tween(300, (k) => all.forEach((o) => o.scale.setScalar(1 - k * 0.99)));
      if (!ctx.alive()) return;
      all.forEach((o) => (o.visible = false));
      ctx.bit.cheer();
      await ctx.voiceDone();
      return ctx.done();
    }
    ctx.say("do");
    ctx.sfx.meow();
    ctx.bit.mood("wow", 1500);
    await Promise.all(all.map((o, i) => ctx.fly(o, [P[0] + (i % 2 ? 1 : -1) * (0.7 + i * 0.12), 0.05, P[2] + (i - 1.5) * 0.3], 500, 0.7)));
    await ctx.voiceDone();
    if (!ctx.alive()) return;
    st.on.length = 0;
    LOP.forEach(([key, , label], i) => { ctx.fly(objs[key], HOME[i], 450, 0.5).then(() => ctx.alive() && !ctx.touch.get(key) && live(key, label, i)); });
    await ctx.sleep(550);
    busy = false;
  }
  if (st.done) { LOP.forEach(([k]) => (objs[k].visible = false)); ctx.done(); }
  else if (st.on.length === 4) { busy = true; judge(); }
  ctx.say("s2");
  ctx.touch.hint(() => !busy && !st.done && [["banh1", "rau", "trung", "banh2"].find((k) => ctx.touch.get(k))].filter(Boolean));
}
