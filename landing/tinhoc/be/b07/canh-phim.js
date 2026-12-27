/* Cảnh 3: phím cách tách hai bạn đứng dính. Cảnh 4: phím xóa ăn chữ thừa, phím xuống dòng. */
import { group, shape, panel } from "../core/world.js";
import { table } from "../core/models-things.js";
import { board } from "./phim.js";
import { CON } from "./thu.js";

const PAIR = [["b", "c", "BÒ", "CÁ"], ["g", "m", "GÀ", "MÈO"], ["h", "v", "HEO", "VOI"]];
export function s3(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.65, -0.45, -0.9, 1.65, 4.1, 1.6] : [-3.0, -0.45, -0.8, 3.0, 2.9, 1.2], { yaw: 0, pitch: tall ? 0.3 : 0.26, lift: 0.08 }, true);
  ctx.add(table(tall ? 3.5 : 6, tall ? 2.8 : 2), 0, 0, tall ? 0.3 : 0.2);
  const st = ctx.mem("s3", () => ({ n: 0 }));
  const y = tall ? 1.45 : 0.6;
  if (tall) ctx.add(shape((b) => b.box(0, y / 2, 0, 3.4, y, 0.9, "#f6cf9a", { r: 0.08 })), 0, 0, -0.4);
  else ctx.add(shape((b) => b.box(0, y / 2, 0, 5.4, y, 0.9, "#f6cf9a", { r: 0.08 })), 0, 0, -0.4);
  const tag = ctx.add(panel(3.0, 0.8, null, { px: 140 }), 0, tall ? 3.55 : 2.45, -0.4);
  const paint = (gap) => tag.redraw((g, W, H) => {
    const [, , a, b] = PAIR[Math.min(st.n, 2)];
    g.fillStyle = "#fff"; g.beginPath(); g.roundRect(0, 0, W, H, H * 0.25); g.fill();
    g.fillStyle = "#17305c"; g.font = `900 ${H * 0.6}px ui-rounded, system-ui, sans-serif`; g.textBaseline = "middle"; g.textAlign = "left";
    const wa = g.measureText(a).width, wb = g.measureText(b).width, s = gap * H * 0.9, x = (W - wa - wb - s) / 2;
    g.fillText(a, x, H * 0.55);
    g.fillText(b, x + wa + s, H * 0.55);
  });
  let pets = [], busy = false;
  const cho = ctx.add(group(), 0, y, -0.4);
  const size = tall ? 1.45 : 1.35;
  const show = (apart) => {
    pets.forEach((p) => p.removeFromParent());
    pets = PAIR[Math.min(st.n, 2)].slice(0, 2).map((id, i) => {
      const p = ctx.add(CON[id].make(), (i ? 1 : -1) * (apart ? 0.9 : 0.36), y, -0.4);
      p.scale.setScalar(size);
      return p;
    });
    paint(apart ? 1 : 0);
    /* một vùng chạm chung: hai bạn đang dính nhau nên tách riêng thì hai nút đè lên nhau */
    ctx.touch.off("ban");
    ctx.touch.add({ key: "ban", obj: cho, r: 0.8, box: [apart ? 2.7 : 1.7, 1.1], off: [0, 0.4, 0], label: "Hai bạn", bob: false, under: true, tap: () => pets.forEach((p) => ctx.squash(p, 0.25)) });
  };
  ctx.touch.add({ key: "bang", obj: tag, r: 1, box: [3.0, 0.8], label: "Tên hai bạn", bob: false, under: true, tap: () => ctx.squash(tag, 0.1) });
  const keys = board(ctx);
  keys.add("cach", { x: 0, y: 0, z: tall ? 1.1 : 0.85, w: tall ? 3.0 : 3.6, h: tall ? 0.95 : 0.66, label: "Phím cách", async press() {
    if (busy || st.n >= 3) return;
    busy = true;
    ctx.sfx.swoosh();
    await ctx.tween(550, (k) => { pets.forEach((p, i) => (p.position.x = (i ? 1 : -1) * (0.36 + 0.54 * k))); paint(k); }, ctx.ease.back);
    if (!ctx.alive()) return;
    st.n++;
    ctx.say("tach");
    ctx.bit.cheer();
    await ctx.voiceDone();
    await ctx.sleep(500);
    if (st.n >= 3) return ctx.done();
    show(false);
    pets.forEach((p) => ctx.squash(p, 0.25));
    busy = false;
  } });
  if (st.n >= 3) { st.n = 2; show(true); st.n = 3; ctx.done(); }
  else show(false);
  ctx.say("s3");
  ctx.touch.hint(() => !busy && st.n < 3 && ["phim-cach"]);
}

const LINE = [["c", "CÁ", "Á", 2], ["g", "GÀ", "À", 2], ["b", "BÒ", "Ò", 1]];
export function s4(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.65, -0.45, -0.9, 1.65, 4.3, 1.4] : [-3.2, -0.45, -0.8, 3.2, 2.9, 1.1], { yaw: 0, pitch: tall ? 0.28 : 0.24, lift: 0.08 }, true);
  ctx.add(table(tall ? 3.5 : 6.4, tall ? 2.4 : 1.8), 0, 0, tall ? 0.3 : 0.2);
  const W = 3.1, H = tall ? 3.0 : 2.4, C = tall ? [0, 2.75, -0.6] : [0, 1.55, -0.6];
  ctx.add(shape((b) => b.box(0, 0, -0.07, W + 0.2, H + 0.2, 0.1, "#62b4ff", { r: 0.045 })), ...C);
  const page = ctx.add(panel(W, H, null, { px: 150, alpha: false }), ...C);
  /* dòng đang gõ, số chữ thừa còn lại */
  const st = ctx.mem("s4", () => ({ line: 0, extra: LINE[0][3] }));
  let busy = false, blink = 0, on = true, told = 0;
  const paint = () => page.redraw((g, w, h) => {
    g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h);
    const rh = h / 3;
    g.font = `900 ${rh * 0.62}px ui-rounded, system-ui, sans-serif`;
    g.textBaseline = "middle"; g.textAlign = "left";
    for (let i = 0; i < 3; i++) { g.fillStyle = "#d5e6fb"; g.fillRect(w * 0.06, rh * (i + 1) - h * 0.025, w * 0.88, h * 0.012); }
    for (let i = 0; i <= Math.min(st.line, 2); i++) {
      const [, word, ch, many] = LINE[i], extra = i < st.line ? 0 : st.extra;
      let x = w * 0.1;
      const y = rh * (i + 0.5);
      g.fillStyle = "#17305c"; g.fillText(word, x, y);
      x += g.measureText(word).width;
      g.fillStyle = "#ff8a3d";
      for (let k = 0; k < Math.min(extra, many); k++) { g.fillText(ch, x + w * 0.012, y + (k % 2 ? 6 : -6)); x += g.measureText(ch).width; }
      if (i === st.line && st.line < 3 && on) { g.fillStyle = "#17305c"; g.fillRect(x + w * 0.02, y - rh * 0.3, w * 0.018, rh * 0.6); }
    }
  });
  const pets = [];
  const pet = (i) => {
    if (pets[i]) return;
    pets[i] = ctx.add(CON[LINE[i][0]].make(), C[0] + W * 0.28, C[1] + H / 2 - (H / 3) * (i + 1) + 0.04, C[2] + 0.12);
    pets[i].scale.setScalar(H / 3.5);
    ctx.squash(pets[i], 0.3);
  };
  const keys = board(ctx);
  const X = tall ? 0.82 : 1.2;
  keys.add("xoa", { x: -X, z: tall ? 0.95 : 0.75, w: 1.45, h: tall ? 1.0 : 0.72, label: "Phím xóa", async press() {
    if (busy || st.line >= 3) return;
    if (!st.extra) return ctx.say("hetthua");
    busy = true;
    st.extra--;
    paint();
    /* chữ thừa bay vào miệng phím xóa */
    const bite = ctx.add(panel(0.6, 0.6, (g, w) => {
      g.fillStyle = "#ff8a3d"; g.font = `900 ${w * 0.75}px ui-rounded, system-ui`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(LINE[st.line][2], w / 2, w * 0.55);
    }, { px: 120 }), 0, C[1] + H / 2 - (H / 3) * (st.line + 0.5), C[2] + 0.2);
    await ctx.fly(bite, [-X, 0.45, tall ? 1.25 : 1.05], 450, 0.6);
    bite.removeFromParent();
    if (!ctx.alive()) return;
    ctx.sfx.meow();
    ctx.squash(keys.keys.xoa.holder, 0.3);
    ctx.say(st.extra ? "an" : "hetthua");
    if (!st.extra) pet(st.line);
    busy = false;
  } });
  keys.add("xuong", { x: X, z: tall ? 0.95 : 0.75, w: 1.45, h: tall ? 1.0 : 0.72, label: "Phím xuống dòng", async press() {
    if (busy || st.line >= 3) return;
    if (st.extra) { ctx.squash(keys.keys.xoa.holder, 0.35); if (performance.now() - told > 2000) { told = performance.now(); ctx.say("xoatruoc"); } return; }
    st.line++;
    ctx.sfx.swoosh();
    ctx.bit.mood("happy", 900);
    if (st.line >= 3) { busy = true; paint(); ctx.say("xuong"); await ctx.voiceDone(); return ctx.done(); }
    st.extra = LINE[st.line][3];
    paint();
    ctx.say("xuong");
  } });
  for (let i = 0; i < Math.min(st.line, 3); i++) pet(i);
  if (st.line < 3 && !st.extra) pet(st.line);
  paint();
  if (st.line >= 3) ctx.done();
  ctx.touch.add({ key: "trang", obj: page, r: 1, box: [W, H], label: "Trang chữ", bob: false, under: true, tap: () => ctx.squash(page, 0.05) });
  ctx.tick((dt) => { blink += dt; if (blink < 0.5) return; blink = 0; on = !on; paint(); });
  ctx.say("s4");
  ctx.touch.hint(() => !busy && st.line < 3 && [st.extra ? "phim-xoa" : "phim-xuong"]);
}
