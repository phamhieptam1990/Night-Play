/* "Nghe người thật nói": liên kết ra YouGlish (tab mới) cho từ đang tra. Chỉ truyền từ + ngôn ngữ, không nhúng, không gửi dữ liệu người dùng.
   Ẩn khi chế độ trẻ em (nội dung YouTube không lọc). Giọng máy (nút loa) vẫn là dự phòng. */
import { embedPanel } from "./youglish-embed.js";
/* CÔNG TẮC: đặt false để gỡ nút "Xem ngay tại đây" (nhúng widget), chỉ còn liên kết mở tab mới. Dùng nếu YouGlish từ chối cho site có gói trả phí. */
export const EMBED = false;
const PATH = { en: "english", ja: "japanese", ko: "korean" };
export const isKid = () => {
  try { return localStorage.getItem("ng-rp-age") === "kid"; } catch (e) { return false; }
};
export function youglishUrl(w, lang) {
  const p = PATH[lang], word = String(w || "").trim();
  return p && word && word.length <= 60 ? "https://youglish.com/pronounce/" + encodeURIComponent(word) + "/" + p : "";
}
export function youglishRow(e, t) {
  const url = youglishUrl(e.w, e.lang);
  if (!url || isKid()) return null;
  const box = document.createElement("div");
  box.className = "vc-real";
  const a = document.createElement("a");
  a.className = "vc-real-a";
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.textContent = t("v.real") + " ↗";
  a.setAttribute("aria-label", t("v.real") + " — YouGlish (" + t("v.real.new") + ")");
  const s = document.createElement("span");
  s.className = "vc-real-s";
  s.textContent = t("v.real.src");
  const btn = document.createElement("button"),
    panel = embedPanel(e, t, url, (o) => btn.setAttribute("aria-expanded", String(o)));
  btn.type = "button";
  btn.className = "vc-real-a vc-real-b";
  btn.textContent = t("v.yg.open");
  btn.setAttribute("aria-expanded", "false");
  btn.onclick = () => btn.setAttribute("aria-expanded", String(panel.toggle()));
  if (EMBED) box.append(btn, a, s, panel.el);
  else box.append(a, s);
  return box;
}
