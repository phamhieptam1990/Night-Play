"use strict";
/* Validator đầu ra LLM (lượt thoại + báo cáo): ép đúng schema cố định, cắt độ dài, lọc từng chuỗi bằng roleplay-filter. */
const F = require("./roleplay-filter");
const SC = require("./roleplay-scenes");
const T = require("./roleplay-tags");

const int100 = (v) => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
const s = (v) => (typeof v === "string" ? v : "");

/* trả {ok:true, value:{reply,tip?,done}} | {ok:false, kind} - kind báo lý do bị loại */
function validateTurn(o, { userText, turns, maxTurns, adult, noTip, outLang, voice }) {
  if (!o || typeof o !== "object" || typeof o.reply !== "string") return { ok: false, kind: "shape" };
  const chk = adult ? F.checkOutputLite : (x) => F.checkOutput(x, outLang || "en");   // adult (13+): không lọc nội dung
  const rep = chk(T.strip(o.reply).slice(0, 1200));   // bộ lọc luôn kiểm trên bản đã BỎ thẻ ngôn ngữ {vi}…{/vi}
  if (!rep.ok) return { ok: false, kind: "reply_" + rep.kind };
  let reply = rep.text;
  if (reply.length > F.MAX_REPLY) reply = reply.slice(0, F.MAX_REPLY).replace(/[^.!?]*$/, "").trim() || reply.slice(0, F.MAX_REPLY);
  const tagged = T.normalize(F.sanitize(o.reply.slice(0, 1200)).text);
  if (tagged !== reply && T.strip(tagged) === reply) reply = tagged;   // còn đúng nội dung đã lọc → giữ thẻ để chọn giọng; bị cắt/sửa → bỏ thẻ (trình duyệt tự đoán)
  let tip;
  const b = chk(s(o.tip_better || (o.tip && o.tip.better)).slice(0, 400));
  const w = (adult ? F.checkOutputLite : F.checkAux)(s(o.tip_why_vi || (o.tip && (o.tip.why_vi || o.tip.why))).slice(0, 400));
  if (!noTip && b.ok && w.ok && b.text.length <= 200 && b.text.toLowerCase() !== String(userText || "").toLowerCase()) tip = { better: b.text, why_vi: w.text.slice(0, 160), why: w.text.slice(0, 160) };
  /* heard_fix: chỉ khi lời người học đến từ giọng nói; câu đã sửa lỗi nghe nhầm, qua cùng bộ lọc, ngắn, khác bản gốc */
  let heard;
  if (voice) {
    const h = (adult ? F.checkInputLite : F.checkInput)(s(o.heard_fix).trim().slice(0, 300));   // là lời của người học: lọc như đầu vào (không ép tiếng Anh)
    if (h.ok && h.text && h.text.length <= 300 && h.text.toLowerCase() !== String(userText || "").toLowerCase()) heard = h.text;
  }
  return { ok: true, value: { reply, tip, heard, done: o.done === true || turns >= maxTurns, switch: cleanSwitch(o.switch, userText), mood: cleanMood(o.mood) } };
}
/* switch: chỉ nhận id có trong kho tình huống (không nhận free-chat); còn lại bỏ */
/* và chỉ khi lời người học có ý muốn luyện/đồng ý (AI hay đặt switch chỉ vì người học nhắc một chủ đề, làm hội thoại đứt giữa chừng) */
const MOODS = ["neutral", "happy", "excited", "curious", "sympathetic", "proud", "surprised", "playful"];
const cleanMood = (v) => (MOODS.includes(v) ? v : "neutral");   // AI chỉ được chọn trong danh sách; lạ -> neutral
const WANT = /\b(practi[sc]e|role[\s-]?play|situation|scene|act(?:ing)? (?:it )?out|pretend|simulate|let'?s (?:do|try|start|play|go)|can we (?:do|try|start|play)|i (?:want|would like|d like) to (?:do|try|play|practi[sc]e)|yes|yeah|yep|sure|okay|ok|ready|go ahead|sounds good|why not)\b/i;
const cleanSwitch = (v, userText) => (typeof v === "string" && v !== SC.FREE && SC.has(v) && WANT.test(String(userText || "")) ? v : "");

/* learner: mảng câu người học đã nói (để loại "mistakes" bịa) */
function validateReport(o, { learner, pronunciation, tl }) {
  if (!o || typeof o !== "object" || !o.scores || typeof o.scores !== "object") return { ok: false, kind: "shape" };
  const sc = o.scores;
  if (["vocab", "grammar", "fluency"].some((k) => typeof sc[k] !== "number" || !isFinite(sc[k]))) return { ok: false, kind: "scores" };
  const lines = learner.map((x) => F.norm(x));
  const seen = (said) => {
    const n = F.norm(said);
    return n.length > 1 && lines.some((l) => l.includes(n) || n.includes(l));
  };
  const aux = (v, n) => {
    const r = F.checkAux(s(v).slice(0, 600));
    return r.ok ? r.text.slice(0, n) : "";
  };
  const en = (v, n) => {
    const r = F.checkOutput(s(v).slice(0, 600), tl && tl !== "en" ? "vi" : "en");
    return r.ok ? r.text.slice(0, n) : "";
  };
  const mistakes = (Array.isArray(o.mistakes) ? o.mistakes : [])
    .map((m) => ({ said: en(m && m.said, 200), better: en(m && m.better, 200), why_vi: aux(m && (m.why_vi || m.why), 160) }))
    .filter((m) => m.said && m.better && seen(m.said))
    .slice(0, 3);
  const newWords = (Array.isArray(o.newWords) ? o.newWords : [])
    .map((x) => ({ word: en(x && x.word, 40), vi: aux(x && x.vi, 80) }))
    .filter((x) => x.word && x.word.split(" ").length <= 3)
    .slice(0, 3);
  const betterVersion = en(o.betterVersion || o.better, 240);
  const summary_vi = aux(o.summary_vi || o.summary, 300);
  if (!summary_vi) return { ok: false, kind: "summary" };
  const p = pronunciation == null ? null : int100(pronunciation);
  const lv = String(o.level == null ? "" : o.level).trim().toUpperCase();
  const v = {
    level: /^(A1|A2|B1|B2)$/.test(lv) ? lv : null,   // mức lạ -> null (giao diện bỏ qua, không đổi mức đã lưu)
    scores: { ...(p == null ? {} : { pronunciation: p }), vocab: int100(sc.vocab), grammar: int100(sc.grammar), fluency: int100(sc.fluency) },
    mistakes: mistakes.map((m) => ({ ...m, why: m.why_vi })),
    newWords,
    betterVersion,
    summary_vi,
  };
  return { ok: true, value: { ...v, better: betterVersion, summary: summary_vi } };   // alias better/summary cho giao diện hiện tại
}

module.exports = { validateTurn, validateReport, cleanMood };
