/* Cảnh 1: hỏi khách rồi mới vẽ (thiết kế là truyền thông điệp). Cảnh 2: hộp đơn hàng (sản phẩm đồ hoạ). */
import { el } from "../core/ui.js";
import { picture } from "../core/draw-render.js";
import { guest, art } from "../core/draw-ui.js";
import { draft, ORDERS } from "./docs.js";

const ASK = [{ id: "sell", q: "Quán bán gì ạ?", a: "Trà sữa và bánh mèo đó em." }, { id: "who", q: "Bán cho ai ạ?", a: "Học sinh tan trường ghé uống." },
  { id: "where", q: "Treo ở đâu ạ?", a: "Trước cổng, đi ngang phải đọc được." }];
const MISS = { sell: "“Sang thì sang, mà bán gì đâu?”", who: "“Học trò nhìn cái này không thấy vui.”", where: "“Đứng ngoài đường đọc không ra chữ.”" };

export const briefAct = {
  title: "Khách: làm sang lên",
  reset(S) { S.asked = []; S.sent = false; },
  render(api) {
    const S = api.S, last = ASK.find((x) => x.id === S.asked[S.asked.length - 1]);
    const miss = ASK.find((x) => !S.asked.includes(x.id));
    const ok = !miss;
    const speech = S.sent ? (ok ? "“Đúng quán của cô rồi!”" : MISS[miss.id]) : last ? last.a : "“Làm sang lên, mai lấy.”";
    api.world.append(guest(S.sent ? (ok ? "happy" : "sad") : last ? "think" : "wow", speech),
      art(draft(S), "Bản nháp áp phích: " + (S.asked.length ? "đã đổi theo câu trả lời" : "chung chung, chỉ có chữ sang trọng")));
    if (S.sent) {
      api.say(ok ? "Thiết kế đồ hoạ là truyền đúng thông điệp!" : "Đẹp mà sai ý: khách không nhận.");
      api.bar(null, [{ k: "back", label: ok ? "Làm lại từ đầu" : "Tua lại, hỏi thêm", tone: "back", fn: () => { S.sent = false; if (ok) S.asked = []; api.render(); } }]);
      return api.finish(ok);
    }
    api.say(S.asked.length ? "Nháp đổi hẳn! Hỏi tiếp hay gửi?" : "Khách giục. Hỏi đã hay vẽ luôn?");
    const list = ASK.map((x) => ({ k: "q-" + x.id, label: x.q, on: S.asked.includes(x.id), off: S.asked.includes(x.id), fn: () => { S.asked.push(x.id); api.render(); } }));
    list.push({ k: "send", label: "Gửi khách xem", tone: "main", fn: () => { S.sent = true; ASK.every((x) => S.asked.includes(x.id)) ? api.good() : api.bad(); api.render(); } });
    api.bar(null, list);
  },
};

export const boxAct = {
  title: "Mở hộp đơn hàng",
  reset(S) { S.got = []; S.note = null; },
  render(api) {
    const S = api.S, left = ORDERS.filter((o) => !S.got.includes(o.id)), cur = left[0];
    const shelf = el("div", { class: "shelf5", role: "img", "aria-label": `Kệ đã làm được ${S.got.filter((id) => ORDERS.find((o) => o.id === id).yes).length} trên 5 sản phẩm` },
      ORDERS.filter((o) => o.yes).map((o) => el("div", { class: "slot" + (S.got.includes(o.id) ? " on" : "") }, S.got.includes(o.id) ? [picture(o.art())] : [el("b", { text: "?" })])));
    if (!cur) {
      api.world.append(guest("happy", "“Logo, áp phích, tờ rơi, bìa sách, trang web: đủ cả!”"), shelf);
      api.say("Đó đều là sản phẩm đồ hoạ.");
      api.bar("Bản nhạc và mã nguồn là việc của người khác.", [{ k: "back", label: "Mở hộp lại", tone: "back", fn: api.rewind }]);
      return api.finish();
    }
    const card = art(cur.art(), cur.name, "order");
    api.world.append(card, el("p", { class: "tag", text: cur.name }), shelf);
    const n = S.note;
    api.say(n ? n.text : "Đơn nào là việc của xưởng đồ hoạ?");
    const answer = (take) => {
      if (take === cur.yes) {
        S.got.push(cur.id);
        S.note = { text: cur.yes ? "Nhận! Lên kệ một món." : cur.why };
      } else {
        S.note = { text: cur.yes ? "Đơn đồ hoạ mà từ chối: khách đi tiệm khác!" : "Trả lại! " + cur.why };
        api.bad();
      }
      api.render();
    };
    /* vuốt ngang trên thẻ: phải là nhận, trái là chuyển đi */
    let x0 = null;
    card.addEventListener("pointerdown", (e) => { x0 = e.clientX; card.setPointerCapture(e.pointerId); });
    card.addEventListener("pointermove", (e) => { if (x0 !== null) card.style.transform = `translateX(${e.clientX - x0}px) rotate(${(e.clientX - x0) / 18}deg)`; });
    card.addEventListener("pointerup", (e) => {
      const d = x0 === null ? 0 : e.clientX - x0;
      x0 = null;
      card.style.transform = "";
      if (Math.abs(d) > 60) answer(d > 0);
    });
    card.addEventListener("pointercancel", () => { x0 = null; card.style.transform = ""; });
    api.bar(null, [{ k: "no", label: "✕ Chuyển đi", tone: "back", fn: () => answer(false) }, { k: "yes", label: "✓ Nhận đơn", tone: "main", fn: () => answer(true) }]);
  },
};
