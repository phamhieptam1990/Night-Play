/* Cảnh 3: kéo cụm chữ khi chưa gom và khi đã Group. Cảnh 4: vuốt nền lên trên cùng rồi kéo xuống. */
import { el } from "../core/ui.js";
import { createBoard } from "../core/draw-board.js";
import { art } from "../core/draw-ui.js";
import { makeDoc } from "../core/draw-model.js";
import { sfx } from "../core/sound.js";
import { flyer, part, flags, backdrop, group, bubbleItems, THEMES, E } from "../core/draw-flyer.js";

/* bong bóng, chữ, chấm sao: ba mảnh rời (hoặc một nhóm) đặt quanh (cx, cy) */
const START = [50, 76];
const loose = (at) => {
  const [shape, text] = bubbleItems();
  const star = E(20, -15, 9, 9, "#ffcf3d", { id: "star", stroke: "#14243f", sw: 1 });
  return [shape, text, star].map((o) => ({ ...o, x: o.x + at[0], y: o.y + at[1] }));
};
function cluster(S) {
  const pos = S.pos || [START, START, START];
  const items = [0, 1, 2].map((i) => loose(pos[i])[i]);
  return S.grouped ? [group("bunch", items, pos[0][0], pos[0][1] - 3, 62, 36)] : items;
}
const IDS = ["bshape", "btext", "star"];
export const groupAct = {
  title: "Gom thành nhóm",
  reset(S) { S.grouped = false; S.pos = null; S.moved = false; S.split = false; },
  render(api) {
    const S = api.S, host = el("div", {});
    api.world.append(host);
    const base = [backdrop(THEMES[0]), flags(THEMES[0]), part("head", 50, 30, 84, 36), part("txt", 50, 134, 66, 24)].map((o) => ({ ...o, lock: true }));
    const doc = makeDoc(100, 150, [...base, ...cluster(S)], "#ffffff");
    const board = createBoard(host, { doc, label: "Tờ rơi. Kéo bong bóng bằng ngón tay, hoặc Enter rồi phím mũi tên", handles: S.grouped ? ["scale"] : [],
      onChange: (o) => moved(o) });
    let dirty = false;
    function moved(o) {
      if (o.id === "bunch") {
        const [x, y] = [o.x, o.y + 3], old = S.pos || [START, START, START], dx = x - old[0][0], dy = y - old[0][1];
        S.pos = old.map((p) => [p[0] + dx, p[1] + dy]);
        S.moved = true;
      } else {
        const i = IDS.indexOf(o.id), pos = (S.pos || [START, START, START]).map((p) => [...p]), ref = loose(START)[i];
        pos[i] = [o.x - (ref.x - START[0]), o.y - (ref.y - START[1])];
        S.pos = pos;
        S.split = true;
      }
      dirty = true;
      words();
      api.save();
    }
    function words() {
      api.say(S.grouped ? (S.moved ? "✓ Cả cụm đi cùng nhau!" : "Đã gom. Kéo thử bong bóng.")
        : S.split ? "✕ Mỗi mảnh một nơi!" : "Kéo bong bóng sang chỗ khác xem.");
      if (S.grouped && S.moved) api.finish();
    }
    board.svg.addEventListener("pointerup", () => dirty && api.render());
    words();
    const nudge = () => {
      const id = S.grouped ? "bunch" : "bshape", o = board.doc.layers.find((x) => x.id === id);
      o.x = o.x > 55 ? 38 : 66; o.y = o.y > 90 ? 76 : 100;
      moved(o);
      sfx.tick();
      api.render();
    };
    api.bar(S.grouped ? "Group: dời, co giãn một lần cả cụm." : "Chưa gom: mỗi hình là một đối tượng.", [
      { k: "nudge", label: "Dời đi", fn: nudge },
      { k: "group", label: S.grouped ? "Ungroup (tách)" : "Group (gom)", tone: "main", fn: () => {
        S.grouped = !S.grouped;
        if (S.grouped) { S.pos = null; S.split = false; S.moved = false; }
        api.render();
      } },
    ]);
  },
};

const NAMES = { bg: "Nền", flags: "Dây cờ", pic: "Sách", head: "Chữ" };
const TO_TOP = ["flags", "pic", "head", "bg"], NORMAL = ["bg", "flags", "pic", "head"];
function stack(order) {
  const t = THEMES[0], make = { bg: () => backdrop(t), flags: () => flags(t), head: () => part("head", 50, 40, 84, 40), pic: () => part("pic", 50, 100, 82, 56) };
  return makeDoc(100, 140, order.map((id) => make[id]()), "#ffffff");
}
export const layerAct = {
  title: "Nền nằm lớp nào",
  reset(S) { S.order = null; S.top = false; S.back = false; },
  render(api) {
    const S = api.S, order = S.order || NORMAL, at = order.indexOf("bg");
    const covered = at === order.length - 1;
    const paper = art(stack(order), covered ? "Nền che hết, không còn thấy chữ" : "Tờ rơi, nền nằm dưới", covered ? "bad" : at === 0 && S.top ? "good" : "");
    const list = el("ol", { class: "layers", "aria-label": "Các lớp, từ trên xuống dưới" },
      [...order].reverse().map((id) => el("li", { class: id === "bg" ? "me" : "", text: NAMES[id] })));
    api.world.append(el("div", { class: "layrow" }, [paper, el("div", { class: "laycol" }, [el("p", { text: "trên" }), list, el("p", { text: "dưới" })])]));
    const move = (to) => {
      const next = order.filter((id) => id !== "bg");
      next.splice(Math.max(0, Math.min(3, to)), 0, "bg");
      S.order = next;
      if (to >= 3) { S.top = true; api.bad(); } else if (to <= 0 && S.top) { S.back = true; api.good(); }
      api.render();
    };
    /* vuốt trên tờ: lên = đưa nền lên trên cùng, xuống = đưa nền về đáy */
    let y0 = null;
    paper.style.touchAction = "none";
    paper.addEventListener("pointerdown", (e) => { y0 = e.clientY; paper.setPointerCapture(e.pointerId); });
    paper.addEventListener("pointerup", (e) => {
      const d = y0 === null ? 0 : e.clientY - y0;
      y0 = null;
      if (Math.abs(d) > 40) move(d < 0 ? 3 : 0);
    });
    api.say(covered ? "✕ Nền lên trên: mất hết chữ!" : S.back ? "✓ Vẽ nền trước: nền nằm dưới." : "Vuốt tờ lên: đưa nền lên trên.");
    api.bar(covered ? "Vuốt xuống để trả nền về đáy." : "Hình vẽ sau nằm lớp trên.", [
      { k: "up", label: "Nền lên trên", on: covered, fn: () => move(3) },
      { k: "down", label: "Nền xuống đáy", on: at === 0, fn: () => move(0) },
    ]);
    if (S.back && at === 0) api.finish();
  },
};
