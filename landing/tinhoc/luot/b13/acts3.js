/* Cảnh 5: dao (Cut Path, Exclusion, Division), mảnh và sợi kéo rời được. Cảnh 6: ghép cho khớp bóng. Cảnh 7: khay bánh của quán. */
import { el, announce } from "../core/ui.js";
import { createBoard } from "../core/draw-board.js";
import { guest } from "../core/draw-ui.js";
import { obj } from "../core/draw-model.js";
import { sfx } from "../core/sound.js";
import { bool, divide, cutPath, lineD, boxOf } from "../core/draw-bool.js";
import { DOUGH, OPS, opName, tray, mold, cake, cookie, shadowOf, sprinkles, label, polyOf, result, alike, SHADOWS } from "./docs.js";
import { sharePhoto, shareDare } from "./share.js";

const SQ = { t: "square", x: 42, y: 52, r: 27 }, RO = { t: "circle", x: 66, y: 36, r: 23 };
const KNIFE = [{ id: "cut", name: "Cut Path" }, { id: "excl", name: "Exclusion" }, { id: "div", name: "Division" }];
const TINT = ["#ffbe45", "#ff8fb0"], STRAND = ["#d6336c", "#1c5fc4"];

/* các mảnh sau nhát dao; moves = chỗ người chơi đã kéo */
export function knifeParts(op, moves = {}) {
  const a = polyOf(SQ), b = polyOf(RO), m = (id, d) => moves[id] || d;
  if (op === "excl") return [cake("p0", bool(a, b, "excl"), {}, ...m("p0", [0, 0]))];
  if (op === "div") return divide(a, b).map((loops, i) => cake("p" + i, loops, { fill: TINT[i % 2] }, ...m("p" + i, i ? [-4, 4] : [4, -5])));
  return cutPath(a, b).map((s, i) => {
    const [x0, y0, x1, y1] = boxOf(s.pts), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, [dx, dy] = m("p" + i, i ? [-4, 4] : [5, -5]);
    return obj("raw", { id: "p" + i, x: cx + dx, y: cy + dy, w: x1 - x0, h: y1 - y0, d: lineD(s.pts, cx, cy) + (s.closed ? "Z" : ""), fill: "none",
      stroke: STRAND[i % 2], sw: 3.4, name: "sợi " + (i + 1) });
  });
}
function knifeDoc(op, moves) {
  if (!op) return tray([mold("sq", SQ, { fill: DOUGH, stroke: "#9a5b10", lock: true }), mold("ro", RO, { fill: "rgba(74,168,255,.55)", lock: true })]);
  const parts = knifeParts(op, moves), tags = op === "excl" ? [] : parts.map((p, i) => label("n" + i, p.x, p.y, String(i + 1), 8));
  return tray([...parts, ...tags]);
}
const SAY = {
  cut: "Cut Path: chỉ còn nét viền của hình dưới, đứt ở chỗ giao.",
  excl: "Exclusion: bỏ phần chung, giữ hai phần còn lại.",
  div: "Division: hình dưới vỡ thành mảnh theo viền hình trên.",
};
export const knifeAct = {
  title: "Ba nhát dao",
  reset(S) { S.knife = ""; S.moves = {}; S.cuts = []; S.pulled = false; },
  render(api) {
    const S = api.S;
    S.moves ||= {};
    S.cuts ||= [];
    const mood = !S.knife ? ["think", "“Cô muốn thử dao mới.”"] : S.knife === "cut" ? ["sad", "“Còn mỗi sợi dây, không có ruột để ăn!”"]
      : S.knife === "excl" ? ["wow", "“Thủng ngay giữa!”"] : ["happy", "“Vỡ thành hai miếng, chia bạn được!”"];
    const host = el("div", {});
    const what = !S.knife ? "Dưới: vuông · Trên: tròn"
      : `${opName(S.knife)} · ${S.knife === "excl" ? "1 miếng thủng" : S.knife === "cut" ? "2 sợi, không tô" : "2 mảnh rời"}`;
    api.world.append(guest(...mood), host, el("p", { class: "tag", text: what }));
    const board = createBoard(host, { doc: knifeDoc(S.knife, S.moves), label: "Kéo từng mảnh cho rời nhau", handles: [],
      onChange: (o) => {
        if (!/^p\d/.test(o.id)) return;
        const base = knifeParts(S.knife, { p0: [0, 0], p1: [0, 0] }).find((p) => p.id === o.id);
        S.moves[o.id] = [o.x - base.x, o.y - base.y];
        S.pulled = true;
        const tag = board.doc.layers.find((l) => l.id === "n" + o.id.slice(1));
        if (tag) { tag.x = o.x; tag.y = o.y; board.render(); }
        api.save();
      } });
    api.say(S.knife ? SAY[S.knife] : "Chọn một nhát dao, rồi kéo mảnh ra.");
    api.bar(null, KNIFE.map((k) => ({ k: "knife-" + k.id, label: k.name, tone: "op", on: S.knife === k.id, fn: () => {
      S.knife = k.id; S.moves = {};
      if (!S.cuts.includes(k.id)) S.cuts.push(k.id);
      sfx.swoosh(); api.render();
    } })).concat([{ k: "whole", label: "Gắn lại", wide: true, off: !S.knife, fn: () => { S.knife = ""; S.moves = {}; api.render(); } }]));
    if (S.cuts.length === 3) api.finish();
    return board;
  },
};

export const shadowAct = {
  title: "Ghép cho khớp bóng",
  reset(S) { S.bop = ""; S.bpos = null; },
  render(api) {
    const S = api.S, ids = Object.keys(SHADOWS);
    S.tgt = SHADOWS[S.tgt] ? S.tgt : "moon";
    const t = SHADOWS[S.tgt];
    S.bpos ||= [...t.start];
    const want = result(t.a, { ...t.b, x: t.at[0], y: t.at[1] }, t.op);
    const made = () => (S.bop ? result(t.a, { ...t.b, x: S.bpos[0], y: S.bpos[1] }, S.bop) : []);
    const scene = () => {
      const b = { ...t.b, x: S.bpos[0], y: S.bpos[1] }, loops = made(), ghost = { fill: "rgba(0,0,0,0)", stroke: "#4b63a8", sw: 0.8 };
      const body = S.bop ? (loops.length ? [cake("cake", loops, { lock: true }), ...sprinkles(loops)] : [])
        : [mold("a", t.a, { fill: "rgba(255,190,69,.28)", stroke: "#9a5b10", lock: true })];
      return tray([shadowOf(want, "want", 0, 0), ...body, mold("a2", t.a, { ...ghost, lock: true }), mold("ro", b, S.bop ? { ...ghost, stroke: "#1c5fc4", sw: 1.4 } : {})]);
    };
    const score = () => (S.bop ? alike(made(), want) : 0);
    let who = null;
    const host = el("div", {}), tag = el("p", { class: "tag" });
    const tell = () => {
      const s = score(), ok = s >= 0.9;
      const next = guest(ok ? "happy" : "think", ok ? `“Khớp bóng! Em dùng ${opName(S.bop)}.”` : `“Làm cho cô miếng giống bóng: ${t.name}.”`);
      who ? who.replaceWith(next) : api.world.append(next);
      who = next;
      tag.textContent = ok ? `✓ Khớp bóng · ${opName(S.bop)}` : S.bop ? `${opName(S.bop)} · khớp ${Math.round(s * 100)}%` : "Bóng xám là hình khách cần";
      api.say(ok ? "Nhiều cách ghép, gọi đúng tên phép là được." : "Kéo khuôn tròn, chọn phép cho khớp bóng xám.");
      if (ok) api.finish();
    };
    tell();
    api.world.append(host, tag);
    const board = createBoard(host, { doc: scene(), label: "Kéo khuôn tròn cho miếng bánh khớp bóng", handles: [],
      onChange: (o) => {
        if (o.id !== "ro") return;
        /* hút vào đúng chỗ khi đã gần, ngón tay khỏi phải canh từng li */
        S.bpos = Math.hypot(o.x - t.at[0], o.y - t.at[1]) < 5 ? [...t.at] : [o.x, o.y];
        board.doc.layers = scene().layers;
        board.render();
        tell();
        api.save();
      } });
    api.bar(null, OPS.map((o) => ({ k: "op-" + o.id, label: o.name, tone: "op", on: S.bop === o.id, fn: () => { S.bop = o.id; sfx.clack(1); api.render(); } }))
      .concat([{ k: "other", label: "Bóng khác", wide: true, fn: () => { S.tgt = ids[(ids.indexOf(S.tgt) + 1) % ids.length]; S.bop = ""; S.bpos = null; api.render(); } }]));
  },
};

const DOUGHS = [{ id: "square", name: "vuông" }, { id: "circle", name: "tròn" }, { id: "star", name: "sao" }];
/* một chiếc bánh của khay: bột (vuông/tròn/sao của em) ghép với khuôn tròn ở góc phải trên */
export function bake(c, cx, cy, k = 1) {
  const a = { t: c.d, x: cx - 3 * k, y: cy + 3 * k, r: (c.d === "square" ? 15 : 18) * k, n: c.n, ratio: c.ratio, round: c.round };
  return result(a, { t: "circle", x: cx + 11 * k, y: cy - 11 * k, r: 11 * k }, c.op);
}
export function trayDoc(list, next) {
  const layers = [label("t", 50, 9, "KHAY BÁNH MÈO MÂY", 6.4)];
  if (next) layers.push(...cookie("next", bake(next, 49, 37, 0.85)));
  /* sáu đĩa chờ bánh */
  for (let i = 0; i < 6; i++) layers.push(obj("ellipse", { id: "d" + i, x: 19 + (i % 3) * 31, y: 68 + Math.floor(i / 3) * 24, w: 26, h: 22,
    fill: "#ffffff", stroke: "#9fb6e0", sw: 0.9, lock: true }));
  list.forEach((c, i) => {
    const x = 19 + (i % 3) * 31, y = 68 + Math.floor(i / 3) * 24;
    layers.push(...cookie("c" + i, bake(c, x, y, 0.62)));
  });
  return tray(layers, 100, 106);
}
export const bakeryAct = (hooks) => ({
  title: "Khay bánh của quán",
  reset(S) { S.tray = []; S.dough = 0; S.top = 2; },
  render(api) {
    const S = api.S;
    S.tray ||= [];
    const d = DOUGHS[(S.dough | 0) % 3], o = OPS[(S.top | 0) % 3];
    const next = { d: d.id, op: o.id, n: S.n || 5, ratio: S.ratio ?? 0.45, round: S.round || 0 };
    const full = S.tray.length >= 3, host = el("div", {});
    api.world.append(guest(full ? "happy" : "think", full ? "“Đủ mẻ rồi, mở quán thôi!”" : `“Nướng cho quán ${3 - S.tray.length} chiếc nữa.”`), host);
    createBoard(host, { doc: trayDoc(S.tray, next), label: `Khay bánh có ${S.tray.length} chiếc`, select: false });
    api.say(`Bột ${d.name} + khuôn tròn, phép ${o.name} (${o.vi}).`);
    const list = [{ k: "dough", label: "Bột: " + d.name, tone: "half", fn: () => { S.dough = (S.dough | 0) + 1; api.render(); } },
      { k: "top", label: o.name, aria: "Đổi phép, đang là " + o.name, tone: "half", fn: () => { S.top = (S.top | 0) + 1; api.render(); } },
      { k: "bake", label: S.tray.length >= 6 ? "Đổ khay, nướng lại" : "Nướng!", tone: "main", wide: true, fn: () => {
        S.tray = S.tray.length >= 6 ? [] : S.tray.concat(next);
        api.good(); announce("Khay có " + S.tray.length + " chiếc"); api.render();
      } }];
    if (full) list.push({ k: "photo", label: "Ảnh khay", fn: () => sharePhoto(trayDoc(S.tray)) }, { k: "dare", label: "Thách bạn", fn: () => shareDare(S.tgt || "moon") },
      { k: "so", label: "Sổ tay", fn: hooks.openBook });
    api.bar(null, list);
    if (full) api.finish();
  },
});
