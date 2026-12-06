"use strict";
/* Stream lượt thoại AI nhập vai (SSE thật). Nhận chuỗi mảnh JSON từ LLM, rút riêng trường "reply", lọc THEO CÂU rồi mới đẩy đi:
   không câu nào tới trình duyệt khi chưa qua roleplay-filter (trẻ <13). Cuối luồng chạy validator đầy đủ rồi gửi "done" (reply chuẩn,
   tip, done); nếu bản đầy đủ khác phần đã đẩy hoặc bị chặn giữa chừng thì done mang reply an toàn + cờ replace để trình duyệt thay hẳn. */
const F = require("./roleplay-filter");
const V = require("./roleplay-check");
const T = require("./roleplay-tags");

const ev = (name, data) => "event: " + name + "\ndata: " + JSON.stringify(data) + "\n\n";
const ESC = { n: "\n", t: "\t", r: "\r", b: "\b", f: "\f", '"': '"', "\\": "\\", "/": "/" };

/* Rút giá trị chuỗi của khoá "reply" từ JSON đang đến từng mảnh (xử lý \" \\ \uXXXX bị cắt giữa chừng). feed() trả phần chữ mới. */
function replyScanner() {
  let buf = "", i = -1, done = false;
  return {
    mood() { const m = /"mood"\s*:\s*"([a-z]+)"/.exec(buf); return m ? m[1] : ""; },   // "mood" đứng trước "reply" trong schema → có sớm
    feed(piece) {
      if (done) return "";
      buf += piece;
      if (i < 0) {
        const m = /"reply"\s*:\s*"/.exec(buf);
        if (!m) return "";
        i = m.index + m[0].length;
      }
      let out = "";
      while (i < buf.length) {
        const c = buf[i];
        if (c === '"') { done = true; break; }
        if (c !== "\\") { out += c; i++; continue; }
        if (i + 1 >= buf.length) break;
        const n = buf[i + 1];
        if (n === "u") {
          if (i + 6 > buf.length) break;
          out += String.fromCharCode(parseInt(buf.slice(i + 2, i + 6), 16) || 32);
          i += 6;
        } else { out += ESC[n] != null ? ESC[n] : n; i += 2; }
      }
      return out;
    },
  };
}

const BOUND = /[.!?]+["')\]]*\s/;
/* s: {deltas:AsyncIterable<string>, result():{obj,usage}, abort()}; ctx: {userText,turns,maxTurns,sc,t0,log} */
async function* turnEvents(s, ctx) {
  const scan = replyScanner();
  let acc = "", pend = "", blocked = null, capped = false, first = 0, moodSent = false;
  const emit = (sentence) => {   // trả chuỗi delta hoặc "" (đã đầy / bị chặn)
    const cand = (acc ? acc + " " : "") + sentence.trim();
    if (T.strip(cand).length > F.MAX_REPLY) { capped = true; return ""; }
    const c = F.checkOutput(T.strip(cand), ctx.outLang || "en");   // lọc trên bản đã bỏ thẻ {vi}…{/vi}
    if (!c.ok) { blocked = c.kind; return ""; }
    const tagged = F.sanitize(cand).text;   // cùng chuẩn hoá khoảng trắng như bản đã lọc nhưng GIỮ thẻ ngôn ngữ cho trình duyệt chọn giọng
    const piece = tagged.startsWith(acc) ? tagged.slice(acc.length) : " " + sentence.trim();
    acc = tagged;
    return piece;
  };
  try {
    outer: for await (const piece of s.deltas) {
      const got = scan.feed(piece);   // CHỈ một lần feed mỗi mảnh (feed cộng dồn vào bộ đệm)
      if (!moodSent) {   // mood tới trước câu chữ: trình duyệt chỉnh nét mặt + giọng (cao độ/tốc độ) ngay khi bắt đầu đọc
        const md = scan.mood();
        if (md) { moodSent = true; yield ev("mood", { mood: V.cleanMood(md) }); }
      }
      if (ctx.adult) {   // 13+: đẩy chữ ngay khi tới, không đợi hết câu, không lọc (chỉ giữ trần độ dài)
        const room = F.MAX_REPLY - acc.length, t = got.slice(0, Math.max(0, room));
        if (t) { if (!first) first = Date.now() - ctx.t0; acc += t; yield ev("delta", { t }); }
        continue;
      }
      pend += got;
      let m;
      while (!capped && (m = BOUND.exec(pend))) {
        const sentence = pend.slice(0, m.index + m[0].length);
        pend = pend.slice(sentence.length);
        const d = emit(sentence);
        if (blocked) break outer;
        if (d) { if (!first) first = Date.now() - ctx.t0; yield ev("delta", { t: d }); }
      }
    }
    if (blocked) s.abort();
    const res = blocked ? null : s.result();
    const v = blocked ? { ok: false, kind: "reply_" + blocked } : V.validateTurn(res.obj, { userText: ctx.userText, turns: ctx.turns, maxTurns: ctx.maxTurns, adult: ctx.adult, noTip: ctx.kickoff, outLang: ctx.outLang, voice: ctx.voice });
    const u = (res && res.usage) || {};
    const met = { rp: "turn_stream", ms: Date.now() - ctx.t0, firstMs: first || undefined, in: u.input_tokens, out: u.output_tokens, cacheRead: u.cache_read_input_tokens, cacheWrite: u.cache_creation_input_tokens };
    if (!v.ok) {
      ctx.log({ ...met, filtered_out: v.kind });
      const r = F.redirect("default", ctx.sc.fallbackLine);
      yield ev("done", { reply: r.reply, done: ctx.turns >= ctx.maxTurns, filtered: "out:" + v.kind, replace: acc.length > 0 });
      return;
    }
    ctx.log({ ...met, outLen: v.value.reply.length });
    ctx.onOk && ctx.onOk(v.value);
    const rest = v.value.reply.startsWith(acc) ? v.value.reply.slice(acc.length) : null;
    if (rest) yield ev("delta", { t: rest });
    yield ev("done", { ...v.value, replace: rest === null && acc.length > 0 });
  } catch (e) {
    try { s.abort(); } catch (x) {}
    ctx.log({ rp: "turn_stream_error", code: String((e && e.status) || (e && e.message) || "err").slice(0, 30), ms: Date.now() - ctx.t0 });
    yield ev("error", { fallback: true, error: "ai_failed" });
  } finally {
    try { s.abort(); } catch (x) {}   // khách ngắt (it.return) hoặc xong: đảm bảo fetch upstream bị huỷ, không để treo
  }
}

module.exports = { turnEvents, replyScanner, ev };
