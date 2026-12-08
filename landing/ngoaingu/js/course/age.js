/* Chọn tuổi lần đầu (hai thẻ lớn như màn chào Học thử). Dùng chung khoá ng-rp-age: "kid" (<13) hoặc "teen" (13+). */
import { el } from "./parts.js";
import { getAge, setAge } from "../rp/rp-age.js";
import { KID, TEEN } from "../rp/rp-svg.js";
import { avatar } from "../learn/ui-parts.js";
export const isKid = () => getAge() === "kid";
export const hasAge = () => !!getAge();
export function chooseAge(host, t, done) {
  const w = el("section", "cs-age");
  const h = el("h2", "", t("c.ageTitle")),
    row = el("div", "cs-ages");
  row.setAttribute("role", "radiogroup");
  row.setAttribute("aria-label", t("c.ageTitle"));
  [["kid", KID, "c.ageKid", "c.ageKidD"], ["teen", TEEN, "c.ageTeen", "c.ageTeenD"]].forEach(([v, svg, k, d]) => {
    const b = el("button", "cs-agecard"),
      f = el("span", "cs-aface");
    b.type = "button";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", "false");
    f.innerHTML = svg;   // SVG nội bộ (rp-svg.js)
    f.setAttribute("aria-hidden", "true");
    b.append(f, el("b", "", t(k)), el("small", "", t(d)));
    b.onclick = () => (setAge(v), done());
    row.append(b);
  });
  w.append(avatar(), h, row);
  host.replaceChildren(w);
  row.querySelector("button").focus();
}
export function setKid(on) {
  setAge(on ? "kid" : "teen");
}
