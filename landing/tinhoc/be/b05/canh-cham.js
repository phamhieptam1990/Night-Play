/* Cảnh 1: chạm cho bong bóng nổ. Cảnh 2: kéo (hoặc chạm cá rồi chạm ao) đưa cá về ao. */
import { shape, group } from "../core/world.js";
import { bubble, fish, pond, flat } from "../core/models-more.js";
import { star } from "../core/draw2d.js";

const C = ["#4cb2fa", "#ff6fa5", "#8f7bf0", "#2fc48d", "#ffa63d"];

export function s1(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.6, -0.8, 1.75, 3.9, 0.6] : [-3.0, -0.6, -0.8, 3.0, 2.5, 0.6], { yaw: 0, pitch: 0.14, lift: 0.1 }, true);
  const AT = tall
    ? [[-1.05, 3.3, 0.52], [0.45, 3.45, 0.42], [1.1, 2.4, 0.55], [-0.25, 2.25, 0.46], [-1.15, 1.45, 0.45], [0.55, 1.25, 0.5], [-0.45, 0.3, 0.52], [1.05, 0.15, 0.44]]
    : [[-2.3, 1.7, 0.55], [-1.6, 0.35, 0.44], [-0.8, 1.85, 0.44], [-0.1, 0.65, 0.56], [0.75, 1.75, 0.5], [1.35, 0.35, 0.46], [2.3, 1.55, 0.54], [2.45, 0.2, 0.42]];
  const popped = ctx.mem("popped", () => new Set());
  const all = [];
  AT.forEach(([x, y, r], i) => {
    if (popped.has(i)) return;
    const gift = i % 3 === 1 ? flat(r, r, (g, W) => star(g, W / 2, W / 2, W * 0.45)) : null;
    const b = ctx.add(bubble(r, C[i % C.length], gift), x, y, 0);
    all.push({ b, i, x, y });
    ctx.touch.add({
      key: "bong" + i, obj: b, r, label: "Bong bóng " + (i + 1), bob: false,
      tap() {
        popped.add(i);
        ctx.touch.off("bong" + i);
        ctx.sfx.clack(true);
        const at = b.position.clone();
        for (let k = 0; k < 8; k++) {
          const d = ctx.add(group(shape((s) => s.ball(0, 0, 0, 0.07, C[i % C.length], { glow: 0.6 }))), at.x, at.y, at.z);
          const a = (k / 8) * Math.PI * 2;
          ctx.tween(420, (t) => { d.position.set(at.x + Math.cos(a) * r * 2 * t, at.y + Math.sin(a) * r * 2 * t, at.z); d.scale.setScalar(1 - t); }, ctx.ease.out)
            .then(() => d.removeFromParent());
        }
        b.removeFromParent();
        if (gift) { const s = ctx.add(flat(r * 1.3, r * 1.3, (g, W) => star(g, W / 2, W / 2, W * 0.45)), at.x, at.y, at.z); ctx.fly(s, [at.x, -0.5, 0.2], 1100, 0.6).then(() => s.removeFromParent()); }
        ctx.bit.mood(popped.size % 3 === 0 ? "happy" : "wow", 800);
        if (popped.size === AT.length) return ctx.done();
        if (gift) ctx.say("sao");
        else if (popped.size === 3 || popped.size === 6) ctx.say("nua");
      },
    });
  });
  ctx.tick((dt, t) => all.forEach(({ b, i, x, y }) => { b.position.x = x + Math.sin(t * 0.7 + i * 1.7) * 0.1; b.position.y = y + Math.sin(t * 1.1 + i) * 0.12; }));
  ctx.say("s1");
  ctx.touch.hint(() => { const k = AT.findIndex((_, i) => !popped.has(i)); return k >= 0 && ["bong" + k]; });
}

export function s2(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.7, -0.75, -2.6, 1.7, 0.4, 3.8] : [-3.0, -0.75, -1.4, 3.0, 0.9, 1.8], { yaw: 0, pitch: tall ? 0.92 : 0.6, lift: tall ? 0.04 : 0.14 }, true, { san: true });
  const P = tall ? [0, -0.75, -1.25] : [0, -0.75, -0.35];
  const rx = tall ? 1.45 : 1.6, rz = tall ? 1.05 : 0.9;
  const ao = ctx.add(pond(rx, rz), ...P);
  const START = tall
    ? [[-1.05, -0.75, 1.0], [0.95, -0.75, 1.6], [-0.85, -0.75, 2.9], [0.85, -0.75, 3.4]]
    : [[-2.4, -0.75, -0.3], [2.4, -0.75, -0.2], [-1.65, -0.75, 1.35], [1.65, -0.75, 1.35]];
  const inPond = ctx.mem("in", () => []);
  const fishes = START.map((at, i) => ctx.add(fish(["#ff9f2e", "#ff6f7f", "#a98bff", "#ffd23f"][i]), ...at));
  fishes.forEach((f) => f.scale.setScalar(1.15));
  const swim = new Set(inPond);
  ctx.tick((dt, t) => fishes.forEach((f, i) => {
    if (!swim.has(i)) { if (!inPond.includes(i)) f.rotation.z = Math.sin(t * 7 + i * 2) * 0.12; return; }
    const a = t * 0.7 + (i * Math.PI) / 2;
    f.position.set(P[0] + Math.cos(a) * rx * 0.62, P[1] + 0.02, P[2] + Math.sin(a) * rz * 0.58);
    f.rotation.set(0, Math.atan2(-Math.cos(a) * rz, -Math.sin(a) * rx), 0);
  }));
  ctx.touch.add({ key: "ao", obj: ao, r: 1.1, off: [0, 0.1, 0], label: "Ao nước", target: true, bob: false });
  fishes.forEach((f, i) => {
    if (inPond.includes(i)) return;
    ctx.touch.add({
      key: "ca" + i, obj: f, r: 0.42, off: [0, 0.26, 0], label: "Chú cá " + (i + 1),
      async drop(to) {
        if (to !== "ao") return false;
        ctx.touch.off("ca" + i);
        inPond.push(i);
        f.rotation.set(0, 0, 0);
        await ctx.fly(f, [P[0] + (i - 1.5) * 0.4, P[1], P[2]], 420, 0.8);
        if (!ctx.alive()) return;
        ctx.sfx.fizz();
        ctx.say("tom");
        ctx.bit.mood("happy", 900);
        swim.add(i);
        if (inPond.length === 4) { await ctx.voiceDone(); ctx.done(); }
      },
    });
  });
  ctx.say("s2");
  ctx.touch.hint(() => { const i = START.findIndex((_, k) => !inPond.includes(k)); return i >= 0 && ["ca" + i, "ao"]; });
}
