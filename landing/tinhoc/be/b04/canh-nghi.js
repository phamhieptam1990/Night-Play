/* Cảnh 4: ra sân nghỉ. Cho Bit uống nước, rồi làm theo Bit: vươn vai, nghiêng người, nhảy. */
import { shape, group } from "../core/world.js";
import { cup, roundButton } from "../core/models-more.js";
import { starIcon } from "../core/draw2d.js";
import { sceneBit } from "../core/bit-canh.js";

const MOVES = ["vai", "nghieng", "nhay"];
function reset(m) {
  m.body.rotation.set(0, 0, 0);
  m.body.scale.y = 1;
  m.root.position.y = -0.75;
  m.flips.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * 0.12; f.position.set((i ? 1 : -1) * 0.9, 1.35, 0.05); });
}
const POSE = {
  vai(m, t) {
    const up = Math.min(1, ((t % 3) / 3) * 3);
    m.flips.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * (0.12 + up * 2.15); f.position.z = 0.05 + up * 0.55; f.position.y = 1.35 + up * 0.3; });
    m.body.scale.y = 1 + up * 0.12;
  },
  nghieng(m, t) {
    m.body.rotation.z = Math.sin(t * 2.2) * 0.42;
    m.flips.forEach((f, i) => (f.rotation.z = (i ? 1 : -1) * 0.5));
  },
  nhay(m, t) {
    const k = Math.abs(Math.sin(t * 4.2));
    m.root.position.y = -0.75 + k * 0.75;
    m.flips.forEach((f, i) => (f.rotation.z = (i ? 1 : -1) * (0.3 + k * 1.4)));
  },
};

export function s4(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.75, -0.8, 1.75, 3.2, 4.5] : [-3.0, -0.75, -0.8, 3.0, 2.3, 1.0], { yaw: 0, pitch: tall ? 0.52 : 0.2, lift: tall ? 0.08 : 0.14 }, true, { san: true });
  ctx.bit.visible = false;
  const st = ctx.mem("s4", () => ({ step: 0 }));
  const bit = sceneBit(ctx, tall ? 1.2 : 0.95);
  reset(bit.m);
  ctx.touch.add({ key: "bit", obj: bit.root, r: 0.9, off: [0, 1.4, 0], label: "Bit", bob: false, under: true,
    tap() { ctx.sfx.tick(); bit.happy = true; ctx.later(900, () => (bit.happy = false)); } });
  const cupAt = tall ? [-1.0, -0.2, 4.0] : [-2.2, -0.2, 0.4];
  ctx.add(group(shape((b) => b.cyl(0, -0.28, 0, 0.42, 0.5, 0.55, "#b98457", { seg: 16 }))), cupAt[0], -0.2, cupAt[2]);
  const c = ctx.add(cup(), ...cupAt);
  if (tall) c.scale.setScalar(1.3);
  let star = null, since = 0, busy = false;
  const starAt = tall ? [0.95, -0.15, 4.1] : [2.2, 0.2, 0.5];
  const begin = () => {
    const move = MOVES[st.step - 1];
    since = performance.now();
    bit.pose = (m, t) => POSE[move](m, t);
    ctx.say(move);
    if (star) return;
    star = ctx.add(roundButton(starIcon, "#ffb300", 0.48), ...starAt);
    ctx.touch.add({ key: "sao", obj: star, r: 0.55, label: "Em làm xong", tap: next });
  };
  async function next() {
    if (busy || performance.now() - since < 900) return;
    busy = true;
    ctx.sfx.win();
    ctx.burst();
    ctx.squash(star, 0.3);
    st.step++;
    reset(bit.m);
    bit.happy = true;
    await ctx.sleep(600);
    bit.happy = false;
    busy = false;
    if (st.step <= MOVES.length) return begin();
    finish();
  }
  async function finish() {
    bit.pose = null;
    reset(bit.m);
    bit.happy = true;
    ctx.touch.off("sao");
    if (star) star.visible = false;
    ctx.say("khoe");
    await ctx.voiceDone();
    ctx.done();
  }
  if (st.step === 0) {
    ctx.say("s4");
    ctx.touch.add({
      key: "coc", obj: c, r: 0.45, off: [0, 0.3, 0], label: "Cốc nước",
      async tap() {
        ctx.touch.off("coc");
        st.step = 1;
        ctx.say("nuoc");
        const beak = [0.05, -0.75 + 1.05 * bit.root.scale.x, 1.2 * bit.root.scale.x];
        await ctx.fly(c, beak, 600, 0.5);
        ctx.sfx.fizz();
        await ctx.tween(900, (k, raw) => { const a = Math.sin(raw * Math.PI); c.rotation.z = a * 0.9; bit.m.body.rotation.x = -a * 0.3; });
        bit.happy = true;
        await ctx.fly(c, cupAt, 500, 0.5);
        await ctx.voiceDone();
        bit.happy = false;
        if (ctx.alive()) begin();
      },
    });
  } else if (st.step <= MOVES.length) begin();
  else finish();
  ctx.touch.hint(() => (st.step === 0 ? ["coc"] : star && st.step <= MOVES.length && performance.now() - since > 3500 ? ["sao"] : null));
}
