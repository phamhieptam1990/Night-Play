/* Cảnh 3: đóng khuôn tròn lên bột vuông (Union, Intersection, Difference). Cảnh 4: đảo khay, Difference luôn là hình dưới trừ hình trên. */
import { el } from "../core/ui.js";
import { createBoard } from "../core/draw-board.js";
import { guest } from "../core/draw-ui.js";
import { sfx } from "../core/sound.js";
import { DOUGH, OPS, opName, tray, mold, cookie, label, result } from "./docs.js";

const SQ = { t: "square", r: 25 }, RO = { t: "circle", r: 22 };
const fresh = () => ({ sq: [42, 54], ro: [66, 34] });
const at = (s, p) => ({ ...s, x: p[0], y: p[1] });
const opButtons = (S, key, pick) => OPS.map((o) => ({ k: "op-" + o.id, label: o.name, tone: "op", on: S[key] === o.id, fn: () => pick(o.id) }));

/* khay hai hình; swap = tròn nằm dưới. Trả { doc, loops } */
function sheet(pos, op, swap, marks) {
  const sq = at(SQ, pos.sq), ro = at(RO, pos.ro), bottom = swap ? ro : sq, top = swap ? sq : ro, idb = swap ? "ro" : "sq", idt = swap ? "sq" : "ro";
  const loops = op ? result(bottom, top, op) : [];
  const ghost = { fill: "rgba(0,0,0,0)", stroke: "#4b63a8", sw: 0.9 };
  const layers = op
    ? [...cookie("cake", loops), mold(idb, bottom, ghost), mold(idt, top, ghost)]
    : [mold(idb, bottom, { fill: DOUGH, stroke: "#9a5b10" }), mold(idt, top, { fill: "rgba(74,168,255,.55)" })];
  if (marks) layers.push(label("lb", bottom.x, bottom.y + bottom.r + 6 > 88 ? bottom.y - bottom.r - 5 : bottom.y + bottom.r + 6, "dưới", 7),
    label("lt", top.x, top.y - top.r - 5 < 6 ? top.y + top.r + 6 : top.y - top.r - 5, "trên", 7));
  return { doc: tray(layers), loops };
}
const LINE = {
  union: "Union (hợp): hai hình thành một, giữ hết.",
  inter: "Intersection (giao): chỉ còn phần chung.",
  diff: "Difference (trừ): hình dưới trừ hình trên.",
};

function bench(api, { key, swapKey, marks, mood }) {
  const S = api.S, pos = S[key];
  let who = guest(...mood(""));
  const host = el("div", {}), tag = el("p", { class: "tag" });
  api.world.append(who, host, tag);
  const op = () => S[key + "op"], swap = () => !!(swapKey && S[swapKey]);
  const board = createBoard(host, { doc: sheet(pos, op(), swap(), marks).doc, label: "Khay bánh: kéo khuôn để dời", handles: [],
    onChange: (o) => {
      if (o.id !== "sq" && o.id !== "ro") return;
      pos[o.id] = [o.x, o.y];
      redraw();
      api.save();
    } });
  function redraw() {
    const made = sheet(pos, op(), swap(), marks);
    board.doc.layers = made.doc.layers;
    board.render();
    const under = swap() ? "tròn" : "vuông", over = swap() ? "vuông" : "tròn";
    tag.textContent = op() ? `${opName(op())}: ${made.loops.length ? "ra miếng bánh" : "không còn miếng nào"} · dưới: ${under}` : `Dưới: ${under} · Trên: ${over}`;
    const next = guest(...mood(op()));
    who.replaceWith(next);
    who = next;
    api.say(op() ? LINE[op()] : marks ? "Chọn phép rồi đảo khay xem sao." : "Kéo khuôn tròn lên bột, rồi chọn phép.");
  }
  redraw();
  return { redraw };
}
export const cutterAct = {
  title: "Hợp, giao, trừ",
  reset(S) { S.c3 = fresh(); S.c3op = ""; S.c3seen = []; },
  render(api) {
    const S = api.S;
    S.c3 ||= fresh();
    S.c3seen ||= [];
    const b = bench(api, { key: "c3", mood: (op) => (!op ? ["think", "“Một khối bột, một khuôn. Ra bánh gì?”"]
      : op === "union" ? ["wow", "“Bánh to đùng, liền một miếng!”"] : op === "inter" ? ["think", "“Chỉ còn góc hai hình đè nhau.”"]
        : ["happy", "“Ồ, bị cắn mất một góc!”"]) });
    const pick = (id) => {
      S.c3op = id;
      if (!S.c3seen.includes(id)) S.c3seen.push(id);
      sfx.clack(1);
      api.render();
    };
    api.bar(null, opButtons(S, "c3op", pick).concat([{ k: "lift", label: "Nhấc khuôn", wide: true, off: !S.c3op, fn: () => { S.c3op = ""; api.render(); } }]));
    if (S.c3seen.length === 3) api.finish();
    return b;
  },
};
export const swapAct = {
  title: "Hình nào nằm dưới",
  reset(S) { S.c4 = fresh(); S.c4op = ""; S.swap = false; S.flips = []; },
  render(api) {
    const S = api.S;
    S.c4 ||= fresh();
    S.flips ||= [];
    bench(api, { key: "c4", swapKey: "swap", marks: true, mood: (op) => (op !== "diff" ? ["think", "“Đảo khay thì bánh có khác không?”"]
      : S.swap ? ["wow", "“Giờ tròn ở dưới: ra hình trăng!”"] : ["happy", "“Vuông ở dưới: vuông bị khuyết.”"]) });
    const note = () => { if (S.c4op === "diff" && !S.flips.includes(!!S.swap)) S.flips.push(!!S.swap); };
    note();
    const pick = (id) => { S.c4op = id; sfx.clack(1); api.render(); };
    api.bar(null, opButtons(S, "c4op", pick).concat([{ k: "swap", label: "⇅ Đảo khay", wide: true, tone: "back", fn: () => { S.swap = !S.swap; sfx.swoosh(); api.render(); } }]));
    if (S.flips.length === 2) api.finish();
  },
};
