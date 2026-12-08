/* Các phần của bài thi: câu hỏi nghe/đọc (lựa chọn), viết (ô chữ), nói (micro hoặc ô gõ). Đáp án ghi vào A (answers). */
import { el, speakBtn } from "./parts.js";
import { loc } from "./data.js";
import { speakItem } from "./exam-speak.js";
const isText = (sec) => sec === "writing" || sec === "speaking";
function choices(q, A, sec, onPick) {
  const w = el("div", "cs-choices");
  w.setAttribute("role", "radiogroup");
  const mark = () => [...w.children].forEach((x, k) => (x.classList.toggle("on", A[sec][q.id] === k), x.setAttribute("aria-checked", String(A[sec][q.id] === k))));
  q.choices.forEach((c, i) => {
    const b = el("button", "cs-choice", String(c));
    b.type = "button";
    b.setAttribute("role", "radio");
    b.onclick = () => ((A[sec][q.id] = i), mark(), onPick());
    w.append(b);
  });
  mark();
  return w;
}
function mcCard(q, n, sec, A, X) {
  const { t, ui } = X,
    c = el("li", "cs-eq");
  c.append(el("small", "cs-en", t("exam.qn", { n })));
  if (sec === "listening") {
    /* chữ `audio` KHÔNG được hiện (hide:true): chỉ phát giọng; nhãn nút không chứa nội dung câu */
    c.append(speakBtn(q.audio, X.lang || "en", t, "cs-exam-play", 0.85, t("exam.play")));
  } else if (q.text) {
    const p = el("p", "cs-etext", q.text);
    p.lang = X.lang || "en";
    c.append(p);
  }
  c.append(el("p", "cs-qt", loc(q.q, ui)), choices(q, A, sec, X.onChange));
  return c;
}
function textCard(q, n, sec, A, X) {
  const { t, ui } = X,
    c = el("li", "cs-eq");
  c.append(el("small", "cs-en", t("exam.qn", { n })), el("p", "cs-qt", loc(q.prompt, ui)));
  if (sec === "speaking") return c.append(speakItem(q, A, X)), c;
  const ta = el("textarea", "ng-input cs-ta cs-exam-ta"),
    cnt = el("small", "cs-exam-cnt", "");
  ta.rows = 5;
  ta.maxLength = 700;
  ta.lang = X.lang || "en";
  ta.value = A.writing[q.id] || "";
  ta.placeholder = t("exam.writePh");
  ta.setAttribute("aria-label", t("exam.writePh"));
  const paint = () => (cnt.textContent = ta.value.length + "/700");
  ta.oninput = () => ((A.writing[q.id] = ta.value), paint(), X.onChange());
  paint();
  c.append(ta, cnt);
  return c;
}
export function section(sec, items, A, X) {
  const ol = el("ol", "cs-eqs");
  items.forEach((q, i) => ol.append(isText(sec) ? textCard(q, i + 1, sec, A, X) : mcCard(q, i + 1, sec, A, X)));
  return ol;
}
export const answered = (sec, items, A) => items.filter((q) => (isText(sec) ? String(A[sec][q.id] || "").trim() : A[sec][q.id] != null)).length;
