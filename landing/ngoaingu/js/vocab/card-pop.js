/* Thẻ từ trên mobile (≤600px): "Cách viết" và "Luyện nói" mở popup đáy (js/vocab/more-pop.js) thay vì xổ trong thẻ.
   Viết: bảng hoạt hình thứ tự nét (writePanel). Nói: từ + cách đọc, nút mic lớn (chạm để nghe), thanh % khớp, nói lại. Kiểu: css/m-pop-card.css. */
import * as Speech from "../learn/speech.js";
import { score } from "../learn/scoring.js";
import { icon } from "../icons.js";
import { openPop } from "./more-pop.js";
const el = (tag, cls, txt) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (txt != null) n.textContent = txt;
  return n;
};
export async function writePop(e, t, btn) {
  const box = el("div", "m-pop-write");
  box.appendChild(await (await import("./write.js")).writePanel(e, t));
  openPop(t("v.write") + " · " + e.w, box, btn);
}
export function speakPop(e, t, btn, rd) {
  const vi = !/^en/i.test(document.documentElement.lang || "vi");
  const box = el("div", "m-pop-speak"), w = el("div", "m-ps-w", e.w);
  w.lang = e.lang;
  box.appendChild(w);
  if (rd) box.appendChild(el("div", "m-ps-r", rd));
  const mic = el("button", "m-ps-mic"), meter = el("div", "vc-meter m-ps-meter"), mi = el("i"), note = el("p", "m-ps-note");
  mic.type = "button";
  mic.appendChild(icon("mic", 34));
  meter.hidden = true;
  meter.appendChild(mi);
  note.setAttribute("role", "status");
  const hint = vi ? "Bấm mic rồi đọc to từ này." : "Tap the mic and say this word.";
  note.textContent = hint;
  let stop = null;
  const go = () => {
    if (mic.classList.contains("rec")) return;
    mic.classList.add("rec");
    mic.setAttribute("aria-label", vi ? "Đang nghe" : "Listening");
    note.className = "m-ps-note";
    note.textContent = vi ? "Đang nghe… hãy đọc to từ này." : "Listening… say this word.";
    Speech.cloudUnlock();
    stop = Speech.listen(e.lang, {
      onText: (x) => {
        const s = score(x, { a: e.w, r: e.lang === "ja" ? e.r : "", alt: [] }, e.lang, "voice");
        meter.hidden = false;
        mi.style.width = s.best + "%";
        meter.className = "vc-meter m-ps-meter " + (s.best >= 80 ? "ok" : s.best >= 50 ? "mid" : "low");
        note.textContent = t("v.heard", { x }) + " · " + t("v.match", { n: s.best });
        note.className = "m-ps-note " + (s.best >= 80 ? "ok" : "mid");
      },
      onError: (k) => { note.textContent = k === "denied" ? t("micDenied") : t("nospeech"); },
      onEnd: () => {
        mic.classList.remove("rec");
        mic.setAttribute("aria-label", vi ? "Nói lại" : "Say it again");
      },
    });
  };
  mic.setAttribute("aria-label", vi ? "Bắt đầu nói" : "Start speaking");
  mic.onclick = go;
  box.append(mic, meter, note);
  openPop(t("v.speak"), box, btn, () => { try { stop && stop(); } catch (er) {} });
  /* KHÔNG tự nghe khi mở: popup mở sau import() bất đồng bộ nên đã mất "cú chạm của người dùng" — Safari iOS từ chối nhận giọng.
     Người dùng chạm nút mic lớn = bắt đầu nghe hợp lệ ở mọi trình duyệt. */
  mic.focus({ preventScroll: true });
}
