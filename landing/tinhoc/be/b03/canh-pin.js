/* Cảnh 4: máy sắp hết pin, bé GỌI người lớn (không tự làm). Người lớn mang máy đi sạc rồi trả lại. Ba lần, ba máy. */
import { tablet, phone, laptop, CASE } from "../core/models-pc.js";
import { teddy, table } from "../core/models-things.js";
import { person } from "../core/models-more.js";
import { battery, smile } from "../core/draw2d.js";

const MAY = [[tablet, CASE.yellow, 1], [phone, CASE.red, 1.05], [laptop, CASE.blue, 0.95]];
const NGUOI = [["me", "#ff7a85", "mom", "Mẹ"], ["bo", "#4cb2fa", "dad", "Bố"], ["ba", "#a98bff", "grandma", "Bà"]];

export function s4(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.7, -0.75, -2.2, 1.7, 3.0, 3.4] : [-2.9, -0.75, -0.9, 2.9, 2.2, 1.4], { yaw: 0, pitch: tall ? 0.55 : 0.3, lift: tall ? 0.1 : 0.24 }, true);
  const st = ctx.mem("s4", () => ({ round: 0 }));
  const stand = tall ? [0, 0.7, -1.4] : [0, 0, -0.2];
  ctx.add(table(1.9, 1.3, stand[1] + 0.57), stand[0], stand[1], stand[2]);
  let may = null, busy = false;
  const make = () => {
    const [f, c, s] = MAY[Math.min(st.round, 2)];
    const m = ctx.add(f(c), ...stand);
    m.scale.setScalar(s * (tall ? 1.3 : 1.05));
    ctx.touch.off("may");
    ctx.touch.add({ key: "may", obj: m, r: 0.6, off: [0, 0.6, 0], label: "Chiếc máy", bob: false, tap: () => ctx.squash(m, 0.15) });
    return m;
  };
  may = make();
  may.userData.show((g, W, H) => (st.round >= 3 ? smile(g, W, H) : battery(g, W, H, 0.12)));
  if (st.round < 3) ctx.bit.mood("sleepy", 600000);
  const X = tall ? [[-1.15, -0.75, 0.6], [0.1, -0.75, 2.8], [1.15, -0.75, 0.8]] : [[-2.65, -0.75, 0], [-1.3, -0.75, 0.75], [1.3, -0.75, 0.75]];
  const gauAt = tall ? [-1.35, -0.75, 3.1] : [2.65, -0.75, 0];
  NGUOI.forEach(([key, shirt, hair, label], i) => {
    const p = ctx.add(person(shirt, hair), ...X[i]);
    ctx.touch.add({ key, obj: p, r: 0.55, off: [0, 0.95, 0], label: "Gọi " + label.toLowerCase(), tap: () => call(key, p, X[i]) });
  });
  const gau = ctx.add(teddy(), ...gauAt);
  gau.scale.setScalar(0.85);
  ctx.touch.add({
    key: "gau", obj: gau, r: 0.5, off: [0, 0.8, 0], label: "Gấu bông",
    tap() {
      if (busy) return;
      ctx.say("gau");
      ctx.sfx.meow();
      ctx.tween(900, (k, raw) => { gau.position.y = gauAt[1] + Math.abs(Math.sin(raw * Math.PI * 2)) * 0.5; }, (k) => k);
    },
  });
  async function call(key, p, home) {
    if (busy || st.round >= 3) return;
    busy = true;
    ctx.say(key);
    ctx.sfx.swoosh();
    const near = [stand[0] + (tall ? 0.95 : 1.05) * Math.sign(home[0] || 1), home[1], stand[2] + 0.45];
    await ctx.fly(p, near, 700, 0.35);
    await ctx.sleep(500);
    /* người lớn mang máy đi sạc (ở ngoài cảnh) */
    const out = Math.sign(near[0]) * 6;
    await Promise.all([ctx.fly(p, [out, home[1], near[2]], 800, 0.2), ctx.fly(may, [out - Math.sign(out) * 0.5, stand[1] + 0.2, near[2]], 800, 0.2)]);
    if (!ctx.alive()) return;
    await ctx.sleep(500);
    may.userData.show((g, W, H) => battery(g, W, H, 1));
    await Promise.all([ctx.fly(p, near, 800, 0.2), ctx.fly(may, stand, 800, 0.2)]);
    if (!ctx.alive()) return;
    ctx.sfx.power();
    ctx.squash(may, 0.15);
    ctx.bit.cheer();
    ctx.say("day");
    st.round++;
    await ctx.fly(p, home, 700, 0.35);
    await ctx.voiceDone();
    if (st.round >= 3) return ctx.done();
    await ctx.tween(350, (k) => may.scale.setScalar(may.scale.x * (1 - k) + 0.01));
    if (!ctx.alive()) return;
    may.removeFromParent();
    may = make();
    may.userData.show((g, W, H) => battery(g, W, H, 0.12));
    ctx.squash(may, 0.2);
    ctx.bit.mood("sleepy", 600000);
    ctx.say("them");
    busy = false;
  }
  ctx.say("s4");
  ctx.touch.hint(() => !busy && st.round < 3 && ["me"]);
}
