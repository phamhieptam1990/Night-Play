/* Cảnh 1: xoay ngón quanh sao để đổi số đỉnh (Corners). Cảnh 2: kéo đỉnh trong đổi độ nhọn, vuốt mài tròn (Rounded). */
import { el } from "../core/ui.js";
import { createBoard } from "../core/draw-board.js";
import { guest } from "../core/draw-ui.js";
import { sfx } from "../core/sound.js";
import { starObj, tray } from "./docs.js";

const doc100 = (S) => tray([starObj(S, { y: 48 })], 100, 96);
const pct = (v) => Math.round(v * 100) + "%";

export const cornerAct = {
  title: "Số đỉnh của sao",
  reset(S) { S.n = 5; S.turned = false; },
  render(api) {
    const S = api.S;
    let who = guest("think", "“Cô muốn bánh sao 8 cánh.”");
    const host = el("div", {}), tag = el("p", { class: "tag" });
    api.world.append(who, host, tag);
    const board = createBoard(host, { doc: doc100(S), label: "Ngôi sao: xoay ngón quanh sao để đổi số đỉnh", select: false });
    const paint = () => {
      board.doc.layers = doc100(S).layers;
      board.render();
      tag.textContent = `Corners: ${S.n} đỉnh`;
      const next = S.n === 8 ? guest("happy", "“Đúng 8 cánh rồi!”") : guest("think", S.turned ? `“${S.n} cánh... cô cần 8.”` : "“Cô muốn bánh sao 8 cánh.”");
      who.replaceWith(next);
      who = next;
      api.say(S.turned ? "Corners là số đỉnh (số cánh) của sao." : "Đặt ngón lên sao rồi xoay vòng.");
    };
    const step = (d) => {
      const n = Math.max(3, Math.min(12, S.n + d));
      if (n === S.n) return;
      S.n = n;
      S.turned = true;
      sfx.clack(1);
      paint();
      api.save();
      if (S.n === 8) api.finish();
    };
    /* xoay quanh tâm: cứ 30 độ là thêm hoặc bớt một đỉnh */
    let last = null, sum = 0;
    const angle = (e) => { const [x, y] = board.at(e.clientX, e.clientY); return Math.atan2(y - 48, x - 50); };
    board.svg.addEventListener("pointerdown", (e) => { e.preventDefault(); board.svg.setPointerCapture(e.pointerId); last = angle(e); sum = 0; });
    board.svg.addEventListener("pointermove", (e) => {
      if (last === null) return;
      const a = angle(e);
      let d = a - last;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      last = a;
      sum += d;
      while (Math.abs(sum) >= Math.PI / 6) { const way = Math.sign(sum); sum -= (way * Math.PI) / 6; step(way); }
    });
    const end = () => { last = null; };
    board.svg.addEventListener("pointerup", end);
    board.svg.addEventListener("pointercancel", end);
    board.svg.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (d) { e.preventDefault(); e.stopPropagation(); step(d); }
    });
    paint();
    api.bar(null, [{ k: "less", label: "− 1 đỉnh", fn: () => step(-1) }, { k: "more", label: "+ 1 đỉnh", fn: () => step(1) }]);
    if (S.n === 8) api.finish();
  },
};

export const roundAct = {
  title: "Đỉnh nhọn hay tròn",
  reset(S) { S.ratio = 0.45; S.round = 0; S.shaped = false; },
  render(api) {
    const S = api.S;
    let who = guest("think", "“Bánh tròn đỉnh mới không đâm miệng.”");
    const host = el("div", {}), tag = el("p", { class: "tag" });
    api.world.append(who, host, tag);
    const board = createBoard(host, { doc: doc100(S), label: "Ngôi sao: kéo đỉnh trong, vuốt trên sao để mài tròn", select: false });
    const inner = () => {
      const a = -Math.PI / 2 + Math.PI / S.n, r = 36 * S.ratio;
      return [50 + r * Math.cos(a), 48 + r * Math.sin(a), a];
    };
    const paint = () => {
      board.doc.layers = doc100(S).layers;
      board.render();
      tag.textContent = `Tỉ lệ bán kính ${S.ratio.toFixed(2)} · Rounded ${pct(S.round)}`;
      const good = S.round >= 0.5;
      const next = !S.shaped ? guest("think", "“Bánh tròn đỉnh mới không đâm miệng.”")
        : guest(good ? "happy" : "sad", good ? "“Đỉnh tròn, ăn êm miệng!”" : "“Ui, nhọn quá, đâm môi!”");
      who.replaceWith(next);
      who = next;
      api.say(S.shaped ? "Tỉ lệ nhỏ: cánh nhọn. Rounded: đỉnh cong tròn." : "Kéo chấm vào, ra. Vuốt trên sao để mài.");
    };
    const moved = () => { S.shaped = true; paint(); api.save(); if (S.round >= 0.5) api.finish(); };
    board.setOverlay(() => {
      const [x, y] = inner();
      return [{ key: "ratio", label: "Đỉnh trong: kéo vào ra để đổi độ nhọn", x, y, shape: "diamond",
        drag(nx, ny) {
          S.ratio = Math.round(Math.max(0.2, Math.min(0.9, Math.hypot(nx - 50, ny - 48) / 36)) * 20) / 20;
          S.shaped = true;
          board.doc.layers = doc100(S).layers;
          tag.textContent = `Tỉ lệ bán kính ${S.ratio.toFixed(2)} · Rounded ${pct(S.round)}`;
        },
        end: moved }];
    });
    /* vuốt trên sao như mài: càng vuốt nhiều đỉnh càng tròn */
    let from = null, path = 0;
    board.svg.addEventListener("pointerdown", (e) => { e.preventDefault(); board.svg.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY]; path = 0; });
    board.svg.addEventListener("pointermove", (e) => {
      if (!from) return;
      path += Math.hypot(e.clientX - from[0], e.clientY - from[1]);
      from = [e.clientX, e.clientY];
      while (path > 40) { path -= 40; if (S.round < 1) { S.round = Math.round((S.round + 0.1) * 10) / 10; sfx.tick(); moved(); } }
    });
    const end = () => { from = null; };
    board.svg.addEventListener("pointerup", end);
    board.svg.addEventListener("pointercancel", end);
    paint();
    api.bar(null, [{ k: "sharp", label: "Làm nhọn", fn: () => { S.round = Math.max(0, Math.round((S.round - 0.2) * 10) / 10); moved(); } },
      { k: "sand", label: "Mài tròn", fn: () => { S.round = Math.min(1, Math.round((S.round + 0.2) * 10) / 10); moved(); } }]);
    if (S.round >= 0.5) api.finish();
  },
};
