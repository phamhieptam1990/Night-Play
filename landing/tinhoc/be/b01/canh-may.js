/* Cảnh 1: chạm từng đồ, máy sáng màn và vẫy, gấu lăn. Cảnh 2: đưa Bit vào từng máy. */
import { buildDesk, HOT } from "./ban.js";
import { bitFace, smile } from "../core/draw2d.js";
import { panel, group } from "../core/world.js";

const wave = (ctx, o) => ctx.tween(900, (k, raw) => (o.rotation.z = Math.sin(raw * Math.PI * 5) * (1 - raw) * 0.16), (k) => k);
const tumble = (ctx, o) => ctx.tween(1200, (k, raw) => {
  o.rotation.z = -Math.sin(Math.min(1, raw * 1.15) * Math.PI) * 1.45;
}, (k) => k);

export function s1(ctx) {
  const { may } = buildDesk(ctx), lit = ctx.mem("lit", () => new Set());
  ctx.say("s1");
  for (const key in may) {
    ctx.touch.add({
      key, obj: may[key], ...HOT[key],
      tap() {
        ctx.say(key);
        if (key === "gau") { ctx.sfx.meow(); ctx.bit.mood("happy"); return tumble(ctx, may.gau); }
        may[key].userData.show(smile);
        ctx.sfx.power();
        wave(ctx, may[key]);
        ctx.bit.mood("wow", 900);
        ctx.touch.get(key).bob = false;
        may[key].scale.copy(ctx.touch.get(key).base);
        lit.add(key);
        if (lit.size === 4) ctx.voiceDone().then(() => ctx.done());
      },
    });
  }
  lit.forEach((key) => { may[key].userData.show(smile); ctx.touch.get(key).bob = false; });
  ctx.touch.hint(() => { const k = ["maytinhban", "laptop", "maybang", "dienthoai"].find((x) => !lit.has(x)); return k && [k]; });
}

function token() {
  const p = panel(0.95, 0.95, (g, W, H) => {
    g.save();
    g.beginPath(); g.arc(W / 2, H / 2, W * 0.47, 0, 7); g.clip();
    bitFace(g, W, H);
    g.restore();
    g.strokeStyle = "#fff"; g.lineWidth = W * 0.06;
    g.beginPath(); g.arc(W / 2, H / 2, W * 0.46, 0, 7); g.stroke();
  }, { px: 190 });
  p.material.depthTest = false;
  p.renderOrder = 6;
  return group(p);
}

export function s2(ctx) {
  const { may, bit: home } = buildDesk(ctx), seen = ctx.mem("seen", () => new Set());
  let inside = ctx.keep.inside || "";
  const tk = ctx.add(token(), ...home);
  ctx.say("s2");
  const KEYS = ["maytinhban", "laptop", "maybang", "dienthoai"];
  for (const key of [...KEYS, "gau"]) ctx.touch.add({ key, obj: may[key], ...HOT[key], target: true, bob: false, tap() { if (key === "gau") tumble(ctx, may.gau); } });
  ctx.touch.add({
    key: "bit", obj: tk, label: "Bit, đưa vào một máy", r: 0.5,
    async drop(to) {
      if (!tk.visible) return true;
      if (to === "gau") { ctx.say("quagau"); tumble(ctx, may.gau); ctx.bit.mood("happy"); return false; }
      if (!KEYS.includes(to)) return false;
      const m = may[to], p = m.position, first = !seen.has(to);
      await ctx.tween(450, (k) => {
        tk.position.lerp(p.clone().setY(p.y + 0.7), k);
        tk.scale.setScalar(1 - 0.85 * k);
      });
      if (!ctx.alive()) return;
      tk.visible = false;
      if (inside) may[inside].userData.show(smile);
      inside = ctx.keep.inside = to;
      seen.add(to);
      m.userData.show((g, W, H) => bitFace(g, W, H, "#7fe3ff", true));
      ctx.sfx.power();
      ctx.squash(m, 0.16);
      ctx.bit.cheer();
      if (seen.size >= 3 && first) { ctx.done(); }
      else ctx.say(seen.size < 2 ? "qua1" : "qua2");
      await ctx.sleep(900);
      tk.position.set(...home);
      tk.visible = true;
      ctx.tween(350, (k) => tk.scale.setScalar(0.15 + 0.85 * k), ctx.ease.back);
      ctx.sfx.swoosh();
    },
  });
  seen.forEach((k) => may[k].userData.show(k === inside ? (g, W, H) => bitFace(g, W, H, "#7fe3ff", true) : smile));
  ctx.touch.hint(() => tk.visible && ["bit", KEYS.find((k) => !seen.has(k)) || "laptop"]);
}
