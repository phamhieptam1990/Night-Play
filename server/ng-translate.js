"use strict";
/* Dịch đoạn văn trong Từ điển Ngoại Ngữ: POST /api/ng/translate {from, to, text} → {ok:true, text, reading?} | {pending:true, reason:"offline"} | {error}.
   Máy dịch: LibreTranslate (mã nguồn mở, AGPL) TỰ CHẠY trên Mac Học Vui (launchd vn.nightplay.libretranslate, 127.0.0.1:5005) — KHÔNG gọi API dịch công khai, KHÔNG dùng LLM.
   Đường tới máy dịch (giống /api/ng/lt/check, server/ng-lt.js): TRANSLATE_SERVER_URL (nối thẳng, vd http://127.0.0.1:5005) hoặc TTS_SERVER_URL (+TTS_SERVER_KEY):
   tts-server/server.py chuyển /tr/translate sang LibreTranslate qua đường hầm tts.nightplay.vn. Đổi máy dịch: chỉ sửa engine() bên dưới (đầu vào/đầu ra giữ nguyên).
   Một chiều luôn là tiếng Việt: vi ↔ en / ja / ko. ≤1000 ký tự, 60 lượt/giờ/IP, ≤4 lượt đang dịch cùng lúc (quá → 503 busy), cache theo băm (300 mục, 1 ngày), chờ 20 s. Không lưu đoạn văn.
   Lọc: đầu vào và bản dịch qua lớp lọc CỨNG của roleplay-filter (checkOutputLite); không qua → {error:"blocked"}. Phiên âm (reading): chỉ tiếng Hàn, bằng thuật toán
   Romaja (scripts/ngoaingu/romanize-ko.js); tiếng Nhật chưa có cách rẻ chạy tại chỗ nên bỏ. */
const crypto = require("crypto");
const F = require("./roleplay-filter");
const { romanize } = require("../scripts/ngoaingu/romanize-ko.js");
const LANGS = ["vi", "en", "ja", "ko"], MAXC = 1000, CAP = 300, TTL = 86400000, PER_HOUR = 60, MAX_INFLIGHT = 4;
const cache = new Map();
let inflight = 0;   /* quá MAX_INFLIGHT lượt đang dịch: trả NGAY 503 {error:"busy"} để trình duyệt chuyển sang dịch dự phòng, không xếp hàng */

/* kiểm cặp ngôn ngữ + làm sạch chữ; trả {from,to,text} hoặc {error} */
function clean(body) {
  const from = String(body.from || ""), to = String(body.to || "");
  if (!LANGS.includes(from) || !LANGS.includes(to) || from === to || (from !== "vi" && to !== "vi")) return { error: "lang" };
  const raw = String(body.text == null ? "" : body.text).replace(/\r/g, "");
  if (raw.length > MAXC) return { error: "too_long", max: MAXC };
  const lines = raw.split("\n").map((l) => F.sanitize(l));
  if (lines.some((l) => l.html)) return { error: "blocked" };
  const text = keepLines(lines);
  if (!text) return { error: "empty" };
  return { from, to, text };
}
/* ghép lại các dòng đã làm sạch (sanitize gộp khoảng trắng nên làm từng dòng để giữ xuống dòng của đoạn văn) */
const keepLines = (lines) => lines.map((l) => l.text).join("\n").replace(/\n{3,}/g, "\n\n").trim();
/* bản dịch hiển thị cho người học: qua lớp lọc cứng, bỏ HTML/ký tự điều khiển, cắt độ dài */
function finish(out) {
  const s = String(out || "").slice(0, MAXC * 3);
  if (!F.checkOutputLite(s).ok) return "";
  const lines = s.split("\n").map((l) => F.sanitize(l));
  return lines.some((l) => l.html) ? "" : keepLines(lines);
}
module.exports = function install({ route, out, limited, env }, { fetchImpl } = {}) {
  const f = fetchImpl || fetch;
  const target = () => {
    const direct = String(env("TRANSLATE_SERVER_URL", "")).replace(/\/+$/, "");
    if (direct) return { url: direct + "/translate", headers: {} };
    const tts = String(env("TTS_SERVER_URL", "")).replace(/\/+$/, "");
    return tts ? { url: tts + "/tr/translate", headers: { "x-tts-key": env("TTS_SERVER_KEY", "") } } : null;
  };
  /* bộ chuyển (adapter) máy dịch: {from,to,text} → chuỗi bản dịch, hoặc null khi máy tắt/lỗi */
  async function engine(t, from, to, text) {
    const r = await f(t.url, { method: "POST", headers: { "content-type": "application/json", ...t.headers },
      body: JSON.stringify({ q: text, source: from, target: to, format: "text" }), signal: AbortSignal.timeout(20000) });
    if (!r.ok) return null;
    const j = await r.json().catch(() => null);
    return j && typeof j.translatedText === "string" ? j.translatedText : null;
  }
  route("POST", /^\/api\/ng\/translate$/, async ({ body, ip }) => {
    const c = clean(body || {});
    if (c.error) return out(400, c);
    if (!F.checkOutputLite(c.text).ok) return out(400, { error: "blocked" });
    let over = false;   /* đếm lượt ở DB; DB lỗi hoặc chậm >1,5 s thì bỏ qua lượt đếm (không bắt người học chờ) */
    try {
      over = await Promise.race([limited("tr:" + ip, +env("TRANSLATE_PER_HOUR", "") || PER_HOUR, 3600000),
        new Promise((r) => setTimeout(() => r(false), 1500))]);
    } catch (e) { over = false; }
    if (over) return out(429, { error: "rate_limited" });
    const key = crypto.createHash("sha256").update(c.from + ">" + c.to + "\n" + c.text).digest("hex").slice(0, 32), hit = cache.get(key);
    if (hit && Date.now() - hit.t < TTL) return out(200, { ok: true, ...hit.v, cached: true });
    const t = target();
    if (!t) return out(200, { pending: true, reason: "offline" });
    if (inflight >= MAX_INFLIGHT) return out(503, { error: "busy" });
    let got = null;
    inflight++;
    try { got = await engine(t, c.from, c.to, c.text); } catch (e) { got = null; } finally { inflight--; }
    if (got == null) return out(200, { pending: true, reason: "offline" });
    const text = finish(got);
    if (!text) return out(200, { error: "blocked" });
    const v = { from: c.from, to: c.to, text };
    if (c.to === "ko") v.reading = romanize(text);
    if (cache.size >= CAP) cache.delete(cache.keys().next().value);
    cache.set(key, { t: Date.now(), v });
    return out(200, { ok: true, ...v });
  });
};
module.exports.clean = clean;
