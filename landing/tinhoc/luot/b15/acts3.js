/* Cảnh 5: xuất PNG (cả trang hay Selection, bao nhiêu px). Cảnh 6: đưa qua máy in, vặn dpi, soi kính. */
import { el } from "../core/ui.js";
import { createBoard } from "../core/draw-board.js";
import { paint } from "../core/draw-render.js";
import { makeDoc } from "../core/draw-model.js";
import { art } from "../core/draw-ui.js";
import { sfx } from "../core/sound.js";
import { flyer, backdrop, flags, part, group, bubbleItems, bookItems, logoItems, THEMES, E } from "../core/draw-flyer.js";

/* ba món đều khổ 3 : 2 nên rộng 300 px thì cao 200 px */
const ITEMS = { bubble: ["Bong bóng", () => bubbleItems(), 60, 40], books: ["Chồng sách", bookItems, 60, 40], logo: ["Logo", logoItems, 45, 30] };
const AT = { bubble: [66, 68, 50], books: [30, 100, 52], logo: [74, 120, 42] };
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
export const sticker = (id) => {
  const [, make, w, h] = ITEMS[id];
  return makeDoc(w, h, [group(id, make().map((o) => ({ ...o, x: o.x + w / 2, y: o.y + h / 2 })), w / 2, h / 2, w, h)], "none");
};
function page() {
  const t = THEMES[0], things = Object.keys(ITEMS).map((id) => {
    const [, make, w, h] = ITEMS[id], [x, y, s] = AT[id], g = group(id, make(), 0, 0, w, h);
    return { ...g, x, y, w: s, h: (s * h) / w };
  });
  return makeDoc(100, 140, [...[backdrop(t), flags(t), part("head", 50, 32, 84, 38)].map((o) => ({ ...o, lock: true })), ...things], "#ffffff");
}
/* vẽ tờ thành ảnh PNG thật rộng px điểm ảnh */
function png(doc, px, zoom) {
  const c = document.createElement("canvas"), h = Math.round((px * doc.h) / doc.w);
  c.width = px; c.height = h;
  paint(c.getContext("2d"), doc, 0, 0, px / doc.w);
  if (!zoom) return c;
  const z = document.createElement("canvas");
  z.width = z.height = Math.max(8, Math.round(px / 16));
  z.getContext("2d").drawImage(c, px * 0.3, h * 0.3, z.width, z.height, 0, 0, z.width, z.height);
  z.className = "pix";
  return z;
}

export const exportAct = {
  title: "Xuất ra tệp PNG",
  reset(S) { S.pick = "bubble"; S.scope = ""; S.px = 300; S.zoom = false; },
  render(api) {
    const S = api.S;
    if (!S.scope) {
      const host = el("div", {});
      api.world.append(host);
      const board = createBoard(host, { doc: page(), label: "Tờ rơi. Chạm một món để chọn", move: false, handles: [],
        onSelect: (o) => { if (o && ITEMS[o.id] && o.id !== S.pick) { S.pick = o.id; api.later(30, api.render); } } });
      board.pick(S.pick, true);
      api.say("Chỉ cần gửi " + ITEMS[S.pick][0].toLowerCase() + " cho bạn.");
      api.bar("Chạm một món trên tờ để chọn, rồi xuất.", [
        ...Object.entries(ITEMS).map(([id, [name]]) => ({ k: "i-" + id, label: name, on: S.pick === id, fn: () => { S.pick = id; api.render(); } })),
        { k: "xpage", label: "Xuất cả trang", fn: () => { S.scope = "page"; api.bad(); api.render(); } },
        { k: "xsel", label: "Xuất Selection", tone: "main", fn: () => { S.scope = "sel"; api.good(); api.render(); } },
      ]);
      return;
    }
    const sel = S.scope === "sel", doc = sel ? sticker(S.pick) : page(), w = S.px, h = Math.round((w * doc.h) / doc.w);
    const out = png(doc, w, S.zoom);
    out.setAttribute("role", "img");
    out.setAttribute("aria-label", S.zoom ? "Phóng to ảnh PNG: thấy ô vuông" : "Ảnh PNG " + w + " nhân " + h);
    const paper = el("div", { class: "paper still checker " + (sel ? "good" : "bad") }, [out]);
    paper.style.setProperty("--r", S.zoom ? 1 : doc.w / doc.h);
    const heavy = el("div", { class: "weigh", "aria-hidden": "true" }, [el("i", { style: `--k:${Math.min(1, (w * h) / 270000)}` })]);
    api.world.append(el("p", { class: "tag", text: `PNG ${w} × ${h} = ${fmt(w * h)} điểm ảnh` }), el("div", { class: "frame" }, [paper]), heavy);
    api.say(!sel ? "✕ Cả trang đi theo, đâu chỉ một món." : S.zoom ? "PNG là bitmap: phóng to thì vỡ hạt."
      : w === 300 ? "✓ Chỉ món đó, 300 × 200 điểm ảnh." : w > 300 ? "Nhiều điểm ảnh hơn: tệp nặng hơn." : "Ít điểm ảnh: nhẹ nhưng kém nét.");
    api.bar("Thanh dưới ảnh: tệp nặng nhẹ.", [
      ...[150, 300, 600].map((v) => ({ k: "px" + v, label: v + " px", on: w === v, fn: () => { S.px = v; api.render(); } })),
      { k: "zoom", label: "Phóng to", on: S.zoom, fn: () => { S.zoom = !S.zoom; api.render(); } },
      { k: "again", label: "Chọn lại", tone: "back", fn: () => { S.scope = ""; S.zoom = false; api.render(); } },
    ]);
    if (sel && w === 300) api.finish();
  },
};

const DPI = [72, 150, 300, 600];
/* phần 1 inch dưới kính: chữ được in bằng đúng ngần ấy chấm mỗi inch (thu nhỏ 1/3 cho mắt thấy được) */
function loupe(dpi) {
  const n = Math.round(dpi / 3), c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, n, n);
  g.fillStyle = "#9c1f4f"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `900 ${n * 0.6}px ui-rounded, system-ui, sans-serif`;
  g.fillText("Sá", n / 2, n * 0.54);
  /* không làm mịn khi phóng: thấy đúng từng chấm */
  const big = document.createElement("canvas");
  big.width = big.height = 400;
  const b = big.getContext("2d");
  b.imageSmoothingEnabled = false;
  b.drawImage(c, 0, 0, 400, 400);
  big.className = "lupa";
  big.setAttribute("role", "img");
  big.setAttribute("aria-label", dpi < 150 ? "Chữ răng cưa rõ" : dpi < 300 ? "Mép chữ còn hơi răng cưa" : "Mép chữ mịn");
  return big;
}
export const printAct = {
  title: "In ra giấy",
  reset(S) { S.dpi = 72; S.seen = [72]; },
  render(api) {
    const S = api.S, d = S.dpi, w = 4 * d, h = 6 * d;
    const printer = el("div", { class: "printer", "aria-hidden": "true" });
    const paper = art(flyer(), "Tờ rơi 4 × 6 inch ra khỏi máy in", d >= 300 ? "good" : d === 72 ? "bad" : "");
    const glass = el("div", { class: "glass" }, [loupe(d), el("p", { text: "Soi 1 inch" })]);
    api.world.append(el("p", { class: "tag", text: `4 × 6 inch · ${d} dpi = ${fmt(w)} × ${fmt(h)} px` }), printer, el("div", { class: "printrow" }, [paper, glass]));
    api.say(d === 72 ? "In tờ rơi xong: mờ, răng cưa!" : d === 150 ? "Đỡ hơn, mép chữ còn gợn."
      : d === 300 ? "✓ 300 dpi: in nét, hết răng cưa." : "600 dpi: rất nét, tệp nặng hẳn.");
    api.bar("dpi: số điểm ảnh trên mỗi inch khi in.", DPI.map((v) => ({ k: "dpi" + v, label: v + " dpi", on: d === v,
      fn: () => { S.dpi = v; if (!S.seen.includes(v)) S.seen.push(v); sfx.swoosh(); api.render(); } })));
    if (S.seen.includes(72) && d === 300) api.finish();
  },
};
