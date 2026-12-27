/* Cảnh 4: chọn máy cho từng việc (máy nào cũng được, cách làm khác nhau). Cảnh 5: trang trí máy của em. */
import { shape, group, panel } from "../core/world.js";
import { desktop, tablet, phone, CASE } from "../core/models-pc.js";
import { photo, palette, clapper, table, sticker } from "../core/models-things.js";
import { grandma, drawing, film, smile } from "../core/draw2d.js";

export function s4(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.65, -0.3, -2.2, 1.65, 3.2, 1.6] : [-2.3, -0.3, -1.4, 2.3, 2.2, 1.6], { yaw: 0, pitch: 0.44, lift: 0.3 }, true);
  ctx.add(table(tall ? 3.6 : 4.9, tall ? 3.8 : 3.2), 0, 0, tall ? -0.2 : 0);
  const step = (w, h, z) => ctx.add(shape((b) => b.box(0, h / 2, 0, w, h, 1.2, "#f6cf9a", { r: 0.1 })), 0, 0, z);
  if (tall) { step(3.4, 1.45, -1.5); step(3.4, 0.55, -0.25); } else step(4.6, 0.6, -0.85);
  const may = { ban: desktop(CASE.grey), bang: tablet(CASE.green), dt: phone(CASE.red) };
  may.ban.scale.setScalar(0.94); may.bang.scale.setScalar(0.92);
  ctx.add(may.ban, ...(tall ? [0, 1.45, -1.5] : [-1.25, 0.6, -0.85]));
  ctx.add(may.bang, ...(tall ? [-0.75, 0.55, -0.15] : [0.5, 0.6, -0.8]));
  ctx.add(may.dt, ...(tall ? [0.8, 0.55, -0.1] : [1.75, 0.6, -0.75]));
  const HOT = { ban: [0.85, 0.7, "Máy tính để bàn"], bang: [0.62, 0.74, "Máy tính bảng"], dt: [0.55, 0.63, "Điện thoại"] };
  const showing = ctx.mem("showing", () => ({})), used = ctx.mem("used", () => new Set());
  for (const k in may) {
    may[k].userData.show(smile);
    ctx.touch.add({ key: k, obj: may[k], r: HOT[k][0], off: [0, HOT[k][1], 0], label: HOT[k][2], target: true, bob: false, tap: () => ctx.squash(may[k]) });
  }
  const JOBS = {
    ba: { o: photo(grandma), x: -1.55, label: "Gọi bà", play: () => grandma },
    ve: { o: palette(), x: 0, label: "Vẽ tranh", play: () => drawing },
    phim: { o: clapper(), x: 1.55, label: "Xem phim", play: () => film },
  };
  let t = 0, acc = 0;
  ctx.tick((dt) => {
    t += dt; acc += dt;
    if (acc < 0.09) return;
    acc = 0;
    for (const k in showing) {
      const s = showing[k];
      if (s.job === "phim") may[k].userData.show((g, W, H) => film(g, W, H, t));
      else if (s.job === "ve" && s.part < 1) { s.part = Math.min(1, s.part + 0.06); may[k].userData.show((g, W, H) => drawing(g, W, H, s.part)); }
    }
  });
  ctx.say("s4");
    for (const k in showing) may[k].userData.show(showing[k].job === "ba" ? grandma : JOBS[showing[k].job].play());
  for (const key in JOBS) {
    const j = JOBS[key];
    if (used.has(key)) continue;
    ctx.add(j.o, j.x * (tall ? 0.72 : 1), 0, 1.0);
    ctx.touch.add({
      key, obj: j.o, r: 0.55, off: [0, 0.5, 0], label: j.label,
      async drop(to) {
        const m = may[to];
        if (!m) return false;
        ctx.touch.off(key);
        showing[to] = { job: key, part: 0.05 };
        used.add(key);
        const goal = m.position.clone().setY(m.position.y + 0.7);
        await ctx.tween(480, (k) => { j.o.position.lerp(goal, k); j.o.scale.setScalar(1 - 0.9 * k); });
        if (!ctx.alive()) return;
        j.o.visible = false;
        m.userData.show(key === "ba" ? grandma : j.play());
        ctx.sfx.power();
        ctx.squash(m, 0.18);
        ctx.say({ ban: "banban", bang: "banbang", dt: "bandt" }[to]);
        ctx.bit.cheer();
        if (used.size === 3) { await ctx.voiceDone(); ctx.done(); }
      },
    });
  }
  ctx.touch.hint(() => { const k = Object.keys(JOBS).find((x) => ctx.touch.get(x)); return k && [k, "bang"]; });
}

export function s5(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.7, -0.65, -0.8, 1.7, 3.6, 2.8] : [-2.1, -0.65, -0.4, 2.1, 2.75, 1.5], { yaw: 0, pitch: tall ? 0.52 : 0.3, lift: 0.14 }, true);
  ctx.add(table(tall ? 3.5 : 4.6, tall ? 3.8 : 2.4, 0.03), 0, -0.54, tall ? 1.0 : 0.5);
  const st = ctx.mem("s5", () => ({ color: CASE.blue, acts: 0, stickers: [] }));
  let body = null;
  const lid = ctx.add(group(), 0, tall ? 2.0 : 1.75, tall ? -0.5 : -0.2);
  if (tall) lid.scale.set(1.08, 1.3, 1);
  const paint = () => {
    body?.geometry.dispose();
    body?.removeFromParent();
    body = shape((b) => {
      b.box(0, 0, 0, 2.9, 1.9, 0.16, st.color, { r: 0.075 });
      b.box(0, -1.07, 0.12, 3.15, 0.2, 0.55, "#cfd9ee", { r: 0.07 });
    });
    lid.add(body);
  };
  paint();
  const act = () => { if (++st.acts === 4) ctx.done(); };
  const stick = (d) => {
    const copy = sticker(d.kind);
    copy.position.set(d.x, d.y, 0.1 + lid.children.length * 0.002);
    copy.rotation.z = d.r;
    lid.add(copy);
    return copy;
  };
  st.stickers.forEach(stick);
  ctx.say("s5");
  ctx.touch.add({ key: "may", obj: lid, r: 0.95, label: "Máy của em", target: true, bob: false, tap: () => ctx.squash(lid, 0.1) });
  const SPOTS = [[-0.85, 0.4], [0.8, -0.35], [0, 0.15], [0.9, 0.45], [-0.8, -0.45], [0.15, -0.55], [-0.2, 0.55]];
  ["star", "heart", "flower", "sun"].forEach((kind, i) => {
    const s = ctx.add(sticker(kind), ...(tall ? [-1.2 + i * 0.8, 0.0, 1.35] : [-1.5 + i, 0.3, 0.7]));
    if (tall) s.scale.setScalar(1.15);
    ctx.touch.add({
      key: kind, obj: s, r: 0.42, label: "Hình dán " + ["ngôi sao", "trái tim", "bông hoa", "mặt trời"][i],
      async drop(to, dragged) {
        if (to !== "may") return false;
        let [x, y] = SPOTS[st.stickers.length % SPOTS.length];
        if (dragged) {
          const p = ctx.touch.screen(kind), w = ctx.world.under(p.x, p.y, lid.position.clone().setZ(lid.position.z + 0.1));
          if (w) { x = Math.max(-1.15, Math.min(1.15, (w.x - lid.position.x) / lid.scale.x)); y = Math.max(-0.65, Math.min(0.65, (w.y - lid.position.y) / lid.scale.y)); }
        }
        const d = { kind, x, y, r: (Math.random() - 0.5) * 0.5 };
        st.stickers.push(d);
        const copy = stick(d);
        s.position.set(...ctx.touch.get(kind).home);
        s.scale.setScalar(0.1);
        ctx.tween(300, (k) => s.scale.setScalar(0.1 + 0.9 * k), ctx.ease.back);
        ctx.sfx.clack(true);
        ctx.squash(copy, 0.3);
        ctx.bit.mood("happy", 1000);
        if (st.acts === 1) ctx.say("dan");
        act();
      },
    });
  });
  [CASE.red, CASE.yellow, CASE.green, CASE.purple].forEach((c, i) => {
    const d = group(shape((b) => { b.ball(0, 0, 0, 0.33, c, { kz: 0.55, seg: 24 }); b.ball(-0.1, 0.11, 0.17, 0.07, "#fff", { glow: 1 }); }));
    ctx.add(d, ...(tall ? [-1.2 + i * 0.8, -0.42, 2.6] : [-1.5 + i, -0.42, 1.15]));
    ctx.touch.add({ key: "mau" + i, obj: d, r: 0.38, bob: false, label: "Đổi màu " + ["đỏ", "vàng", "xanh", "tím"][i],
      tap() { st.color = c; paint(); ctx.sfx.clack(true); ctx.squash(lid, 0.1); ctx.squash(d, 0.3); act(); } });
  });
  ctx.touch.hint(() => (st.acts < 4 ? ["star", "may"] : null));
}
