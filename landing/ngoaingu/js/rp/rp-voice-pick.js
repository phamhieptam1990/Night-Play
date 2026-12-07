/* Bé tự CHỌN GIỌNG của linh vật (menu ⋯ → "Giọng nói"). Mỗi lựa chọn là một "người nói": một giọng Việt + một giọng Anh đi cùng nhau (máy chủ: Kokoro + VieNeu).
   Mặc định "Theo linh vật" = giọng gán sẵn cho từng tính cách (rp-tts-play.js). Lưu trên máy (ng-rp-voice). Không chọn / máy chủ không có giọng thì dùng giọng máy như cũ. */
import { el } from "../learn/ui-parts.js";
import { glyph } from "./rp-glyph.js";
const KEY = "ng-rp-voice";
/* [id, tên hiện ra (giọng Việt), giọng Việt, giọng Anh] — giọng đã được chủ site duyệt */
export const PAIRS = [
  ["truc-ly", "Trúc Ly", "Trúc Ly", "af_heart"],
  ["my-duyen", "Mỹ Duyên", "Mỹ Duyên", "af_bella"],
  ["thuy-dung", "Thùy Dung", "Thùy Dung", "af_sarah"],
  ["kim-thanh", "Kim Thanh", "Kim Thanh", "bf_alice"],
  ["thuc-doan", "Thục Đoan", "Thục Đoan", "af_sarah"],
  ["hai-dang", "Hải Đăng", "Hải Đăng", "am_fenrir"],
  ["quoc-tuan", "Quốc Tuấn", "Quốc Tuấn", "am_adam"],
  ["thai-son", "Thái Sơn", "Thái Sơn", "am_liam"],
];
export const get = () => {
  try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; }
};
/* giọng bé đã chọn cho ngôn ngữ lang ("vi" | "en"); "" = theo linh vật */
export const chosen = (lang) => {
  const p = PAIRS.find((x) => x[0] === get());
  return p ? (lang === "vi" ? p[2] : p[3]) : "";
};
export function row(t, onChange) {
  const r = el("label", "rp-fs-row rp-vp"),
    ic = el("span", "rp-fs-ic"),
    lb = el("span", "rp-fs-t", t("rp.voice")),
    sel = el("select", "rp-vp-sel");
  ic.append(glyph("voice", 18));
  sel.setAttribute("aria-label", t("rp.voice"));
  sel.dataset.nounlock = "1";
  sel.append(new Option(t("rp.voiceAuto"), ""), ...PAIRS.map((p) => new Option(p[1], p[0])));
  sel.value = get();
  sel.onclick = (e) => e.stopPropagation();
  sel.onchange = () => {
    try { sel.value ? localStorage.setItem(KEY, sel.value) : localStorage.removeItem(KEY); } catch (e) {}
    onChange && onChange(sel.value);
  };
  r.append(ic, lb, sel);
  return r;
}
