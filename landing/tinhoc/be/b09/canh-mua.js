/* Cảnh 3: mặc đồ đi mưa cho Bit (đi ủng trước rồi mới đi tất thì tất trùm ra ngoài). Đưa đồ vào Bit bằng kéo hoặc chạm-rồi-chạm. */
import { shape, group } from "../core/world.js";
import { table } from "../core/models-things.js";
import { sceneBit } from "../core/bit-canh.js";
import { socks, boots, coat, hat } from "./do-vat.js";

const G = -0.73;
const DO = {
  tat: { make: socks, label: "Đôi tất" },
  ung: { make: boots, label: "Đôi ủng" },
  aomua: { make: coat, label: "Áo mưa" },
  oche: { make: hat, label: "Mũ" },
};
/* đồ đang mặc, gắn vào người Bit (toạ độ của mô hình Bit) */
const WEAR = {
  tat: (big) => shape((b) => {
    for (const x of [-0.42, 0.42]) {
      b.ball(x, 0.18, big ? 0.5 : 0.38, big ? 0.43 : 0.33, "#ff6f91", { ky: 0.6, kz: 1.4 });
      b.cyl(x, 0.42, big ? 0.5 : 0.42, 0.22, 0.24, 0.3, "#ff6f91", { seg: 16 });
      b.cyl(x, 0.57, big ? 0.5 : 0.42, 0.24, 0.24, 0.08, "#ffffff", { seg: 16 });
    }
  }),
  ung: () => shape((b) => {
    for (const x of [-0.42, 0.42]) {
      b.ball(x, 0.2, 0.46, 0.39, "#ffc400", { ky: 0.66, kz: 1.4 });
      b.cyl(x, 0.45, 0.46, 0.27, 0.27, 0.4, "#ffc400", { seg: 18 });
      b.cyl(x, 0.66, 0.46, 0.3, 0.3, 0.07, "#e59c00", { seg: 18 });
    }
  }),
  aomua: () => shape((b) => {
    b.cyl(0, 0.82, 0, 0.93, 1.2, 0.85, "#3ec46d", { seg: 30, kz: 0.93 });
    b.torus(0, 1.24, 0, 0.9, 0.1, "#2a9d54", { rx: Math.PI / 2, ky: 0.93, seg: 36 });
    for (let i = 0; i < 2; i++) b.ball(0, 1.02 - i * 0.32, 1.0 + i * 0.07, 0.09, "#ffe27a", { glow: 0.3 });
  }),
  oche: () => shape((b) => {
    b.ball(0, 2.55, 0, 0.66, "#ff5d5d", { ky: 0.66 });
    b.cyl(0, 2.46, 0.05, 1.12, 1.18, 0.1, "#e04545", { seg: 34, rx: 0.08 });
    b.ball(0, 3.0, 0, 0.12, "#ffffff");
  }),
};

export function s3(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, G, -0.8, 1.75, 3.9, 1.6] : [-3.1, G, -0.8, 3.1, 2.75, 1.2], { yaw: 0, pitch: 0.24, lift: 0.08 }, true, { san: true, gon: true });
  ctx.bit.visible = false;
  const st = ctx.mem("s3", () => ({ on: [], done: false }));
  const S = tall ? 0.85 : 0.88;
  const at = tall ? [0, 0.62, -0.4] : [0, G + 0.035, 0]; /* đi ủng thì đế thấp hơn chân Bit: nâng để sàn không cắt ủng */
  if (tall) ctx.add(shape((b) => b.cyl(0, 0, 0, 1.05, 1.15, 0.3, "#c88a52", { seg: 30 })), 0, 0.47, -0.4);
  if (tall) ctx.add(shape((b) => b.cyl(0, 0, 0, 0.16, 0.2, 1.2, "#b07a46", { seg: 12 })), 0, -0.2, -0.45);
  const me = sceneBit(ctx, S);
  me.root.position.set(...at);
  /* mây và mưa */
  const cloudY = tall ? 3.55 : 2.4, cx = tall ? 0.9 : 1.5;
  ctx.add(shape((b) => { for (const [x, y, r] of [[-0.42, 0, 0.3], [0, 0.12, 0.42], [0.45, 0, 0.32]]) b.ball(x, y, 0, r, "#b9c6e8", { kz: 0.55, glow: 0.2 }); }), cx, cloudY, -0.7);
  const drops = [];
  for (let i = 0; i < 26; i++) {
    const d = ctx.add(shape((b) => b.ball(0, 0, 0, 0.035, "#4aa8ee", { ky: 2.4, glow: 0.4 })), ((i * 0.77) % 1 - 0.5) * (tall ? 3.3 : 5.6), 0, -0.75 + (i % 3) * 0.08);
    d.visible = false;
    drops.push(d);
  }
  let rain = false;
  ctx.tick((dt, t) => drops.forEach((d, i) => {
    d.visible = rain;
    d.position.y = cloudY - ((t * 2.2 + i * 0.37) % (cloudY - G));
  }));
  /* chỗ để đồ */
  const HOME = tall ? { tat: [-1.15, -0.55, 1.1], aomua: [1.15, -0.55, 1.1], oche: [-1.2, 0.85, 0.5], ung: [1.2, 0.85, 0.5] }
    : { tat: [-2.55, -0.25, 0.3], aomua: [-1.55, -0.25, 0.5], oche: [1.55, -0.25, 0.5], ung: [2.55, -0.25, 0.3] };
  for (const k in DO) {
    const [x, y, z] = HOME[k];
    ctx.add(shape((b) => b.cyl(0, 0, 0, 0.45, 0.5, 0.14, "#f2c48c", { seg: 22 })), x, y - 0.07, z);
    ctx.add(shape((b) => b.cyl(0, 0, 0, 0.09, 0.11, y - G - 0.1, "#c88a52", { seg: 8 })), x, (y + G - 0.1) / 2, z);
  }
  const objs = {}, worn = {};
  const wear = (k, big) => { worn[k] = WEAR[k](big); me.m.body.add(worn[k]); return worn[k]; };
  let busy = false;
  const live = (k) => {
    const o = objs[k];
    o.visible = true;
    o.position.set(...HOME[k]);
    ctx.touch.add({ key: k, obj: o, r: 0.45, off: [0, 0.45, 0], label: DO[k].label, bob: false, async drop(to) {
      if (to !== "bit" || busy || st.done) return false;
      busy = true;
      await put(k);
      busy = false;
    } });
  };
  async function put(k) {
    ctx.touch.off(k);
    objs[k].visible = false;
    ctx.sfx.clack(true);
    /* đi ủng rồi mới đi tất: tất trùm ngoài ủng, nhìn buồn cười, rồi cởi cả hai ra làm lại */
    if (k === "tat" && st.on.includes("ung")) {
      wear("tat", true);
      me.happy = true;
      ctx.sfx.meow();
      ctx.say("nguoc");
      await ctx.voiceDone();
      await ctx.sleep(700);
      if (!ctx.alive()) return;
      for (const x of ["tat", "ung"]) { worn[x].removeFromParent(); live(x); ctx.squash(objs[x], 0.3); }
      st.on.splice(st.on.indexOf("ung"), 1);
      me.happy = false;
      return;
    }
    st.on.push(k);
    wear(k);
    ctx.squash(me.root, 0.06);
    ctx.say(k);
    if (st.on.length < 4) return;
    await ctx.voiceDone();
    if (!ctx.alive()) return;
    finish();
    ctx.say("mua");
    await ctx.voiceDone();
    ctx.done();
  }
  function finish() {
    st.done = true;
    rain = true;
    me.happy = true;
  }
  for (const k in DO) {
    objs[k] = ctx.add(DO[k].make(), ...HOME[k]);
    objs[k].scale.setScalar(tall ? 0.95 : 0.9);
    if (st.on.includes(k)) { objs[k].visible = false; wear(k); }
    else live(k);
  }
  ctx.touch.add({ key: "bit", obj: me.root, r: 0.9, off: [0, 1.3, 0.6], label: "Bit", target: true, bob: false, tap: () => ctx.squash(me.root, 0.05) });
  if (st.on.length === 4) { finish(); ctx.done(); }
  ctx.say("s3");
  ctx.touch.hint(() => { const k = ["tat", "ung", "aomua", "oche"].find((x) => ctx.touch.get(x)); return !busy && !st.done && k && [k, "bit"]; });
}
