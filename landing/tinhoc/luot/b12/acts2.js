/* Cảnh 3: ném đơn hàng sang bàn GIMP hay bàn Inkscape. Cảnh 4: các tấm kính (lớp), đổi thứ tự, ẩn. */
import { el, announce } from "../core/ui.js";
import { picture } from "../core/draw-render.js";
import { art, guest } from "../core/draw-ui.js";
import { sfx } from "../core/sound.js";
import { ORDERS, storefront, GLASS, GLASS_START, stackDoc } from "./docs.js";

const DESK = { gimp: "GIMP\nbàn ảnh", ink: "Inkscape\nbàn vectơ" };

export const deskAct = {
  title: "Đơn hàng về bàn nào",
  reset(S) { S.order = 0; S.desk = ""; },
  render(api) {
    const S = api.S, done = S.order >= ORDERS.length, order = ORDERS[Math.min(S.order, ORDERS.length - 1)], ok = S.desk === order.desk;
    if (done) {
      api.world.append(guest("happy", "“Đồ xịn mà phần mềm không tốn đồng nào!”"), art(storefront(ORDERS[0], "ink"), "Quán treo biển nét"));
      api.say("Inkscape, GIMP đều miễn phí. Chọn theo việc.");
      api.bar("Inkscape: vẽ vectơ. GIMP: chỉnh ảnh bitmap.", [{ k: "back", label: "Làm lại 3 đơn", tone: "back", fn: api.rewind }]);
      return api.finish();
    }
    const head = el("p", { class: "tag", text: `Đơn ${S.order + 1}/3: ${order.ask}` });
    const card = S.desk ? art(storefront(order, S.desk), ok ? "Kết quả đạt: " + order.good : "Kết quả lỗi: " + order.bad, ok ? "good" : "bad")
      : guest("wow", "“" + order.ask + ", em làm ở bàn nào?”", true);
    api.world.append(head, card);
    api.say(!S.desk ? "Đưa đơn này sang bàn nào?" : ok ? "✓ " + order.good : "✕ " + order.bad);
    const send = (d) => () => { S.desk = d; d === order.desk ? api.good() : api.bad(); api.render(); };
    if (ok) return api.bar(null, [{ k: "nextorder", label: S.order === 2 ? "Xong cả 3 đơn" : "Đơn tiếp theo", tone: "main", wide: true,
      fn: () => { S.order++; S.desk = ""; api.render(); } }]);
    /* ném thẻ: vuốt sang trái là bàn GIMP, sang phải là bàn Inkscape */
    let x0 = null;
    card.style.touchAction = "none";
    card.addEventListener("pointerdown", (e) => { x0 = e.clientX; card.setPointerCapture(e.pointerId); });
    card.addEventListener("pointermove", (e) => { if (x0 !== null) card.style.transform = `translateX(${e.clientX - x0}px) rotate(${(e.clientX - x0) / 20}deg)`; });
    const drop = (e) => {
      const d = x0 === null || e.type === "pointercancel" ? 0 : e.clientX - x0;
      x0 = null;
      card.style.transform = "";
      if (Math.abs(d) > 60) send(d < 0 ? "gimp" : "ink")();
    };
    card.addEventListener("pointerup", drop);
    card.addEventListener("pointercancel", drop);
    api.bar("Chạm một bàn, hoặc vuốt đơn sang trái, phải.", ["gimp", "ink"].map((d) => ({ k: "d-" + d, label: DESK[d], tone: "two", on: S.desk === d, fn: send(d) })));
  },
};

export const layerAct = {
  title: "Bóc từng tấm kính",
  reset(S) { S.stack = null; S.off = []; S.pick = ""; S.moved = false; S.hid = false; },
  render(api) {
    const S = api.S;
    S.stack ||= [...GLASS_START];
    const view = art(stackDoc(S.stack, S.off), "Tranh nhìn thẳng từ trên xuống");
    const tray = el("div", { class: "tray", role: "group", "aria-label": "Các tấm kính, từ dưới lên trên" });
    S.stack.forEach((id, i) => {
      const off = S.off.includes(id);
      const b = el("button", { type: "button", class: "glass" + (off ? " off" : ""), "data-k": "g-" + id, "aria-pressed": String(S.pick === id),
        "aria-label": `${GLASS[id].name}, lớp ${i + 1} từ dưới${off ? ", đang ẩn" : ""}` },
      [picture({ ...stackDoc([id]), bg: "none" }), el("span", { text: `${i + 1}. ${GLASS[id].name}${off ? " (ẩn)" : ""}` })]);
      /* chạm để chọn, vuốt lên hoặc xuống để nhấc tấm kính ra (ẩn) */
      let y0 = null, swiped = false;
      b.addEventListener("pointerdown", (e) => { y0 = e.clientY; swiped = false; b.setPointerCapture(e.pointerId); });
      b.addEventListener("pointerup", (e) => { if (y0 !== null && Math.abs(e.clientY - y0) > 36) { swiped = true; S.pick = id; hide(); } y0 = null; });
      b.addEventListener("click", () => { if (swiped) return; sfx.tick(); S.pick = id; announce("Chọn " + GLASS[id].name); api.render(); });
      tray.append(b);
    });
    api.world.append(view, el("p", { class: "arrow", text: "dưới → trên" }), tray);
    function hide() {
      const id = S.pick;
      S.off = S.off.includes(id) ? S.off.filter((x) => x !== id) : [...S.off, id];
      S.hid = true;
      sfx.swoosh();
      api.render();
    }
    function move(d) {
      const i = S.stack.indexOf(S.pick), j = i + d;
      if (i < 0 || j < 0 || j >= S.stack.length) return;
      [S.stack[i], S.stack[j]] = [S.stack[j], S.stack[i]];
      S.moved = true;
      api.render();
    }
    const starUp = S.stack.indexOf("star") > S.stack.indexOf("sky") && !S.off.includes("star");
    if (starUp && S.moved) {
      api.say(S.hid ? "Vẽ sau nằm trên. Ẩn một lớp là lộ lớp dưới." : "Sao ra rồi! Giờ thử ẩn một lớp.");
      if (S.hid) api.finish();
    } else if (S.off.length) api.say("Ẩn tấm nào, hình tấm đó biến mất.");
    else api.say("Ngôi sao trốn đâu? Chọn tấm kính, đổi chỗ.");
    const i = S.stack.indexOf(S.pick), has = i >= 0;
    api.bar(has ? `Đang chọn: ${GLASS[S.pick].name}.` : "Vẽ sau thì nằm trên, che tấm dưới.", [
      { k: "down", label: "▼ Xuống", off: !has || i === 0, fn: () => move(-1) }, { k: "up", label: "▲ Lên", off: !has || i === S.stack.length - 1, fn: () => move(1) },
      { k: "hide", label: has && S.off.includes(S.pick) ? "Hiện" : "Ẩn", off: !has, fn: hide }, { k: "redo", label: "Xếp lại", tone: "back", fn: api.rewind }]);
  },
};
