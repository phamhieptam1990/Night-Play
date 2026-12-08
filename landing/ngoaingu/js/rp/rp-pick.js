/* Chọn tình huống = TUỲ CHỌN: bảng phủ toàn màn trên màn gọi (danh sách từ kho: trò chuyện tự do, tìm nhanh, xem thêm). Chọn xong → onPick(sit), bảng đóng. */
import { el } from "../learn/ui-parts.js";
import { glyph } from "./rp-glyph.js";
import { sceneList, aiStatus } from "./rp-list.js";
import { getLevel } from "./rp-level.js";
import { personaRow } from "./rp-persona.js";
import { inCall } from "./rp-skin-vars.js";   // mở trong màn gọi → ngăn kéo kính cùng tông (css/rp-pick-call.css)
export async function openPick({ load, t, ui, onPick }) {
  if (document.querySelector(".rp-pick")) return;
  const ov = el("div", "rp-pick"),
    head = el("div", "rp-pick-h"),
    x = el("button", "rp-pick-x"),
    body = el("div", "rp-pick-b"),
    prev = document.activeElement,
    call = inCall(ov),
    scrim = call && el("div", "rp-pick-scrim");
  if (call) ov.classList.add("rp-pick-call");
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-label", t("rp.pickTitle"));
  x.append(glyph("close", 22));
  x.type = "button";
  x.setAttribute("aria-label", t("rp.close"));
  const close = () => {
    ov.remove();
    scrim && scrim.remove();
    document.removeEventListener("keydown", esc);
    prev && prev.focus && prev.focus({ preventScroll: true });
  };
  const esc = (e) => e.key === "Escape" && close();
  x.onclick = close;
  if (scrim) scrim.onclick = close;
  document.addEventListener("keydown", esc);
  head.append(el("b", "", t("rp.pickTitle")), x);
  body.appendChild(el("p", "ng-hint", t("loading")));
  ov.append(head, body);
  document.body.append(...(scrim ? [scrim, ov] : [ov]));
  x.focus({ preventScroll: true });
  try {
    const [data, ai] = await Promise.all([load(), aiStatus()]);
    body.replaceChildren(personaRow(ui, t), ...sceneList({ data, est: getLevel(), ui, t, ai, onPick: (s) => (close(), onPick(s)) }), el("p", "rp-priv", t("rp.privacy")));
  } catch (e) {
    body.replaceChildren(el("p", "ng-note", t("loadFail")));
  }
}
