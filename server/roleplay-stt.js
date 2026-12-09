"use strict";
/* Cổng NGHE đa ngôn ngữ cho Học thử: POST /api/roleplay/stt {audio: base64, mime, ms, lang:"auto"|"en"|"ja"|"ko"|"vi"} → {text, sec}.
   Chốt (docs/PLAN-NGOAINGU-HOC-THU-PIPELINE-STREAM.md mục 12c/12d): CHỈ người có gói AI; 15 phút âm thanh/ngày/TÀI KHOẢN (STT_MINUTES_PER_DAY); mỗi đoạn ≤ 15 s; không lưu âm thanh.
   Dùng Groq Whisper (khoá GROQ_API_KEY chỉ ở server). Trẻ dưới 13 vẫn dùng được (chỉ LLM bị lọc).
   Lỗi → {fallback:true,error}: need_plan (chưa có gói) | stt_quota (hết phút hôm nay) | session | off | no_key | too_long | bad_audio | stt_failed | rate_limited.
   Đếm theo đơn vị 5 giây (1 lần limited() = 5 s) để ít vòng DB; sau khi Groq trả thời lượng thật, đoạn nào dài hơn khai báo thì tính bù. */
const UNIT = 5, MAX_SEC = 15, MAX_B64 = 130000;
const MODEL = "whisper-large-v3-turbo";   // rẻ ~3 lần, nhanh hơn large-v3
const EXT = { "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/aac": "m4a" };
const JUNK = /^(thank you\.?|thanks for watching\.?|you|bye\.?|\.+|cảm ơn các bạn đã xem video\.?|ご視聴ありがとうございました。?|시청해 주셔서 감사합니다\.?)$/i;   // Whisper hay bịa các câu này khi gần như im lặng

async function groq({ key, audio, mime, lang, hint }) {
  const fd = new FormData();
  fd.append("file", new Blob([audio], { type: mime }), "a." + EXT[mime]);
  fd.append("model", MODEL);
  fd.append("response_format", "verbose_json");
  fd.append("temperature", "0");
  if (lang !== "auto") fd.append("language", lang);
  if (hint) fd.append("prompt", hint);   // gợi ý ngữ cảnh (câu cuối của AI): Whisper chép đúng từ/chính tả theo cuộc trò chuyện
  const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: "Bearer " + key }, body: fd, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw Object.assign(new Error("groq_" + r.status), { code: "groq_" + r.status });
  return r.json();
}
/* bản chép → chữ sạch ("" nếu chỉ là tiếng ồn/chữ bịa) */
function clean(j) {
  const segs = Array.isArray(j.segments) ? j.segments : [];
  if (segs.length && segs.every((s) => s.no_speech_prob > 0.6 || s.avg_logprob < -1.2)) return "";
  const t = String(j.text || "").replace(/\s+/g, " ").trim();
  return !t || !/[\p{L}\p{N}]/u.test(t) || JUNK.test(t) ? "" : t.slice(0, 400);
}

module.exports = function install({ route, out, limited, env, hash }, { noSession, num, log, minutesOf, userOf, stt, whoOf, aiCtrl }) {
  const ready = () => (env("STT_ENABLED", "on") === "off" ? "off" : !stt && !env("GROQ_API_KEY", "") ? "no_key" : null);
  const day = () => new Date().toISOString().slice(0, 10);
  const fb = (s, e, x) => out(s, { fallback: true, error: e, ...(x || {}) });
  const quotaUnits = () => Math.ceil((num("STT_MINUTES_PER_DAY", 15) * 60) / UNIT);
  const over = async (uid, units) => { for (let i = 0; i < units; i++) if (await limited("rp:stt:" + uid + ":" + day(), quotaUnits(), 86400000)) return true; return false; };

  route("POST", /^\/api\/roleplay\/stt$/, async ({ body, ip, headers }) => {
    const t0 = Date.now(), why = ready();
    if (why) return fb(503, why);
    const ns = await noSession(headers);
    if (ns) return ns;
    const mins = minutesOf ? await Promise.resolve(minutesOf(headers)).catch(() => 0) : 0;
    const uid = userOf ? await Promise.resolve(userOf(headers)).catch(() => "") : "";
    if (!(mins > 0) || !uid) return fb(402, "need_plan");   // không có gói (hoặc token gói không hợp lệ): không dùng đa ngôn ngữ
    if (aiCtrl && (await aiCtrl.check(uid)).blocked) { aiCtrl.record(uid, "blocked"); return fb(403, "blocked"); }   // admin chặn tài khoản (server/ng-ai-ctrl.js)
    const mime = Object.hasOwn(EXT, String(body.mime).split(";")[0]) ? String(body.mime).split(";")[0] : "";
    const b64 = typeof body.audio === "string" ? body.audio : "";
    const ms = Math.round(+body.ms);
    if (!mime || !b64 || b64.length > MAX_B64 || !(ms > 0)) return out(400, { fallback: true, error: "bad_audio" });
    if (ms > MAX_SEC * 1000 + 500) return out(400, { fallback: true, error: "too_long" });
    const lang = ["auto", "en", "ja", "ko", "vi"].includes(body.lang) ? body.lang : "auto";
    const hint = typeof body.hint === "string" ? body.hint.replace(/[\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(-200) : "";
    if (await limited("rp:sttm:" + (whoOf ? whoOf(headers, ip) : hash(ip)), num("ROLEPLAY_STT_PER_MIN", 30), 60000)) return fb(429, "rate_limited");
    const units = Math.max(1, Math.ceil(ms / 1000 / UNIT));
    if (await over(uid, units)) return fb(429, "stt_quota", { minutes: num("STT_MINUTES_PER_DAY", 15) });
    let j;
    try {
      const audio = Buffer.from(b64, "base64");
      j = stt ? await stt({ audio, mime, lang, hint }) : await groq({ key: env("GROQ_API_KEY", ""), audio, mime, lang, hint });
    } catch (e) { log({ stt: "error", code: String((e && e.code) || (e && e.message) || "err").slice(0, 30), ms: Date.now() - t0 }); return fb(502, "stt_failed"); }
    if (aiCtrl) aiCtrl.record(uid, "stt");
    const sec = Math.max(0, +j.duration || ms / 1000);
    const extra = Math.ceil(sec / UNIT) - units;   // khai báo thiếu → tính bù (không chặn đoạn này)
    if (extra > 0) await over(uid, extra);
    const text = clean(j);
    log({ stt: "ok", ms: Date.now() - t0, sec: Math.round(sec), chars: text.length });
    return out(200, { text, sec: Math.round(sec * 10) / 10 });
  });
  route("GET", /^\/api\/roleplay\/stt\/status$/, async () => out(200, { stt: !ready(), minutesPerDay: num("STT_MINUTES_PER_DAY", 15) }));
};
module.exports.clean = clean;
