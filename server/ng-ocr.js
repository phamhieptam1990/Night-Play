"use strict";
/* Đọc chữ trong ảnh cho "Chụp ảnh → dịch" (Từ điển Ngoại Ngữ): POST /api/ng/ocr {image:"data:image/jpeg;base64,…", lang:"en"|"vi"|"ja"|"ko"} → {ok:true, text, lang?}.
   Máy đọc: PaddleOCR TỰ CHẠY trên Mac Học Vui (tts-server/ocr_server.py, launchd vn.nightplay.ocr, 127.0.0.1:8790) — không gọi dịch vụ OCR công khai.
   Đường tới máy (giống ng-lt.js / ng-translate.js): OCR_SERVER_URL (nối thẳng) hoặc TTS_SERVER_URL (+TTS_SERVER_KEY) → tts-server/server.py chuyển /ocr qua đường hầm.
   Ảnh ≤ ~2 MB (trình duyệt đã thu ≤1600px JPEG), 30 ảnh/giờ/IP, tối đa 2 ảnh đang đọc cùng lúc: quá thì trả NGAY 503 {error:"busy"} (trình duyệt chuyển sang Tesseract.js).
   Máy tắt/lỗi → {pending:true, reason:"offline"}. Không lưu ảnh. Chữ đọc được qua lớp lọc cứng (roleplay-filter) trước khi trả. */
const F = require("./roleplay-filter");
const IMG_RE = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/, MAXB = 2800000, MAXC = 1000, PER_HOUR = 30, MAX_INFLIGHT = 2;
const LANGS = ["en", "vi", "ja", "ko"];
let inflight = 0;
/* ngôn ngữ theo chữ viết: hangul → ko, kana/kanji → ja, chữ Việt có dấu → vi, còn lại en */
function scriptLang(t) {
  const ko = (t.match(/[가-힣]/g) || []).length, ja = (t.match(/[぀-ヿ一-鿿]/g) || []).length;
  if (ko || ja) return ko >= ja ? "ko" : "ja";
  return /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t) ? "vi" : t.trim() ? "en" : "";
}
module.exports = function install({ route, out, limited, env }, { fetchImpl } = {}) {
  const f = fetchImpl || fetch;
  const target = () => {
    const direct = String(env("OCR_SERVER_URL", "")).replace(/\/+$/, "");
    if (direct) return { url: direct + "/ocr", headers: {} };
    const tts = String(env("TTS_SERVER_URL", "")).replace(/\/+$/, "");
    return tts ? { url: tts + "/ocr", headers: { "x-tts-key": env("TTS_SERVER_KEY", "") } } : null;
  };
  route("POST", /^\/api\/ng\/ocr$/, async ({ body, ip }) => {
    const m = typeof body.image === "string" && body.image.length <= MAXB ? IMG_RE.exec(body.image) : null;
    if (!m) return out(400, { error: body.image && String(body.image).length > MAXB ? "too_large" : "image" });
    const lang = LANGS.includes(body.lang) ? body.lang : "en";
    let over = false;   /* đếm lượt ở DB; DB lỗi hoặc chậm >1,5 s thì bỏ qua lượt đếm (không bắt người học chờ) */
    try {
      over = await Promise.race([limited("ocr:" + ip, +env("OCR_PER_HOUR", "") || PER_HOUR, 3600000),
        new Promise((r) => setTimeout(() => r(false), 1500))]);
    } catch (e) { over = false; }
    if (over) return out(429, { error: "rate_limited" });
    const t = target();
    if (!t) return out(200, { pending: true, reason: "offline" });
    if (inflight >= MAX_INFLIGHT) return out(503, { error: "busy" });
    inflight++;
    try {
      const r = await f(t.url, { method: "POST", headers: { "content-type": "application/json", ...t.headers },
        body: JSON.stringify({ image: m[2], lang }), signal: AbortSignal.timeout(15000) });
      if (!r.ok) return out(200, { pending: true, reason: "offline" });
      const j = await r.json().catch(() => null);
      const raw = String((j && j.text) || "").slice(0, MAXC * 2);
      if (!raw.trim()) return out(200, { ok: true, text: "" });
      if (!F.checkOutputLite(raw).ok) return out(200, { error: "blocked" });
      const text = raw.split("\n").map((l) => F.sanitize(l).text).filter(Boolean).join("\n").slice(0, MAXC);
      return out(200, { ok: true, text, lang: scriptLang(text) });
    } catch (e) { return out(200, { pending: true, reason: "offline" }); }
    finally { inflight--; }
  });
};
module.exports.scriptLang = scriptLang;
