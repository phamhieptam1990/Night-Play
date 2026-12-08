/* Hộp gợi ý "nói hay hơn" gắn dưới lời người học: tipOf(t, lang, tip) -> phần tử (tip: { better, why? }). */
import { el } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
export function tipOf(t, lang, tip) {
  const d = el("div", "rp-tip");
  const sm = el("small");
  sm.append(icon("g-bulb", 16), t("rp.tip"));
  d.append(sm, el("b", "", tip.better));
  d.querySelector("b").lang = lang;
  if (tip.why) d.appendChild(el("span", "", tip.why));
  return d;
}
