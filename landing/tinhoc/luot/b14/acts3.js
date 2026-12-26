/* Cảnh 6: chữ đang cong vẫn là chữ: trượt dọc đường, đổi chữ, đổi màu, gỡ khỏi đường. Cảnh 7: thiệp khai trương. */
import { createBoard } from "../core/draw-board.js";
import { el } from "../core/ui.js";
import { guest } from "../core/draw-ui.js";
import { sfx } from "../core/sound.js";
import { nearest, ruler } from "../core/draw-bezier.js";
import { textWidth } from "../core/draw-textpath.js";
import { paper, PATHS, TEXTS, INKS, onPath, loose, guide, card } from "./docs.js";
import { sharePhoto, shareClip } from "./share.js";

export const slideAct = {
  title: "Chữ cong vẫn sửa được",
  reset(S) { S.off = 0.5; S.txt = 0; S.col = 0; S.on = true; S.edits = []; },
  render(api) {
    const S = api.S, nodes = S.path || PATHS.arc.make(), host = el("div", {}), tag = el("p", { class: "tag" });
    S.edits ||= [];
    const text = () => TEXTS[S.txt % TEXTS.length], ink = () => INKS[S.col % INKS.length];
    const words = () => (S.on ? onPath(nodes, { text: text(), off: S.off, fill: ink().c }) : [loose(text(), ink().c)]);
    const layers = () => [guide(nodes), ...words()];
    api.world.append(guest(S.edits.length > 1 ? "happy" : "think", S.edits.length > 1 ? "“Cong mà sửa chữ vẫn được!”" : "“Cong rồi có đổi chữ được không?”"), host, tag);
    const board = createBoard(host, { doc: paper(layers()), label: "Kéo ngón dọc đường để trượt chữ", select: false });
    const paint = () => {
      board.doc.layers = layers();
      board.render();
      tag.textContent = S.on ? `Dịch: ${Math.round(S.off * 100)}% · màu ${ink().n}` : "Đã gỡ: chữ thẳng như cũ";
    };
    const did = (what) => {
      if (!S.edits.includes(what)) S.edits.push(what);
      api.save();
      if (S.edits.length > 1) api.finish();
    };
    let held = false;
    const slide = (e) => {
      const [x, y] = board.at(e.clientX, e.clientY), r = ruler(nodes), hit = nearest(nodes, x, y);
      /* quãng đường tới điểm gần ngón nhất; chữ lấy điểm đó làm giữa */
      const part = nodes.slice(0, hit.seg + 1).map((n) => ({ ...n }));
      let s = 0;
      if (hit.seg > 0) s = ruler(part).length;
      s += (ruler(nodes.slice(hit.seg, hit.seg + 2)).length) * hit.t;
      const room = r.length - textWidth(text(), 9);
      S.off = room > 1 ? Math.max(0, Math.min(1, (s - textWidth(text(), 9) / 2) / room)) : 0;
      paint();
    };
    board.svg.addEventListener("pointerdown", (e) => { if (!S.on) return; e.preventDefault(); board.svg.setPointerCapture(e.pointerId); held = true; slide(e); });
    board.svg.addEventListener("pointermove", (e) => held && slide(e));
    const up = () => { if (held) { held = false; did("off"); } };
    board.svg.addEventListener("pointerup", up);
    board.svg.addEventListener("pointercancel", up);
    paint();
    api.say(S.on ? "Vuốt dọc đường để dịch chữ. Nó vẫn là chữ." : "Remove from Path: chữ trở lại thẳng hàng.");
    const step = (d) => { S.off = Math.max(0, Math.min(1, Math.round((S.off + d) * 10) / 10)); sfx.tick(); paint(); did("off"); };
    api.bar(null, [{ k: "left", label: "◀ Dịch", tone: "third", off: !S.on, fn: () => step(-0.2) }, { k: "right", label: "Dịch ▶", tone: "third", off: !S.on, fn: () => step(0.2) },
      { k: "txt", label: "Đổi chữ", tone: "third", fn: () => { S.txt++; did("txt"); api.render(); } },
      { k: "col", label: "Đổi màu", tone: "half", dot: ink().c, aria: "Đổi màu, đang là " + ink().n, fn: () => { S.col++; did("col"); api.render(); } },
      { k: "off", label: S.on ? "Remove from Path" : "Put on Path", tone: S.on ? "half" : "half main", fn: () => { S.on = !S.on; did("path"); api.render(); } }]);
    if (S.edits.length > 1) api.finish();
  },
};

const SHAPE_IDS = Object.keys(PATHS);
export const cardAct = (hooks) => ({
  title: "Thiệp khai trương",
  reset(S) { S.card = null; },
  render(api) {
    const S = api.S;
    S.card ||= { shape: "arc", txt: 1, col: 1, off: 0.5, made: false };
    const c = S.card, host = el("div", {});
    api.world.append(guest(c.made ? "happy" : "think", c.made ? "“Thiệp đẹp, gửi khách liền!”" : "“Làm thiệp mời khai trương nhé.”"), host);
    createBoard(host, { doc: card(c), label: `Thiệp: chữ ${TEXTS[c.txt % 3]} theo ${PATHS[c.shape].name}`, select: false });
    api.say("Chọn đường, chữ, màu cho thiệp.");
    const change = (fn) => () => { fn(); c.made = true; sfx.clack(1); api.save(); api.render(); };
    const list = [{ k: "shape", label: PATHS[c.shape].name, aria: "Đổi đường dẫn, đang là " + PATHS[c.shape].name, tone: "third", fn: change(() => {
      c.shape = SHAPE_IDS[(SHAPE_IDS.indexOf(c.shape) + 1) % SHAPE_IDS.length];
      c.off = c.shape === "circle" ? 0 : 0.5;
    }) }, { k: "txt", label: "Đổi chữ", tone: "third", fn: change(() => c.txt++) },
    { k: "col", label: "Màu", dot: INKS[c.col % INKS.length].c, aria: "Đổi màu, đang là " + INKS[c.col % INKS.length].n, tone: "third", fn: change(() => c.col++) }];
    if (c.made) list.push({ k: "clip", label: "Clip chữ chạy", tone: "main", wide: true, fn: () => shareClip(c) }, { k: "photo", label: "Ảnh thiệp", fn: () => sharePhoto(c) },
      { k: "so", label: "Sổ tay", fn: hooks.openBook });
    api.bar(null, list);
    if (c.made) api.finish();
  },
});
