/* Cảnh 3: đưa từng món lên bệ sáng. Món có máy tính thì thức dậy và hoạt động; món không có chỉ làm trò của nó. */
import { shape, panel, group } from "../core/world.js";
import { watch, vacuum, washer, ball, block, table } from "../core/models-things.js";
import { love, clock } from "../core/draw2d.js";
import { icon } from "../../luot/core/kit-nha-may.js";

export function s3(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.65, -0.3, -2.3, 1.65, 2.7, 2.1] : [-2.3, -0.3, -1.5, 2.3, 1.9, 1.9], { yaw: 0, pitch: 0.56, lift: 0.22 }, true);
  ctx.add(table(tall ? 3.6 : 4.9, tall ? 4.8 : 4), 0, 0, 0);
  const BACK = tall ? { y: 0.8, z: -1.55 } : { y: 0.4, z: -1.05 };
  ctx.add(shape((b) => b.box(0, BACK.y / 2, 0, tall ? 3.4 : 4.6, BACK.y, 1.1, "#f6cf9a", { r: 0.1 })), 0, 0, BACK.z);
  /* bệ sáng */
  const pad = group(shape((b) => {
    b.cyl(0, 0.05, 0, 0.85, 0.92, 0.1, "#ffd54a", { seg: 34, glow: 0.35 });
    b.cyl(0, 0.11, 0, 0.66, 0.66, 0.03, "#fff6c9", { seg: 34, glow: 0.5 });
  }));
  const mark = panel(0.8, 0.8, (g, W) => {
    g.strokeStyle = "#c98a00"; g.lineWidth = W * 0.07; g.lineJoin = "round";
    g.strokeRect(W * 0.26, W * 0.26, W * 0.48, W * 0.48);
    for (let i = 0; i < 3; i++) for (const [a, b, c, d] of [[0.36, 0.1, 0, 0.16], [0.36, 0.74, 0, 0.16], [0.1, 0.36, 0.16, 0], [0.74, 0.36, 0.16, 0]]) {
      g.beginPath(); g.moveTo(W * (a + (c ? 0 : i * 0.14)), W * (b + (d ? 0 : i * 0.14)));
      g.lineTo(W * (a + (c ? 0 : i * 0.14) + c), W * (b + (d ? 0 : i * 0.14) + d)); g.stroke();
    }
    icon(g, "bulb", W / 2, W / 2, W * 0.3, "#c98a00");
  }, { px: 160 });
  mark.rotation.x = -Math.PI / 2;
  mark.position.y = 0.14;
  pad.add(mark);
  const PZ = tall ? 1.45 : 1.3;
  ctx.add(pad, 0, 0, PZ);

  const THINGS = {
    maygiat: { o: washer(), at: tall ? [-0.85, 0.8, -1.55] : [-1.55, 0.4, -1.05], s: 0.86, r: 0.72, y: 0.75, label: "Máy giặt", pc: true },
    bong: { o: ball(), at: tall ? [0.1, 0, -0.5] : [0, 0.4, -1.0], s: 1, r: 0.5, y: 0.42, label: "Quả bóng" },
    hutbui: { o: vacuum(), at: tall ? [0.85, 0.8, -1.5] : [1.5, 0.4, -0.95], s: 0.86, r: 0.66, y: 0.25, label: "Robot hút bụi", pc: true },
    dongho: { o: watch(), at: tall ? [-1.05, 0, 0.2] : [-1.7, 0, 0.65], s: 0.9, r: 0.55, y: 0.55, label: "Đồng hồ", pc: true },
    khoi: { o: block(), at: tall ? [1.15, 0, 0.2] : [1.7, 0, 0.7], s: 0.95, r: 0.52, y: 0.4, label: "Khối gỗ" },
  };
  THINGS.dongho.o.userData.show(clock);
  const awake = ctx.mem("awake", () => new Set());
  ctx.say("s3");
  ctx.touch.add({ key: "be", obj: pad, label: "Bệ sáng đánh thức", r: 0.75, off: [0, 0.3, 0], target: true, bob: false });
  for (const key in THINGS) {
    const t = THINGS[key], o = t.o;
    o.scale.setScalar(t.s);
    ctx.add(o, ...t.at);
    if (awake.has(key)) { wake(ctx, key, o, true); continue; }
    const it = ctx.touch.add({
      key, obj: o, r: t.r, off: [0, t.y, 0], label: t.label,
      async drop(to) {
        if (to !== "be") return false;
        ctx.touch.rest();
        await ctx.fly(o, [0, 0.14, PZ], 380, 0.5);
        if (!ctx.alive()) return;
        ctx.say(key);
        if (!t.pc) {
          if (key === "bong") {
            ctx.sfx.meow();
            await ctx.tween(1300, (k, raw) => (o.position.y = 0.14 + Math.abs(Math.sin(raw * Math.PI * 3)) * (1 - raw) * 1.3), (k) => k);
          } else {
            ctx.sfx.clack(false);
            await ctx.tween(900, (k, raw) => (o.rotation.z = Math.sin(raw * Math.PI * 4) * (1 - raw) * 0.3), (k) => k);
          }
          ctx.bit.mood("happy");
          await ctx.sleep(300);
          return ctx.fly(o, it.home, 500, 0.8);
        }
        ctx.touch.off(key);
        awake.add(key);
        ctx.sfx.power();
        ctx.bit.mood("wow", 1200);
        wake(ctx, key, o);
        await ctx.sleep(2000);
        await ctx.fly(o, t.at, 600, 0.8);
        if (awake.size === 3) ctx.done();
      },
    });
  }
  ctx.touch.hint(() => { const k = ["dongho", "hutbui", "maygiat"].find((x) => ctx.touch.get(x)); return k && [k, "be"]; });
}

/* still: dựng lại sau khi xoay máy, chỉ giữ trạng thái đã thức */
function wake(ctx, key, o, still) {
  if (key === "dongho") {
    o.userData.show(love);
    return still || ctx.squash(o, 0.25, 900);
  }
  if (key === "maygiat") {
    o.userData.lamp.material.color.set("#27e06a");
    return ctx.tick((dt) => (o.userData.drum.rotation.z += dt * 5));
  }
  let spin = 0;
  ctx.tick((dt) => o.userData.brushes.forEach((b) => (b.rotation.y += dt * 12)));
  if (still) return;
  ctx.tween(1700, (k, raw) => {
    spin = raw * Math.PI * 2;
    o.position.x = Math.sin(spin) * 0.7;
    o.rotation.y = Math.cos(spin) * 1.2 * (1 - raw * raw);
  }, (k) => k);
}
