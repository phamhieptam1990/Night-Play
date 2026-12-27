/* Ghép máy tính vào chỗ có bóng mờ (cảnh 2), và lắp máy cho bạn gấu với màu tự chọn (cảnh 5). */
import { THREE, shape, group, ghostColor } from "../core/world.js";
import { monitor, tower, keyboard, mouse, CASE } from "../core/models-pc.js";
import { teddy, table } from "../core/models-things.js";
import { smile, love } from "../core/draw2d.js";

const MAKE = { manhinh: monitor, banphim: keyboard, chuot: mouse, thanmay: tower };
const NAME = { manhinh: "Màn hình", banphim: "Bàn phím", chuot: "Chuột", thanmay: "Thân máy" };
const HIT = { manhinh: [0.75, 0.8], banphim: [0.62, 0.2], chuot: [0.45, 0.2], thanmay: [0.55, 0.65] };

/* bóng mờ: cùng hình, chất liệu trắng trong */
function ghost(kind, mat) {
  const g = MAKE[kind]();
  g.traverse((o) => { if (o.isMesh) { o.material = mat; o.renderOrder = 3; } });
  return g;
}
/* spot: { khoá: [x,y,z,cỡ] }, start: { khoá: [x,y,z] } */
function assemble(ctx, spot, start, color, onAll, onOne) {
  const mat = new THREE.MeshBasicMaterial({ color: ghostColor(), transparent: true, opacity: 0.3, depthWrite: false });
  const parts = {}, ghosts = {}, placed = ctx.mem("placed", () => new Set());
  for (const key in MAKE) {
    const [x, y, z, s] = spot[key];
    ghosts[key] = ghost(key, mat);
    ghosts[key].scale.setScalar(s);
    ctx.add(ghosts[key], x, y, z);
    ctx.touch.add({ key: "o-" + key, obj: ghosts[key], r: HIT[key][0], off: [0, HIT[key][1], 0], label: "Chỗ đặt " + NAME[key].toLowerCase(), target: true, bob: false });
  }
  const make = (key, at, s) => {
    const p = MAKE[key](color());
    p.scale.setScalar(s);
    ctx.add(p, ...at);
    parts[key] = p;
    return p;
  };
  const touchPart = (key) => ctx.touch.add({
    key, obj: parts[key], r: HIT[key][0] * 0.85, off: [0, HIT[key][1], 0], label: NAME[key],
    async drop(to) {
      if (to !== "o-" + key) {
        if (!to.startsWith("o-")) return false;
        const g = ghosts[to.slice(2)];
        ctx.say("khongvua");
        ctx.bit.mood("wow", 900);
        ctx.tween(600, (k, raw) => (g.rotation.z = Math.sin(raw * 28) * (1 - raw) * 0.22), (k) => k);
        return false;
      }
      ctx.touch.off(key);
      ctx.touch.off("o-" + key);
      placed.add(key);
      const [x, y, z, s] = spot[key], p = parts[key];
      const from = p.scale.x;
      ctx.tween(380, (k) => p.scale.setScalar(from + (s - from) * k));
      await ctx.fly(p, [x, y, z], 380, 0.4);
      if (!ctx.alive()) return;
      ghosts[key].visible = false;
      ctx.sfx.power();
      ctx.squash(p, 0.18);
      p.userData.show?.(smile);
      p.userData.power?.(true);
      onOne(key, parts);
      if (placed.size === 4) onAll(parts);
    },
  });
  for (const key in MAKE) {
    if (!placed.has(key)) { make(key, start[key], spot[key][3] * 0.78); touchPart(key); continue; }
    const [x, y, z, s] = spot[key], p = make(key, [x, y, z], s);
    ghosts[key].visible = false;
    ctx.touch.off("o-" + key);
    p.userData.show?.(smile);
    p.userData.power?.(true);
  }
  ctx.touch.hint(() => { const k = Object.keys(MAKE).find((x) => !placed.has(x)); return k && ctx.touch.get(k) && [k, "o-" + k]; });
  return {
    repaint() {
      for (const key in parts) {
        const old = parts[key], s = old.scale.x, at = old.position.toArray();
        ctx.touch.off(key);
        old.removeFromParent();
        const p = make(key, at, s);
        if (placed.has(key)) { p.userData.show?.(smile); p.userData.power?.(true); ctx.squash(p, 0.14); }
        else touchPart(key);
      }
    },
  };
}

export function s2(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.4, -1.7, 1.75, 2.5, 3.0] : [-2.6, -0.4, -1.3, 2.6, 1.9, 2.3], { yaw: 0, pitch: 0.55, lift: 0.22 }, true);
  ctx.add(table(tall ? 3.6 : 4.6, 2.7), 0, 0, tall ? -0.3 : -0.1);
  ctx.add(table(tall ? 3.6 : 5.3, tall ? 2.0 : 1.2, 0.05, "#c9e8ff"), 0, -0.52, tall ? 2.0 : 1.9);
  const spot = tall
    ? { manhinh: [-0.45, 0, -1.0, 0.95], thanmay: [1.15, 0, -0.95, 0.9], banphim: [-0.45, 0, 0.45, 0.9], chuot: [1.05, 0, 0.5, 1] }
    : { manhinh: [-0.6, 0, -0.75, 0.92], thanmay: [1.1, 0, -0.7, 0.85], banphim: [-0.6, 0, 0.55, 0.88], chuot: [0.9, 0, 0.6, 0.95] };
  const start = tall
    ? { thanmay: [-1.15, -0.52, 1.45], manhinh: [0.7, -0.52, 1.5], chuot: [-1.1, -0.52, 2.65], banphim: [0.55, -0.52, 2.65] }
    : { banphim: [-1.9, -0.52, 1.9], thanmay: [-0.5, -0.52, 1.75], chuot: [0.65, -0.52, 1.9], manhinh: [1.9, -0.52, 1.85] };
  ctx.say("s2");
  assemble(ctx, spot, start, () => CASE.grey, async () => { await ctx.sleep(500); ctx.done(); }, () => { ctx.say("lap1"); ctx.bit.mood("happy", 900); });
}

export function s5(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.75, -0.5, -1.9, 1.75, 2.4, 4.15] : [-2.8, -0.55, -1.5, 2.8, 2.5, 2.5], { yaw: 0, pitch: 0.55, lift: 0.22 }, true);
  ctx.add(table(tall ? 3.6 : 4.4, 2.7), tall ? 0 : 0.35, 0, -0.2);
  ctx.add(table(tall ? 3.6 : 5.6, tall ? 2.9 : 1.2, 0.05, "#c9e8ff"), 0, -0.52, tall ? 2.45 : 1.85);
  const gau = teddy();
  gau.scale.setScalar(tall ? 0.9 : 1);
  ctx.add(gau, ...(tall ? [-1.15, 0, -1.15] : [-2.45, -0.75, 0.3]));
  ctx.touch.add({ key: "gau", obj: gau, r: 0.6, off: [0, 0.8, 0], label: "Bạn gấu", tap() { ctx.sfx.meow(); ctx.squash(gau, 0.2); } });
  const spot = tall
    ? { manhinh: [0.05, 0, -0.95, 0.9], thanmay: [1.25, 0, -0.9, 0.8], banphim: [-0.25, 0, 0.45, 0.88], chuot: [1.15, 0, 0.45, 0.95] }
    : { manhinh: [-0.35, 0, -0.75, 0.9], thanmay: [1.55, 0, -0.7, 0.85], banphim: [-0.35, 0, 0.45, 0.85], chuot: [1.45, 0, 0.5, 0.95] };
  const start = tall
    ? { chuot: [-1.15, -0.52, 1.5], manhinh: [0.15, -0.52, 1.5], thanmay: [1.25, -0.52, 1.45], banphim: [-0.2, -0.52, 2.5] }
    : { banphim: [-1.9, -0.52, 1.85], thanmay: [-0.5, -0.52, 1.75], chuot: [0.7, -0.52, 1.85], manhinh: [2.0, -0.52, 1.8] };
  let color = ctx.keep.color || CASE.blue;
  ctx.say("s5");
  const asm = assemble(ctx, spot, start, () => color, async (parts) => {
    ctx.touch.hint(null);
    await ctx.sleep(400);
    parts.manhinh.userData.show(love);
    ctx.say("gauvui");
    for (let i = 0; i < 3; i++) ctx.later(i * 420, () => { ctx.sfx.clack(true); ctx.tween(380, (k, raw) => (gau.position.y = (tall ? 0 : -0.75) + Math.sin(Math.PI * raw) * 0.35)); });
    await ctx.sleep(1600);
    ctx.done();
  }, () => ctx.bit.mood("happy", 900));
  [CASE.blue, CASE.red, CASE.green, CASE.yellow].forEach((c, i) => {
    const d = group(shape((b) => { b.ball(0, 0, 0, 0.36, c, { ky: 0.8, seg: 24 }); b.ball(-0.11, 0.17, 0.18, 0.07, "#fff", { glow: 1 }); }));
    ctx.add(d, ...(tall ? [-1.2 + i * 0.8, -0.45, 3.85] : [-0.9 + i * 1.1, 1.95, -1.4]));
    ctx.touch.add({ key: "mau" + i, obj: d, r: 0.25, bob: false, label: "Màu " + ["xanh dương", "đỏ", "xanh lá", "vàng"][i],
      tap() { color = ctx.keep.color = c; asm.repaint(); ctx.say("mau"); ctx.sfx.clack(true); ctx.squash(d, 0.3); } });
  });
}
