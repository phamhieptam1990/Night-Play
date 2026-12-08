/* Câu nói của bài thi: micro (Web Speech / bộ nghe đám mây nếu có) ghi lời nói thành chữ; không có micro thì ô gõ có nhãn rõ. */
import { el, flash } from "./parts.js";
import * as Speech from "../learn/speech.js";
import { icon } from "../icons.js";
export function speakItem(q, A, X) {
  const { t } = X,
    w = el("div", "cs-exam-sp");
  if (!Speech.canListen()) {
    w.append(el("p", "cs-note cs-exam-fb", t("exam.noMic")));
    const ta = el("textarea", "ng-input cs-ta cs-exam-ta");
    ta.rows = 3;
    ta.maxLength = 700;
    ta.lang = X.lang || "en";
    ta.value = A.speaking[q.id] || "";
    ta.placeholder = t("exam.typeSpeak");
    ta.setAttribute("aria-label", t("exam.typeSpeak"));
    ta.oninput = () => ((A.speaking[q.id] = ta.value), X.onChange());
    w.append(ta);
    return w;
  }
  const mic = el("button", "cs-mic"),
    said = el("p", "cs-exam-said"),
    hint = el("p", "cs-note", t("exam.micHint"));
  let busy = false,
    stop = null;
  mic.type = "button";
  mic.append(icon("mic", 30));
  mic.setAttribute("aria-label", t("mic"));
  const paint = () => {
    const v = A.speaking[q.id] || "";
    said.hidden = !v;
    said.textContent = v ? t("exam.heard") + " " + v : "";
  };
  mic.onclick = () => {
    if (busy) return stop && stop();
    busy = true;
    mic.classList.add("on");
    hint.textContent = t("listening");
    stop = Speech.listen(X.lang || "en", {
      onText: (txt) => ((A.speaking[q.id] = txt), paint(), X.onChange()),
      onError: (code) => {
        hint.textContent = t(code === "denied" ? "micDenied" : code === "nospeech" ? "nospeech" : "noMic");
        if (code === "unsupported") flash(w, t("noMic"));
      },
      onEnd: () => ((busy = false), mic.classList.remove("on"), hint.textContent === t("listening") && (hint.textContent = t("exam.micHint"))),
    });
  };
  paint();
  w.append(mic, hint, said);
  return w;
}
