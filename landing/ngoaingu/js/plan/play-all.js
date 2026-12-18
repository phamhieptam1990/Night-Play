/* "Nghe tất cả" của thẻ Câu ngắn: đọc lần lượt từng câu, câu đang đọc sáng lên (hàng + nút loa), nút "Nghe tất cả" ở trạng thái đang bật (đổi icon thành ■, bấm lại = dừng).
   Hết câu cuối thì gọi onDone; bấm loa của hàng khác / bấm dừng thì tự gỡ trạng thái. */
import { speakBest, stopSpeak, voiceKind } from "../learn/speak-best.js";
import { icon } from "../icons.js";
export function playAll({ rows, btns, all, texts, lang, rate, onNoVoice, onDone }) {
  let tok = 0;
  const ic = all.querySelector(".ic, svg");
  const clear = () => {
    tok++;
    rows.forEach((r, i) => { r.classList.remove("playing"); btns[i].classList.remove("speaking"); delete btns[i].dataset.voice; });
    delete all.dataset.voice;
    all.classList.remove("speaking");
    all.setAttribute("aria-pressed", "false");
    if (ic && all.firstChild !== ic) all.replaceChild(ic, all.firstChild);
  };
  const stopIc = icon("stop", 22);
  const seq = (i, my) => {
    if (my !== tok) return;
    rows.forEach((r, k) => { r.classList.toggle("playing", k === i); btns[k].classList.toggle("speaking", k === i); });
    if (i >= texts.length) { clear(); return onDone && onDone(); }
    const ok = speakBest(texts[i], lang, { rate: rate(), onstart: () => { btns[i].dataset.voice = voiceKind(); all.dataset.voice = voiceKind(); }, onend: () => setTimeout(() => seq(i + 1, my), 450) });
    if (!ok) { clear(); onNoVoice && onNoVoice(); }
  };
  rows.forEach((r, i) => btns[i].addEventListener("click", () => { if (tok && all.classList.contains("speaking")) clear(); }));
  all.addEventListener("click", () => {
    if (all.classList.contains("speaking")) { clear(); stopSpeak(); return; }
    all.classList.add("speaking");
    all.setAttribute("aria-pressed", "true");
    if (ic) all.replaceChild(stopIc, all.firstChild);
    seq(0, ++tok);
  });
}
