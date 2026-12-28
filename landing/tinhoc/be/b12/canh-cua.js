/* Cảnh 2: cửa tự mở nếu có người. Bé đưa bạn nhỏ, bà, gấu, bóng tới thảm trước cửa; chỉ người thì cửa mới mở. */
import { THREE, shape, group } from "../core/world.js";
import { person } from "../core/models-more.js";
import { teddy, ball } from "../core/models-things.js";
import { noi, the, front, G } from "./noi.js";
import { personArt, doorArt } from "./hinh.js";

const WHO = [
  { k: "ban", ten: "Bạn nhỏ", nguoi: true, size: 0.56, make: () => person("#ffc53d", "dad") },
  { k: "gau", ten: "Gấu bông", size: 0.6, make: () => teddy() },
  { k: "ba", ten: "Bà", nguoi: true, size: 0.68, make: () => person("#a98bff", "grandma") },
  { k: "bong", ten: "Quả bóng", size: 0.7, make: () => ball() },
];

/* mặt nhà có cửa trượt hai cánh; open(k) 0..1 */
function door(ctx, z) {
  ctx.add(shape((b) => {
    for (const s of [-1, 1]) b.box(s * 0.98, G + 1.0, 0, 0.5, 2.0, 0.24, "#ffb8a0", { r: 0.05 });
    b.box(0, G + 2.1, 0, 2.5, 0.34, 0.26, "#ffb8a0", { r: 0.06 });
    b.box(0, G + 2.33, 0, 2.8, 0.14, 0.45, "#ff6f61", { r: 0.05 });
    b.box(0, G + 0.97, -0.14, 1.46, 1.94, 0.03, "#ffd98a", { r: 0.01, glow: 0.7 });
  }), 0, 0, z);
  const leaf = (s) => {
    const g = group(shape((b) => {
      b.box(0, 0, 0, 0.72, 1.9, 0.08, "#4cb2fa", { r: 0.03 });
      b.box(0, 0.35, 0.05, 0.46, 0.7, 0.02, "#d6f1ff", { r: 0.01, glow: 0.35 });
      b.box(-s * 0.24, -0.15, 0.07, 0.07, 0.36, 0.05, "#ffc53d", { r: 0.02 });
    }));
    return ctx.add(g, s * 0.36, G + 0.97, z + 0.02);
  };
  const L = leaf(-1), R = leaf(1);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), new THREE.MeshBasicMaterial({ color: "#6b7396" }));
  ctx.add(eye, 0, G + 2.1, z + 0.17);
  return {
    open(k) {
      for (const [m, s] of [[L, -1], [R, 1]]) { m.scale.x = 1 - 0.82 * k; m.position.x = s * (0.36 + 0.3 * k); }
    },
    see(on) { eye.material.color.set(on ? "#2ee68a" : "#6b7396"); eye.scale.setScalar(on ? 1.35 : 1); },
  };
}

export function s2(ctx) {
  const tall = ctx.portrait;
  const box = tall ? [-1.9, G, -1.3, 1.9, 2.65, 2.75] : [-3.1, G, -1.3, 3.1, 2.55, 1.7];
  ctx.frame(box, { yaw: 0, pitch: tall ? 0.6 : 0.42, lift: 0 }, true, { san: true, gon: true });
  const st = ctx.mem("s2", () => ({ tried: new Set() }));
  const Z = -0.75, d = door(ctx, Z);
  /* biển luật: có người -> cửa mở */
  const sx = tall ? -1.45 : -1.9, sy = tall ? 1.95 : 1.4;
  if (tall) {
    the(ctx, personArt, -0.72, 2.35, Z, 0.6);
    the(ctx, doorArt, 0.72, 2.35, Z, 0.6, "#ff9f43");
    noi(ctx, [-0.4, 2.35, Z + 0.1], [0.4, 2.35, Z + 0.1], 4, 0);
  } else {
    the(ctx, personArt, sx - 0.45, sy, Z, 0.66);
    the(ctx, doorArt, -sx + 0.45, sy, Z, 0.66, "#ff9f43");
    noi(ctx, [sx - 0.1, sy, Z + 0.1], [-1.25, sy, Z + 0.1], 2, 0);
    noi(ctx, [1.25, sy, Z + 0.1], [-sx + 0.1, sy, Z + 0.1], 2, 0);
  }
  const link = noi(ctx, [0, G + 0.15, 0.15], [0, G + 2.0, Z + 0.35], 5, 0, true);
  link.set(false);
  const mat = ctx.add(group(shape((b) => {
    b.box(0, 0, 0, 1.3, 0.05, 0.8, "#3ec46d", { r: 0.02 });
    b.box(0, 0.035, 0, 1.0, 0.02, 0.54, "#a7e88f", { r: 0.008 });
  })), 0, G + 0.03, 0.15);
  ctx.touch.add({ key: "tham", obj: mat, r: 0.65, box: [1.3, 0.7], label: "Thảm trước cửa", target: true, bob: false });
  let busy = false;
  const need = () => st.tried.has("ban") && st.tried.has("ba") && (st.tried.has("gau") || st.tried.has("bong"));
  const xs = tall ? [-1.38, -0.46, 0.46, 1.38] : [-2.45, -1.3, 1.3, 2.45];
  WHO.forEach((w, i) => {
    const g = group(w.make());
    g.scale.setScalar(w.size);
    ctx.add(g, xs[i], G + 0.02, (tall ? 2.25 : 1.05));
    ctx.touch.add({ key: w.k, obj: g, r: 0.45, off: [0, 0.75, 0], label: w.ten, bob: false, async drop(to) {
      if (busy || to !== "tham") return false;
      busy = true;
      const home = [xs[i], G + 0.02, (tall ? 2.25 : 1.05)];
      st.tried.add(w.k);
      await ctx.fly(g, [0, G + 0.06, 0.15], 420, 0.5);
      if (!ctx.alive()) return;
      if (w.nguoi) {
        ctx.say("nguoi");
        d.see(true);
        await link.run();
        if (!ctx.alive()) return;
        ctx.sfx.swoosh();
        await ctx.tween(500, (k) => d.open(k));
        await ctx.fly(g, [0, G + 0.02, Z - 0.02], 800, 0.12);
        g.visible = false;
        await ctx.tween(500, (k) => d.open(1 - k));
        d.see(false);
        link.set(false);
        await ctx.voiceDone();
        await ctx.sleep(300);
        if (!ctx.alive()) return;
        g.position.set(...home);
        g.visible = true;
        ctx.squash(g, 0.25);
      } else {
        ctx.say(w.k);
        ctx.bit.mood("wow", 1400);
        if (w.k === "bong") {
          ctx.sfx.meow();
          await ctx.fly(g, [0, G + 0.06, 0.15], 700, 0.9);
        } else await ctx.tween(800, (k, raw) => (g.rotation.z = Math.sin(raw * Math.PI * 4) * (1 - raw) * 0.5));
        await ctx.voiceDone();
        if (!ctx.alive()) return;
        await ctx.fly(g, home, 500, 0.6);
      }
      if (!ctx.alive()) return;
      busy = false;
      if (need()) ctx.done();
    } });
  });
  if (need()) ctx.done();
  ctx.say("s2");
  ctx.touch.hint(() => !busy && !need() && [!st.tried.has("ban") ? "ban" : !st.tried.has("gau") && !st.tried.has("bong") ? "gau" : "ba", "tham"]);
}
