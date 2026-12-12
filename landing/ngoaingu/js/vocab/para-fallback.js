/* Dịch DỰ PHÒNG trên trình duyệt khi máy dịch của Học Vui (LibreTranslate) bận/tắt/quá giờ. Nạp lười, chỉ khi cần. Không bao giờ ném lỗi.
   Thứ tự: 1) Chrome Translator API (dịch NGAY TRÊN MÁY, không gửi đi đâu; Chrome 138+ trên máy tính, cần gói ngôn ngữ đã tải)
           2) translate.js (npm "translate", MIT, /shared/vendor/translate/) với engine mặc định "google": gọi translate.googleapis.com/translate_a/single (client=gtx),
              KHÔNG cần khoá nhưng là đường KHÔNG CHÍNH THỨC của Google và đoạn văn đi tới Google → giao diện ghi rõ khi dùng. Tắt: GOOGLE_OK = false. */
const GOOGLE_OK = true;
async function chrome(from, to, text) {
  const T = globalThis.Translator;
  if (!T || !T.availability) return null;
  try {
    const a = await T.availability({ sourceLanguage: from, targetLanguage: to });
    if (a !== "available" && a !== "downloadable") return null;
    const tr = await Promise.race([T.create({ sourceLanguage: from, targetLanguage: to }), new Promise((r) => setTimeout(() => r(null), 5000))]);
    if (!tr) return null;
    const out = await tr.translate(text);
    return out ? { ok: true, text: out, engine: "chrome" } : null;
  } catch (e) { return null; }
}
async function google(from, to, text) {
  if (!GOOGLE_OK) return null;
  try {
    const { default: translate } = await import("/shared/vendor/translate/translate.min.js");
    const out = await Promise.race([translate(text, { from, to }), new Promise((r) => setTimeout(() => r(""), 8000))]);
    return out ? { ok: true, text: String(out), engine: "google" } : null;
  } catch (e) { return null; }
}
/* {ok, text, engine:"chrome"|"google"} | null */
export async function browserTranslate(from, to, text) {
  return (await chrome(from, to, text)) || (await google(from, to, text));
}
