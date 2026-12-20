/* Hàng menu ⋯ "Dịch tiếng Việt": bật/tắt bản dịch dưới câu AI (rp-vi-sub.js). Lưu trên máy, có hiệu lực ngay. Giao diện en học en/ja/ko: không có hàng này; học tiếng Việt: hàng "Bản dịch tiếng Anh". */
import { el } from "../learn/ui-parts.js";
import { enabled, setOn } from "./rp-vi-sub.js";
export function row(t, ui, lang) {
  if (ui !== "vi" && lang !== "vi") return null;
  const b = el("button", "rp-fs-row rp-as rp-vr"),
    ic = el("span", "rp-fs-ic rp-vr-ic", "Aあ"),
    lb = el("span", "rp-fs-t", t(lang === "vi" ? "rp.enSub" : "rp.viSub")),
    v = el("span", "rp-as-v");
  b.type = "button";
  b.dataset.nounlock = "1";
  b.setAttribute("role", "switch");
  const paint = () => {
    v.textContent = enabled() ? t("rp.on") : t("rp.off");
    b.setAttribute("aria-checked", String(enabled()));
  };
  b.onclick = (e) => (e.stopPropagation(), setOn(!enabled()), paint());
  paint();
  b.append(ic, lb, v);
  return b;
}
