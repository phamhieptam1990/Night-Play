/* Cảnh 1: mỗi phím một bạn con vật. Cảnh 2: gõ tên bạn (BÒ, CÁ, GÀ), máy tự thêm dấu. */
import { group, shape, panel } from "../core/world.js";
import { table } from "../core/models-things.js";
import { board } from "./phim.js";
import { CON } from "./thu.js";

const hop = (ctx, o, high = 0.3) => {
  const y = o.userData.y ?? (o.userData.y = o.position.y);
  return ctx.tween(650, (k, raw) => { o.position.y = y + Math.abs(Math.sin(raw * Math.PI * 2)) * high * (1 - raw * 0.5); }, (x) => x); };
const shelf = (ctx, w, x, y, z) => ctx.add(shape((b) => b.box(0, -y / 2 - 0.02, 0, w, y, 0.7, "#f6cf9a", { r: 0.08 })), x, y, z);

export function s1(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.65, -0.45, -1.2, 1.65, 3.55, 1.4] : [-3.5, -0.45, -0.6, 3.5, 2.0, 0.9], { yaw: 0, pitch: tall ? 0.36 : 0.3, lift: 0.08 }, true);
  ctx.add(table(tall ? 3.5 : 7.2, tall ? 3.0 : 1.5), 0, 0, 0);
  if (tall) shelf(ctx, 3.4, 0, 1.55, -0.75);
  const keys = board(ctx), seen = ctx.mem("seen", () => new Set());
  ["b", "c", "g", "m", "v", "h"].forEach((id, i) => {
    const x = tall ? ((i % 3) - 1) * 1.1 : (i - 2.5) * 1.14, y = tall && i < 3 ? 1.55 : 0, z = tall ? (i < 3 ? -0.65 : 0.85) : 0.2;
    const pet = ctx.add(CON[id].make(), x, y + 0.68, z - 0.05);
    pet.scale.setScalar(tall ? 1 : 1.02);
    keys.add(id, { x, y, z, tall: 0.95, label: "Phím " + id.toUpperCase() + ", " + CON[id].label, press() {
      ctx.say("k_" + id);
      hop(ctx, pet);
      ctx.bit.mood("happy", 900);
      seen.add(id);
      if (seen.size >= 4) ctx.voiceDone().then(() => ctx.done());
    } });
  });
  if (seen.size >= 4) ctx.done();
  ctx.say("s1");
  ctx.touch.hint(() => { const k = ["b", "c", "g", "m", "v", "h"].find((x) => !seen.has(x)); return seen.size < 4 && k && ["phim-" + k]; });
}

const WORDS = [["b", "o", "BÒ", "BO", "w_bo"], ["c", "a", "CÁ", "CA", "w_ca"], ["g", "a", "GÀ", "GA", "w_ga"]];
export function s2(ctx) {
  const tall = ctx.portrait;
  ctx.frame(tall ? [-1.65, -0.45, -0.9, 1.65, 4.15, 1.5] : [-3.3, -0.45, -0.8, 3.3, 2.7, 1.0], { yaw: 0, pitch: tall ? 0.3 : 0.26, lift: 0.08 }, true);
  ctx.add(table(tall ? 3.5 : 6.8, tall ? 2.6 : 1.7), 0, 0, tall ? 0.3 : 0.1);
  const st = ctx.mem("s2", () => ({ word: 0, n: 0 }));
  const P = tall ? { pet: [0, 2.75, -0.7], tiles: [0, 2.05, -0.5] } : { pet: [-2.3, 0.75, -0.4], tiles: [0.7, 1.75, -0.4] };
  ctx.add(shape((b) => b.box(0, 0, 0, tall ? 1.9 : 1.6, 0.14, 0.9, "#c88a52", { r: 0.05 })), P.pet[0], P.pet[1] - 0.06, P.pet[2]);
  const tiles = ctx.add(panel(2.2, 1.1, null, { px: 170 }), ...P.tiles);
  let pet = null, busy = false;
  const paint = (full, drop = 1) => tiles.redraw((g, W, H) => {
    const [, , word, plain] = WORDS[Math.min(st.word, 2)];
    for (let i = 0; i < 2; i++) {
      const x = W * (0.04 + i * 0.5), w = W * 0.42;
      g.fillStyle = "#fff"; g.beginPath(); g.roundRect(x, H * 0.04, w, H * 0.92, H * 0.16); g.fill();
      g.strokeStyle = "#ffc53d"; g.lineWidth = H * 0.05; g.stroke();
      g.font = `900 ${H * 0.64}px ui-rounded, system-ui, sans-serif`;
      g.textAlign = "center"; g.textBaseline = "middle";
      /* chữ chưa gõ: hình mờ để bé nhìn mà tìm phím giống */
      g.fillStyle = i < st.n ? "#17305c" : "#cdd4e6";
      g.fillText(plain[i], x + w / 2, H * 0.6);
      if (i === 1 && full) {
        g.save(); g.beginPath(); g.rect(x, H * 0.04, w, H * 0.3 * drop); g.clip();
        g.fillStyle = "#17305c"; g.fillText(word[1], x + w / 2, H * 0.6);
        g.restore();
      }
    }
  });
  const show = () => {
    pet?.removeFromParent();
    const id = WORDS[Math.min(st.word, 2)][0];
    pet = ctx.add(CON[id].make(), P.pet[0], P.pet[1], P.pet[2]);
    pet.scale.setScalar(tall ? 1.3 : 1.5);
    ctx.squash(pet, 0.2);
    ctx.touch.off("ban");
    ctx.touch.add({ key: "ban", obj: pet, r: 0.6, off: [0, 0.5, 0], label: "Bạn " + CON[id].label, bob: false, under: true, tap: () => hop(ctx, pet) });
  };
  const keys = board(ctx);
  const ORDER = ["b", "o", "c", "a", "g"];
  const press = async (id) => {
    if (busy || st.word >= 3) return;
    const w = WORDS[st.word];
    if (id !== w[st.n]) {
      ctx.say("chukhac");
      const k = keys.keys[id].holder;
      ctx.bit.mood("wow", 900);
      return ctx.tween(700, (t, raw) => { k.rotation.z = Math.sin(raw * Math.PI * 6) * (1 - raw) * 0.4; }, (x) => x);
    }
    st.n++;
    paint(false);
    if (st.n < 2) return ctx.say("c_" + id);
    busy = true;
    ctx.sfx.power();
    await ctx.tween(500, (k) => paint(true, k), ctx.ease.out);
    if (!ctx.alive()) return;
    ctx.say(w[4]);
    ctx.bit.cheer();
    await hop(ctx, pet, 0.5);
    await ctx.voiceDone();
    st.word++;
    st.n = 0;
    if (st.word >= 3) { st.n = 2; st.word = 2; paint(true); st.word = 3; return ctx.done(); }
    show();
    paint(false);
    busy = false;
  };
  ORDER.forEach((id, i) => {
    const x = tall ? (i < 3 ? (i - 1) * 1.1 : (i - 3.5) * 1.1) : (i - 2) * 1.14 + 0.3;
    const y = tall ? (i < 3 ? 0.82 : 0) : 0, z = tall ? (i < 3 ? 0.1 : 0.9) : 0.4;
    keys.add(id, { x, y, z, label: "Phím " + id.toUpperCase(), press: () => press(id) });
  });
  if (tall) shelf(ctx, 3.4, 0, 0.82, -0.25);
  /* xoay máy đúng lúc từ vừa gõ đủ: sang từ kế */
  if (st.n >= 2 && st.word < 3) { st.word++; st.n = 0; }
  if (st.word >= 3) { st.word = 2; st.n = 2; show(); paint(true); st.word = 3; ctx.done(); }
  else { show(); paint(false); }
  ctx.say("s2");
  ctx.touch.hint(() => st.word < 3 && !busy && ["phim-" + WORDS[st.word][st.n]]);
}
