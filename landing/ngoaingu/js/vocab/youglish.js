/* "Nghe người thật nói": liên kết ra YouGlish (tab mới) cho từ đang tra. Chỉ truyền từ + ngôn ngữ, không nhúng, không gửi dữ liệu người dùng.
   Ẩn khi chế độ trẻ em (nội dung YouTube không lọc). Giọng máy (nút loa) vẫn là dự phòng. */
const PATH = { en: "english", ja: "japanese", ko: "korean" };
const isKid = () => {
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
  box.append(a, s);
  return box;
}
