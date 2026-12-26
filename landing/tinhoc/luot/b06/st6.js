/* Trạm 6: máy ép ảnh. PNG mở ra y nguyên; JPEG ép mạnh thì vỡ khối, mở lại không về. */
import { built, panel, tween, puffs, fit, round } from "../core/kit-nha-may.js";
import { screen } from "../b04/parts.js";
import { bytes } from "./cat.js";
import { photo, squeeze, RAW } from "./zip.js";

const PW = 4.0, PH = 3.0, BASE = 2.45;

export function station6(ctx) {
  const { mat, group, snd, say } = ctx;
  const frame = built(mat, (b) => b.box(0, 0, -0.12, PW + 0.24, PH + 0.24, 0.2, "#d9a35a", { r: 0.08 }));
  const pic = panel(PW, PH, null, { px: 180, alpha: false });
  frame.add(pic);
  group.add(frame);
  group.add(built(mat, (b) => {
    for (const s of [-1, 1]) b.cyl(s * 2.32, 2.5, -0.2, 0.12, 0.12, 4.6, "#8aa7b4", { seg: 14 });
    b.box(0, 0.55, 0, 5.0, 0.3, 1.3, "#2f7d6a", { r: 0.12 });
  }));
  const plate = built(mat, (b) => {
    b.box(0, 0, 0.1, 4.9, 0.34, 1.1, "#e86b5a", { r: 0.14 });
    b.cyl(0, 0.45, 0, 0.24, 0.24, 0.65, "#8aa7b4", { seg: 16 });
  });
  group.add(plate);
  const out = screen(4.3, 1.15);
  group.add(out);
  const spark = puffs(group, "#ffe27a", 26);
  let shown = null, packed = null, busy = false, seen = new Set(), solved = false, wide = false, last = null;
  const draw = (img) => pic.redraw((g, W, H) => { g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, W, H); });
  const zipped = (label, n) => pic.redraw((g, W, H) => {
    round(g, 0, 0, W, H, 20, "#10283c");
    fit(g, label, W / 2, H * 0.36, W * 0.9, H * 0.26, "#ffd65a");
    fit(g, "đã ép: " + bytes(n), W / 2, H * 0.68, W * 0.9, H * 0.2, "#ffffff");
  });
  const press = (from, to, ms = 420) => tween(ms, (k) => (plate.position.y = from + (to - from) * k));
  const UP = 4.35;
  function buttons() {
    const list = packed
      ? [{ key: "open", text: "Mở ra", fn: unpack }]
      : [{ key: "png", text: "Ép PNG", fn: () => zip("PNG", "png") }, { key: "jpg", text: "JPEG nhẹ", fn: () => zip("JPEG nhẹ", "jpeg", 0.8) },
        { key: "jpx", text: "JPEG mạnh", fn: () => zip("JPEG mạnh", "jpeg", 0.04) }];
    if (!packed && last) list.push({ key: "orig", text: "Ảnh gốc", fn: () => { draw(photo()); last = null; idle(); buttons(); } });
    ctx.actions(list);
  }
  const idle = () => out.show([`Gốc 128 × 96: ${bytes(RAW)}`, ["chưa nén, 3 byte mỗi điểm", "#8a3f00"]]);
  async function zip(label, type, q) {
    if (busy || packed) return;
    busy = true;
    ctx.hint(false);
    const alive = ctx.token(), res = await squeeze(photo(), type, q);
    if (!alive()) return;
    snd("press");
    await press(UP, BASE + 0.3, 460);
    if (!alive()) return;
    packed = { label, ...res };
    zipped(label, res.bytes);
    frame.scale.set(0.62, 0.42, 1);
    frame.position.y = BASE - 1.05;
    spark(0, BASE - 0.5, 0.7);
    await press(BASE + 0.3, UP, 380);
    busy = false;
    out.show([`${bytes(RAW)} → ${bytes(res.bytes)}`, [`nhỏ hơn ${Math.round(RAW / res.bytes)} lần`, "#8a3f00"]]);
    say("Nhỏ lại rồi. Mở ra xem còn nguyên không?");
    buttons();
  }
  function unpack() {
    if (busy || !packed) return;
    const p = packed;
    packed = null;
    snd("open");
    frame.scale.set(1, 1, 1);
    frame.position.y = BASE;
    draw(p.image);
    last = p;
    seen.add(p.label === "PNG" ? "png" : p.label === "JPEG mạnh" ? "jpx" : "jpg");
    out.show(p.changed ? [`${p.changed}% điểm đã đổi`, ["không lấy lại được", "#b3261e"]] : ["Giống gốc 100%", ["không điểm nào đổi", "#0f6b55"]]);
    out.pop();
    say(p.label === "PNG" ? "PNG: nén không mất, ra y nguyên." : p.label === "JPEG mạnh" ? "JPEG ép mạnh: vỡ khối, mất luôn." : "JPEG nhẹ: mắt khó thấy, vẫn mất.");
    buttons();
    if (!solved && seen.has("png") && (seen.has("jpg") || seen.has("jpx"))) { solved = true; snd("good"); ctx.done(); }
  }
  return {
    title: "Máy ép ảnh", intro: "Ép ảnh mèo lại, rồi mở ra so.",
    box: (t) => (t ? [-2.55, 0.35, 0.3, 2.55, 6.4, 0.3] : [-2.55, 0.35, 0.3, 7.1, 4.8, 0.3]),
    hots: [],
    layout(t) {
      wide = !t;
      out.position.set(t ? 0 : 4.85, t ? 5.8 : 2.45, t ? 0.2 : 0);
    },
    enter() {
      packed = null; busy = false; seen = new Set(); solved = false; last = null;
      frame.scale.set(1, 1, 1);
      frame.position.set(0, BASE, 0);
      plate.position.set(0, UP, 0);
      draw(photo());
      idle();
      buttons();
    },
    demo: { zip: (k) => (k === "png" ? zip("PNG", "png") : zip(k === "jpg" ? "JPEG nhẹ" : "JPEG mạnh", "jpeg", k === "jpg" ? 0.8 : 0.04)), open: unpack },
    get state() {
      const pick = (p) => p && { label: p.label, bytes: p.bytes, changed: p.changed };
      return { busy, packed: pick(packed), last: pick(last), solved, wide };
    },
  };
}
