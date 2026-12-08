/* Thẻ "Thi cuối cấp" ở màn cấp: mở khi đạt hết bài kiểm tra chương của cấp; chưa thì nói còn thiếu chương nào. */
import { el } from "./parts.js";
import * as Store from "./store.js";
import { certOf, certUrl } from "./exam-api.js";
import { icon } from "../icons.js";
export const examHash = (lang, level) => "#exam/" + lang + "-" + level.toLowerCase();
export const missing = (course, kid) => course.units.filter((u) => !Store.unitInfo(u, kid).passed).map((u) => u.n);
export function examCard(S) {
  const { t, ui, kid, course, lang, level } = S,
    miss = missing(course, kid),
    got = certOf(lang, level),
    c = el("section", "cs-exam" + (miss.length ? " lock" : ""));
  c.setAttribute("aria-labelledby", "csExamH");
  const h = el("h3", "", t("exam.title", { l: level }));
  h.id = "csExamH";
  c.append(icon("trophy", 30), h);
  c.append(el("p", "cs-exam-p", t(miss.length ? "exam.locked" : "exam.ready", { n: miss.length, l: level })));
  if (miss.length) {
    c.append(el("p", "cs-exam-miss", t("exam.missing", { list: miss.join(", ") })));
    return c;
  }
  c.append(el("p", "cs-exam-meta", t("exam.meta")));
  const go = el("button", "ng-btn go cs-exam-go", t("exam.start"));
  go.type = "button";
  go.onclick = () => (location.hash = examHash(lang, level));
  c.append(go);
  if (got) {
    const a = el("a", "cs-exam-cert", t("exam.gotCert", { code: got.code }));
    a.href = certUrl(ui, got.code);
    c.append(a);
  }
  return c;
}
