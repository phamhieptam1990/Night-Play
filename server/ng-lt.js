"use strict";
/* Kiểm lỗi ngữ pháp bằng LanguageTool tự chạy trên máy chủ Học Vui (LGPL; KHÔNG dùng api.languagetool.org công khai): POST /api/ng/lt/check {text, lang:"en"|"ja"}.
   Dịch vụ: LT_SERVER_URL (nối thẳng LanguageTool, vd http://127.0.0.1:8081) hoặc TTS_SERVER_URL (+TTS_SERVER_KEY): đường /lt/v2/check của tts-server qua đường hầm giọng đọc.
   ≤5000 ký tự, 30 lượt/phút/IP, cache theo băm (bộ nhớ, 200 mục, 10 phút), chờ 8 s. Không cần đăng nhập, không lưu bài. Máy tắt/lỗi → {pending:true, reason:"offline"}.
   Chỉ en (en-US) và ja (ja-JP): LanguageTool không có tiếng Việt/Hàn. Trả về danh sách lỗi đã rút gọn: {offset,length,msg,short,type,rule,repl[≤5]}. */
const crypto = require("crypto");
const MAXC = 5000, TTL = 600000, CAP = 200;
const CODE = { en: "en-US", ja: "ja-JP" };
const cache = new Map();

/* rút gọn một match của LanguageTool; bỏ lỗi vô nghĩa (lệch offset); mọi chuỗi là DỮ LIỆU, cắt độ dài */
const s = (v, n) => String(v == null ? "" : v).slice(0, n);
function slim(j, len) {
  return (Array.isArray(j && j.matches) ? j.matches : []).map((m) => ({
    offset: m.offset | 0, length: m.length | 0, msg: s(m.message, 200), short: s(m.shortMessage, 60),
    type: s(m.rule && m.rule.issueType, 24), rule: s(m.rule && m.rule.id, 60), cat: s(m.rule && m.rule.category && m.rule.category.id, 30),
    repl: (Array.isArray(m.replacements) ? m.replacements : []).slice(0, 5).map((r) => s(r && r.value, 80)).filter((x) => x !== ""),
  })).filter((m) => m.length > 0 && m.offset >= 0 && m.offset + m.length <= len).slice(0, 150);
}
module.exports = function install({ route, out, limited, env }, { fetchImpl } = {}) {
  const f = fetchImpl || fetch;
  const target = () => {
    const direct = String(env("LT_SERVER_URL", "")).replace(/\/+$/, "");
    if (direct) return { url: direct + "/v2/check", headers: {} };
    const tts = String(env("TTS_SERVER_URL", "")).replace(/\/+$/, "");
    return tts ? { url: tts + "/lt/v2/check", headers: { "x-tts-key": env("TTS_SERVER_KEY", "") } } : null;
  };
  route("POST", /^\/api\/ng\/lt\/check$/, async ({ body, ip }) => {
    const lang = body.lang === "ja" ? "ja" : body.lang === "en" ? "en" : "";
    const text = String(body.text == null ? "" : body.text).replace(/\r/g, "");
    if (!lang) return out(400, { error: "lang" });
    if (!text.trim()) return out(400, { error: "empty" });
    if (text.length > MAXC) return out(400, { error: "too_long", max: MAXC });
    let over = false;
    try { over = await limited("lt:" + ip, 30, 60000); } catch (e) { over = false; }   /* DB lỗi: vẫn cho kiểm (cache + timeout giữ an toàn) */
    if (over) return out(429, { error: "rate_limited" });
    const key = crypto.createHash("sha256").update(lang + "\n" + text).digest("hex").slice(0, 32), hit = cache.get(key);
    if (hit && Date.now() - hit.t < TTL) return out(200, { ok: true, lang, matches: hit.m, cached: true });
    const t = target();
    if (!t) return out(200, { pending: true, reason: "offline" });
    try {
      const r = await f(t.url, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", ...t.headers },
        body: new URLSearchParams({ language: CODE[lang], text, enabledOnly: "false" }).toString(), signal: AbortSignal.timeout(8000) });
      if (!r.ok) return out(200, { pending: true, reason: "offline" });
      const m = slim(await r.json(), text.length);
      if (cache.size >= CAP) cache.delete(cache.keys().next().value);
      cache.set(key, { t: Date.now(), m });
      return out(200, { ok: true, lang, matches: m });
    } catch (e) { return out(200, { pending: true, reason: "offline" }); }
  });
};
module.exports.slim = slim;
