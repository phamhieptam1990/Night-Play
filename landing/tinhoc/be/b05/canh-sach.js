/* Cảnh 4: vuốt (hoặc chạm) lật trang truyện. Cảnh 5: kéo hình vào tranh, đặt đâu cũng được, kéo tiếp để dời. */
import { THREE, shape, group } from "../core/world.js";
import { table, sticker } from "../core/models-things.js";
import { flat } from "../core/models-more.js";
import { drawing, bitFace } from "../core/draw2d.js";

const paper = (paint) => (g, W, H) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, H); g.save(); g.translate(W * 0.08, H * 0.1); paint(g, W * 0.84, H * 0.8); g.restore(); };
const oval = (g, x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); };
const PAGES = [
  (g, W, H) => { bitFace(g, W, H, "#cfefff"); },
  (g, W, H) => drawing(g, W, H, 1),
  (g, W, H) => {
    g.fillStyle = "#d9f7df"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#3aa862"; g.fillRect(W * 0.47, H * 0.45, W * 0.06, H * 0.5);
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; oval(g, W / 2 + Math.cos(a) * W * 0.2, H * 0.4 + Math.sin(a) * W * 0.2, W * 0.15, W * 0.15, "#ff8fd0"); }
    oval(g, W / 2, H * 0.4, W * 0.13, W * 0.13, "#ffd23f");
  },
  (g, W, H) => {
    g.fillStyle = "#2f3a6e"; g.fillRect(0, 0, W, H);
    oval(g, W * 0.5, H * 0.58, W * 0.3, H * 0.18, "#ffd23f");
    g.fillStyle = "#35264a"; for (const x of [0.42, 0.56]) g.fillRect(W * x, H * 0.42, W * 0.06, H * 0.32);
    oval(g, W * 0.42, H * 0.36, W * 0.14, H * 0.1, "#dff4ff");
    g.strokeStyle = "#35264a"; g.lineWidth = W * 0.025; g.beginPath(); g.arc(W * 0.71, H * 0.57, W * 0.05, 0, Math.PI); g.stroke();
    g.fillStyle = "#fff"; g.font = `900 ${H * 0.13}px ui-rounded, system-ui`; g.fillText("z", W * 0.72, H * 0.3); g.fillText("Z", W * 0.82, H * 0.18);
  },
];

export function s4(ctx) {
  const tall = ctx.portrait, pw = tall ? 1.55 : 1.75, ph = tall ? 4.2 : 2.0;
  ctx.frame(tall ? [-1.68, -0.75, -0.5, 1.68, 4.8, 0.8] : [-2.5, -0.75, -0.5, 2.5, 2.4, 0.8], { yaw: 0, pitch: 0.2, lift: 0.14 }, true);
  ctx.add(table(tall ? 3.4 : 4.2, 1.4), 0, 0, 0.1);
  const y = 0.12 + ph / 2;
  ctx.add(shape((b) => { b.box(0, y, -0.14, pw * 2 + 0.22, ph + 0.2, 0.12, "#e8765a", { r: 0.05 }); b.box(0, y, -0.07, 0.07, ph + 0.06, 0.06, "#b9503a", { r: 0.02 }); }));
  const st = ctx.mem("s4", () => ({ at: 0 }));
  const page = (i, x, z) => { const p = flat(pw, ph, paper(PAGES[Math.max(0, i)]), 150); ctx.add(p, x, y, z); return p; };
  const left = page(st.at - 1 < 0 ? 0 : st.at - 1, -pw / 2, 0), right = page(st.at, pw / 2, 0);
  if (st.at === 0) left.redraw((g, W, H) => { g.fillStyle = "#fff3d0"; g.fillRect(0, 0, W, H); });
  /* trang đang lật xoay quanh gáy sách */
  const leaf = flat(pw, ph, paper(PAGES[st.at]), 150), pivot = group(leaf);
  leaf.material.side = THREE.DoubleSide;
  leaf.position.x = pw / 2;
  ctx.add(pivot, 0, y, 0.04);
  pivot.visible = false;
  const anchor = ctx.add(group(), pw / 2, y, 0.1);
  let busy = false, k = 0, x0 = null;
  const lift = () => { if (pivot.visible) return; leaf.redraw(paper(PAGES[st.at])); pivot.visible = true; right.redraw(paper(PAGES[Math.min(3, st.at + 1)])); };
  const turn = (v) => { k = v; pivot.rotation.y = -Math.PI * v; };
  async function flip() {
    if (busy || st.at >= 3) return;
    busy = true;
    lift();
    ctx.sfx.swoosh();
    const a = k;
    await ctx.tween(500, (t) => turn(a + (1 - a) * t));
    if (!ctx.alive()) return;
    left.redraw(paper(PAGES[st.at]));
    pivot.visible = false;
    turn(0);
    st.at++;
    ctx.say("trang" + st.at);
    ctx.bit.mood("wow", 800);
    busy = false;
    if (st.at === 3) { await ctx.voiceDone(); ctx.done(); }
  }
  ctx.touch.add({
    key: "trang", obj: anchor, r: pw * 0.42, box: [pw * 0.9, ph * 0.95], label: "Lật trang", bob: false, tap: flip,
    move(w) {
      if (busy || st.at >= 3) return;
      if (x0 === null) x0 = w.x;
      lift();
      turn(Math.max(0, Math.min(0.95, (x0 - w.x) / (pw * 1.6))));
    },
    moveEnd() {
      x0 = null;
      if (busy || st.at >= 3) return;
      if (k > 0.18) return void flip();
      const a = k;
      ctx.tween(250, (t) => turn(a * (1 - t))).then(() => { if (!ctx.alive() || busy) return; pivot.visible = false; right.redraw(paper(PAGES[st.at])); });
    },
  });
  ctx.say("s4");
  ctx.touch.hint(() => st.at < 3 && ["trang"]);
}

const HINH = [["star", "Ngôi sao"], ["heart", "Trái tim"], ["flower", "Bông hoa"], ["sun", "Mặt trời"]];
/* chỗ mặc định khi chạm-rồi-chạm bằng bàn phím hay điểm chạm trùng nhau */
const MACDINH = [[-0.3, 0.25], [0.3, -0.2], [-0.25, -0.25], [0.32, 0.27]];

export function s5(ctx) {
  const tall = ctx.portrait, bw = tall ? 3.0 : 4.2, bh = tall ? 3.55 : 1.95, by = tall ? 1.15 : 0.55;
  ctx.frame(tall ? [-1.68, -0.75, -0.6, 1.68, 4.95, 1.4] : [-2.6, -0.75, -0.6, 2.6, 2.6, 1.2], { yaw: 0, pitch: 0.18, lift: 0.12 }, true);
  const cy = by + bh / 2;
  const board = ctx.add(group(shape((b) => {
    b.box(0, 0, -0.08, bw + 0.24, bh + 0.24, 0.12, "#c88a52", { r: 0.05 });
    b.box(0, 0, -0.01, bw, bh, 0.04, "#cdeeff", { r: 0.015, glow: 0.7 });
    b.box(0, -bh * 0.36, 0.015, bw, bh * 0.28, 0.02, "#9fdc86", { r: 0.008, glow: 0.4 });
    for (const s of [-1, 1]) b.box(s * bw * 0.3, -bh / 2 - (by + 0.75) / 2, -0.12, 0.14, by + 0.75, 0.1, "#b07a46", { r: 0.03 });
  })), 0, cy, -0.2);
  ctx.add(table(tall ? 3.4 : 5.0, 0.9, 0.39, "#f2c48c"), 0, -0.18, 0.7);
  const st = ctx.mem("s5", () => ({ list: [] }));
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  const put = (d, n) => {
    const o = sticker(d.kind);
    o.position.set(d.x, cy + d.y, -0.1 + n * 0.004);
    ctx.add(o, o.position.x, o.position.y, o.position.z);
    ctx.touch.add({
      key: "dan" + n, obj: o, r: 0.32, label: "Hình đã dán " + (n + 1), bob: false, target: true, tap: () => ctx.squash(o, 0.3),
      move(w) { d.x = clamp(w.x, bw / 2 - 0.3); d.y = clamp(w.y - cy, bh / 2 - 0.3); o.position.set(d.x, cy + d.y, o.position.z); },
    });
    return o;
  };
  ctx.touch.add({ key: "bang", obj: board, r: 1.0, label: "Bức tranh", target: true, bob: false, under: true });
  st.list.forEach(put);
  const gap = tall ? 0.8 : 1.15;
  HINH.forEach(([kind, label], i) => {
    const s = ctx.add(sticker(kind), (i - 1.5) * gap, 0.15, 0.75);
    ctx.touch.add({
      key: kind, obj: s, r: 0.36, label: "Hình " + label.toLowerCase(),
      async drop(to, dragged) {
        if (to !== "bang" && !to.startsWith("dan")) return false;
        const n = st.list.length;
        if (n >= 12) return false;
        const tapped = ctx.touch.get(to)?.at, from = ctx.touch.screen(kind);
        const q = dragged ? [from.x, from.y] : tapped;
        let [x, y] = MACDINH[n % 4].map((v, k) => v * (k ? bh : bw));
        if (q) { const w = ctx.world.under(q[0], q[1], new THREE.Vector3(0, cy, -0.1)); if (w) { x = clamp(w.x, bw / 2 - 0.3); y = clamp(w.y - cy, bh / 2 - 0.3); } }
        /* chạm lại đúng chỗ cũ thì hình mới nhích sang bên, không chồng khít */
        for (let t = 0; t < 8 && st.list.some((o) => Math.hypot(o.x - x, o.y - y) < 0.55); t++) {
          x += 0.65;
          if (x > bw / 2 - 0.3) { x = -bw / 2 + 0.35; y = y > 0 ? y - 0.65 : y + 0.65; }
        }
        const d = { kind, x, y };
        st.list.push(d);
        const o = put(d, n);
        s.position.set(...ctx.touch.get(kind).home);
        s.scale.setScalar(0.1);
        ctx.tween(300, (k) => s.scale.setScalar(0.1 + 0.9 * k), ctx.ease.back);
        ctx.sfx.clack(true);
        ctx.squash(o, 0.35);
        ctx.bit.mood("happy", 900);
        if (n === 0) ctx.say("dan");
        if (st.list.length === 4) ctx.done();
      },
    });
  });
  ctx.say("s5");
  ctx.touch.hint(() => st.list.length < 4 && [HINH[st.list.length][0], "bang"]);
}
