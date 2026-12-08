/* Màn "gọi" của chat học thử: linh vật lớn + 4 thanh sóng + dòng trạng thái + phụ đề; hội thoại đầy đủ nằm trong ngăn kéo.
   Chỉ dựng DOM và đổi chữ/trạng thái; logic chat ở rp-chat.js, giọng ở rp-voice.js. */
import { el } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
import { glyph } from "./rp-glyph.js";
import { more } from "./rp-more.js";
import { create as subtitle, live } from "./rp-sub.js";
const TX = {
  vi: { listen: "Đang nghe…", think: "Đang nghĩ…", speak: "Đang nói…", idle: "Đến lượt bạn", tap: "Bấm micro để nói", list: "Hội thoại", close: "Đóng", end: "Kết thúc", mic: "Nói chuyện", h0: "Bấm micro để nói", h1: "Đang nghe… nói xong bấm để gửi", menu: "Menu" },
  en: { listen: "Listening…", think: "Thinking…", speak: "Speaking…", idle: "Your turn", tap: "Tap the mic to talk", list: "Chat", close: "Close", end: "End", mic: "Talk", h0: "Tap the mic to talk", h1: "Listening… tap when you are done", menu: "Menu" },
};
/* phụ đề karaoke (rp-sub.js): từng câu một, từ đang đọc sáng theo giọng; lịch sử đầy đủ ở ngăn kéo "Hội thoại" */
export function buildCall(ui, canMic, lang) {
  const x = TX[ui] || TX.en,
    stage = el("div", "rp-stage"),
    slot = el("div", "rp-mascot-slot"),
    top = el("div", "rp-top"),
    wave = el("span", "rp-wave"),
    status = el("p", "rp-status"),
    sub = el("p", "rp-sub"),
    me = el("p", "rp-me"),
    card = el("div", "rp-ucard"),
    hint = el("p", "rp-ucard-h"),
    note = el("p", "rp-notice"),
    sheet = el("div", "rp-sheet"),
    scrim = el("div", "rp-scrim"),
    sh = el("div", "rp-sheet-h"),
    sheetSub = el("small", "rp-sheet-sub"),
    host = el("div", "rp-sheet-body"),
    mic = el("button", "rp-umic"),
    close = el("button", "rp-sheet-x");
  wave.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 4; i++) wave.appendChild(el("i"));
  status.setAttribute("role", "status");
  close.append(glyph("close", 22));
  close.type = "button";
  close.setAttribute("aria-label", x.close);
  const ttl = el("div", "rp-sheet-t");
  ttl.append(el("b", "", x.list), sheetSub);
  sh.append(ttl, close);
  sheet.append(sh, host);
  sheet.hidden = scrim.hidden = true;
  const fx = el("span", "rpt-fx"),
    sp = el("span", "rpt-sp");
  fx.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 5; i++) sp.appendChild(el("i"));
  fx.append(el("span", "rpt-ring"), sp);
  top.append(slot, fx);
  let goT = 0;
  mic.type = "button";
  mic.setAttribute("aria-label", x.mic);
  mic.append(icon("g-mic", 34));
  card.append(hint, me, mic);   // thẻ người học: gợi ý + chữ đang nói (stream) + micro; ẩn khi linh vật nói (rp-ucard.css)
  stage.append(top, wave, status, sub, note);   // thẻ người học nằm ngoài stage, sát đáy màn (chat.js)
  stage.dataset.st = "idle";
  let began = false;   // đã có ít nhất một lượt AI nói/nghĩ
  card.classList.add("off");
  setTimeout(() => { began = true; if (stage.dataset.st === "idle" || stage.dataset.st === "listen") card.classList.remove("off"); }, 8000);   // dự phòng: AI không mở đầu (lỗi/chế độ cơ bản) → vẫn hiện thẻ
  const subs = subtitle(sub),
    mine = live(me, lang),
    dots = el("span", "rps-dots");
  dots.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 3; i++) dots.appendChild(el("i"));
  const api = {
    stage, sheet, scrim, slot, host, mic, card, close, sheetSub, x, input: null,
    state(s, inCall) {
      stage.dataset.st = s;
      if (s === "listen" || !inCall) card.classList.remove("sent");   // mic mờ (đã gửi) cho tới khi nghe lượt mới / thoát gọi
      if (s === "speak" || s === "think") began = true;
      card.classList.toggle("off", s === "speak" || s === "think" || !began);   // chưa có lượt AI nào: ẩn sẵn (tránh hiện rồi ẩn khi AI mở đầu); sau lượt đầu mới hiện   // linh vật nói/nghĩ: ẩn thẻ + mic, nói xong tự hiện (giữ chỗ để không giật bố cục)
      hint.textContent = inCall && canMic ? x.h1 : "";   // chờ bấm micro: không hiện chữ "Bấm micro để nói" (nhãn nằm ở aria-label của nút micro)
      /* dòng trạng thái KHÔNG hiện chữ (Đang nghe/nói/nghĩ, Đến lượt bạn): chỉ giữ cho trình đọc màn hình; trạng thái nhìn thấy qua linh vật, sóng và ba chấm */
      const sr = el("span", "rps-sr", s === "idle" ? (canMic && !inCall ? x.tap : x.idle) : x[s]);
      status.replaceChildren(...(s === "think" ? [dots, sr] : [sr]));
    },
    sub: subs,
    /* chữ người học: live=true -> đang nói (mờ nghiêng + con trỏ), finLen = phần đã chốt */
    me: (t, finLen, isLive) => (card.classList.toggle("has", !!t), mine.set(t || "", finLen, isLive)),
    note: (t, full) => more(note, t, full),
    /* chuyển lượt (rp-turn.css): chạy lại hoạt ảnh bằng cách gỡ lớp rồi gắn ở khung sau, không đọc layout */
    turn() {
      clearTimeout(goT);
      stage.classList.remove("rpt-go");
      requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add("rpt-go")));
      goT = setTimeout(() => stage.classList.remove("rpt-go"), 3000);   // hoạt ảnh tự dừng ở trạng thái gốc; gỡ lớp chỉ để dọn
    },
    open(v) {
      sheet.hidden = scrim.hidden = !v;
      if (v) host.querySelector(".ng-input")?.focus({ preventScroll: true });
    },
  };
  close.onclick = scrim.onclick = () => api.open(false);
  sheet.addEventListener("keydown", (e) => e.key === "Escape" && api.open(false));
  /* vuốt xuống ở thanh kéo/tiêu đề để đóng */
  let y0 = null;
  sh.addEventListener("pointerdown", (e) => (y0 = e.clientY));
  sh.addEventListener("pointerup", (e) => (y0 != null && e.clientY - y0 > 60 && api.open(false), (y0 = null)));
  sh.addEventListener("pointercancel", () => (y0 = null));
  return api;
}
