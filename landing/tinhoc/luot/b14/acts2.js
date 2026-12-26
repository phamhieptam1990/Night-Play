/* Cảnh 4: hộp chữ nhật co cả khối, Object to Path rồi chỉ góc chạy (ra cái ly). Cảnh 5: vẽ đường bằng ngón, thả chữ lên. */
import { createBoard } from "../core/draw-board.js";
import { el } from "../core/ui.js";
import { guest } from "../core/draw-ui.js";
import { obj } from "../core/draw-model.js";
import { sfx } from "../core/sound.js";
import { anchor, pathObj, fromStroke, ruler } from "../core/draw-bezier.js";
import { paper, PATHS, onPath, loose, guide, INK } from "./docs.js";
import { stage } from "./acts1.js";

export const boxStart = () => [[26, 26], [74, 26], [74, 78], [26, 78]];
export const isCup = (p) => p[2][0] - p[3][0] < (p[1][0] - p[0][0]) * 0.8 && p[2][0] > p[3][0] && Math.min(p[2][1], p[3][1]) - Math.max(p[0][1], p[1][1]) > 18;
export function boxLayers(p, asPath) {
  const nodes = p.map(([x, y]) => anchor(x, y, x, y, x, y, "corner")), cupLike = asPath && isCup(p), out = [];
  if (cupLike) {
    const x = (p[1][0] + p[2][0]) / 2, y = (p[1][1] + p[2][1]) / 2;
    out.push(obj("ellipse", { id: "ear", x: x + 3, y, w: 18, h: 20, fill: "none", stroke: "#146a61", sw: 4, lock: true }));
  }
  out.push(pathObj(nodes, { id: "box", open: false, fill: cupLike ? "#2fb6a8" : "#ffbe45", stroke: cupLike ? "#146a61" : "#9a5b10", sw: 1.8 }));
  if (cupLike) out.push(pathObj([anchor(p[0][0] + 2, p[0][1] + 5), anchor(p[1][0] - 2, p[1][1] + 5)], { id: "tea", stroke: "#f2a93b", sw: 4 }));
  return out;
}

export const boxAct = {
  title: "Hình khối thành đường",
  reset(S) { S.box = boxStart(); S.asPath = false; S.pulled = false; },
  render(api) {
    const S = api.S;
    S.box ||= boxStart();
    const s = stage(api, {
      label: "Hộp: kéo góc; đổi thành đường thì từng góc chạy riêng", layers: () => boxLayers(S.box, S.asPath),
      mood: () => (S.asPath && isCup(S.box) ? ["happy", "“Ra cái ly rồi! Đáy hẹp xinh.”"] : ["think", "“Cô cần cái ly: miệng rộng, đáy hẹp.”"]),
      note: () => (S.asPath ? "Đối tượng đường: 4 điểm neo góc" : "Hình khối chữ nhật"),
    });
    const done = () => {
      if (S.asPath && isCup(S.box)) api.finish();
      s.refresh();
      api.say(S.asPath ? "Giờ mỗi điểm neo chạy riêng." : S.pulled ? "Cả hộp co theo: vẫn là chữ nhật." : "Kéo thử một góc hộp.");
      api.save();
    };
    s.board.setOverlay(() => S.box.map(([x, y], i) => ({ key: "b" + i, label: "Góc " + (i + 1), x, y, shape: S.asPath ? "diamond" : "circle",
      drag(nx, ny) {
        const v = [Math.max(6, Math.min(94, nx)), Math.max(6, Math.min(94, ny))];
        if (S.asPath) S.box[i] = v;
        else {
          /* chữ nhật: góc đối diện đứng yên, hai góc kề đi theo */
          const o = S.box[(i + 2) % 4];
          if (Math.abs(v[0] - o[0]) < 14 || Math.abs(v[1] - o[1]) < 14) return;
          S.box[i] = v;
          S.box[(i + 1) % 4] = i % 2 ? [v[0], o[1]] : [o[0], v[1]];
          S.box[(i + 3) % 4] = i % 2 ? [o[0], v[1]] : [v[0], o[1]];
        }
        S.pulled = true;
        s.live();
      },
      end: done })));
    api.say(S.asPath ? "Giờ mỗi điểm neo chạy riêng." : "Kéo thử một góc hộp.");
    api.bar(null, [{ k: "topath", label: "Object to Path", tone: "half", on: !!S.asPath, fn: () => {
      if (S.asPath) return;
      S.asPath = true; sfx.clack(1); api.render();
    } }, { k: "again", label: "Làm hộp mới", tone: "half", fn: () => { this.reset(S); api.render(); } }]);
    if (S.asPath && isCup(S.box)) api.finish();
  },
};

export const drawAct = {
  title: "Đặt chữ lên đường",
  reset(S) { S.path = null; S.put = false; },
  render(api) {
    const S = api.S, host = el("div", {}), tag = el("p", { class: "tag" });
    let off = S.put ? 0.5 : 0, stroke = null;
    const layers = () => {
      if (stroke) return [loose("CHÚC MỪNG"), pathObj(stroke.map((p) => anchor(p[0], p[1])), { id: "ink", stroke: INK, sw: 1.6 })];
      const out = S.path ? [guide(S.path)] : [];
      return out.concat(S.put ? onPath(S.path, { text: "CHÚC MỪNG", off }) : [loose("CHÚC MỪNG")]);
    };
    api.world.append(guest(S.put ? "happy" : "think", S.put ? "“Chữ bò theo đường, mê quá!”" : "“Vẽ một đường cho câu chúc đi.”"), host, tag);
    const board = createBoard(host, { doc: paper(layers()), label: "Vẽ một đường bằng ngón tay", select: false });
    const paint = () => {
      board.doc.layers = layers();
      board.render();
      tag.textContent = S.put ? "Put on Path: chữ nằm trên đường" : S.path ? "Có đường rồi, thả chữ lên" : "Chữ đang nằm thẳng";
    };
    const set = (nodes) => { S.path = nodes; S.put = false; api.save(); api.render(); };
    board.svg.addEventListener("pointerdown", (e) => { e.preventDefault(); board.svg.setPointerCapture(e.pointerId); stroke = [board.at(e.clientX, e.clientY)]; });
    board.svg.addEventListener("pointermove", (e) => {
      if (!stroke) return;
      const p = board.at(e.clientX, e.clientY), q = stroke[stroke.length - 1];
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5) return;
      stroke.push([Math.max(4, Math.min(96, p[0])), Math.max(8, Math.min(96, p[1]))]);
      paint();
    });
    const up = () => {
      if (!stroke) return;
      const pts = stroke;
      stroke = null;
      if (pts.length > 3) {
        /* vẽ từ phải sang trái thì đảo lại, chữ không bị lộn ngược */
        if (pts[0][0] > pts[pts.length - 1][0]) pts.reverse();
        const nodes = fromStroke(pts, 5);
        if (ruler(nodes).length > 30) return set(nodes);
        api.say("Đường ngắn quá, vẽ dài hơn nhé.");
      }
      paint();
    };
    board.svg.addEventListener("pointerup", up);
    board.svg.addEventListener("pointercancel", up);
    paint();
    api.say(S.put ? "Put on Path: chữ uốn theo đường đã chọn." : S.path ? "Bấm Put on Path để thả chữ lên." : "Vuốt ngón vẽ một đường cong.");
    api.bar(null, [{ k: "arc", label: PATHS.arc.name, tone: "half", fn: () => set(PATHS.arc.make()) },
      { k: "wave", label: PATHS.wave.name, tone: "half", fn: () => set(PATHS.wave.make()) },
      { k: "put", label: "Put on Path", tone: "main", wide: true, off: !S.path || S.put, fn: () => {
        S.put = true; api.good(); api.save(); api.render();
      } }]);
    if (S.put) {
      /* chữ bò từ đầu đường ra giữa */
      let k = 0;
      const crawl = () => { off = (++k / 24) * 0.5; paint(); if (k < 24) api.later(40, crawl); };
      off = 0;
      paint();
      crawl();
      api.finish();
    }
  },
};
