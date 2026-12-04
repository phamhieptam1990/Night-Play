"use strict";
/* AI NHẬP VAI luyện nói (Học thử ngay của Ngoại Ngữ): docs/PLAN-NGOAINGU-HOC-THU-AI-NHAP-VAI.md mục 4.2, 4.3, 4.5, 6.
   - Khoá chỉ từ env ANTHROPIC_API_KEY. Thiếu khoá / ROLEPLAY_ENABLED=off / hết trần chi phí / lỗi AI -> mã không-2xx kèm {fallback:true}
     để trình duyệt chuyển sang kịch bản cố định.
   - Env tuỳ chọn: ROLEPLAY_SESSIONS_PER_DAY (3), ROLEPLAY_TURNS_PER_HOUR (30), ROLEPLAY_DAILY_CAP (3000 đơn vị/ngày; lượt=1, báo cáo=4).
   - Lọc nghiêm đầu vào/đầu ra (trẻ <13): roleplay-filter.js. Prompt: roleplay-prompts.js. Validator: roleplay-check.js.
   - KHÔNG lưu hội thoại; chỉ log số liệu ẩn danh (độ dài, độ trễ, mã). */
const F = require("./roleplay-filter");
const P = require("./roleplay-prompts");
const V = require("./roleplay-check");
const { callClaude, streamClaude } = require("./roleplay-llm");
const { turnEvents } = require("./roleplay-stream");

let SCENARIOS = {};
try {
  for (const s of require("../landing/ngoaingu/data/roleplay/scenarios.json").scenarios) SCENARIOS[s.id] = s;
} catch (e) {
  console.error("roleplay: không đọc được scenarios.json");
}

const fb = (out, status, reason) => out(status, { fallback: true, error: reason });
const roleOf = (x) => (x && (x.r === "a" || x.role === "assistant") ? "assistant" : "user");
const textOf = (x) => (x && (typeof x.t === "string" ? x.t : typeof x.content === "string" ? x.content : typeof x.text === "string" ? x.text : "")) || "";

/* bối cảnh: ưu tiên scenarioId (dữ liệu tin cậy); tương thích cũ: brief do trình duyệt gửi - phải qua lọc như văn bản người dùng */
function pickScenario(body) {
  const id = String(body.scenarioId || "");
  if (SCENARIOS[id]) return SCENARIOS[id];
  const b = body.brief;
  if (!id && b && typeof b === "object") {
    const parts = [b.title, b.situation, b.role].map((x) => F.checkInput(String(x || "").slice(0, 200)));
    if (parts.every((p) => p.ok)) return { id: "brief", role: parts[2].text || "the other person in this scene", situation: parts[0].text + ". " + parts[1].text, goals: [], fallbackLine: "Let's continue our scene." };
  }
  return null;
}
/* history từ trình duyệt KHÔNG tin được: lượt nào không qua lọc bị bỏ; xen kẽ user/assistant, bắt đầu bằng user */
function cleanHistory(h) {
  const out = [];
  for (const x of (Array.isArray(h) ? h : []).slice(-16)) {
    const role = roleOf(x), raw = textOf(x).slice(0, 700);
    const c = role === "user" ? F.checkInput(raw) : F.checkOutput(raw, "en");
    if (!c.ok) continue;
    const last = out[out.length - 1];
    if (last && last.role === role) last.content += " " + c.text;
    else out.push({ role, content: c.text });
  }
  if (out.length && out[0].role === "assistant") out.unshift({ role: "user", content: "(start the scene)" });
  return out;
}
const sse = (reply, final) => {
  const words = reply.split(" "), ev = [];
  for (let i = 0; i < words.length; i += 3) ev.push("event: delta\ndata: " + JSON.stringify({ t: words.slice(i, i + 3).join(" ") + (i + 3 < words.length ? " " : "") }) + "\n\n");
  ev.push("event: done\ndata: " + JSON.stringify(final) + "\n\n");
  return ev.join("");
};

module.exports = function install({ route, out, limited, env, ipHash }, opts = {}) {
  const log = opts.log || ((o) => console.log(JSON.stringify(o)));
  const hash = ipHash || ((x) => x);
  const on = () => env("ROLEPLAY_ENABLED", "on") !== "off";
  const key = () => env("ANTHROPIC_API_KEY", "");
  const available = () => on() && (!!opts.llm || !!key());
  const llmStream = opts.llmStream || (!opts.llm && key() ? (a) => streamClaude({ key: key(), ...a }) : null);   // chỉ dùng khi có khoá thật hoặc mock stream
  const llm = opts.llm || ((a) => callClaude({ key: key(), ...a }));
  const num = (k, d) => Math.max(1, +env(k, String(d)) || d);
  const day = () => new Date().toISOString().slice(0, 10);

  async function budget(units) {
    for (let i = 0; i < units; i++) if (await limited("rp:cap:" + day(), num("ROLEPLAY_DAILY_CAP", 3000), 86400000)) return false;
    return true;
  }
  const ready = () => (!on() ? "off" : !available() ? "no_key" : null);
  const wantsSse = (body, headers) => body.stream === true || /text\/event-stream/.test(String((headers && headers.accept) || ""));
  const reply200 = (body, headers, r) => (wantsSse(body, headers) ? out(200, sse(r.reply, r), "text/event-stream; charset=utf-8") : out(200, r));

  route("POST", /^\/api\/roleplay\/turn$/, async ({ body, ip, headers }) => {
    const t0 = Date.now(), why = ready();
    if (why) return fb(out, 503, why);
    if (body.lang && body.lang !== "en") return out(400, { fallback: true, error: "lang" });
    const sc = pickScenario(body);
    if (!sc) return out(400, { fallback: true, error: "scenario" });
    const level = P.LEVELS[body.level] ? body.level : "A2";
    const who = hash(ip);
    if (await limited("rp:t:" + who, num("ROLEPLAY_TURNS_PER_HOUR", 30), 3600000)) return out(429, { fallback: true, error: "rate_limited" });

    const hist = cleanHistory(body.history);
    let userText = body.userText;
    if (userText == null && hist.length && hist[hist.length - 1].role === "user") userText = hist.pop().content;   // tương thích cũ: lượt người học nằm cuối history
    const isStart = !hist.length;
    if (isStart && (await limited("rp:s:" + who, num("ROLEPLAY_SESSIONS_PER_DAY", 3), 86400000))) return out(429, { fallback: true, error: "session_limit" });

    if (userText == null || userText === "") {   // mở đầu phiên: lời chào có sẵn của nhân vật, không tốn LLM
      if (hist.length) return out(400, { fallback: true, error: "empty" });
      log({ rp: "opener", ms: Date.now() - t0 });
      return reply200(body, headers, { reply: sc.opener || "Hello! Shall we start?", done: false });
    }
    const ci = F.checkInput(userText);
    if (!ci.ok) {
      if (ci.kind === "empty" || ci.kind === "too_long") return out(400, { fallback: true, error: ci.kind });
      log({ rp: "filtered_in", kind: ci.kind, ms: Date.now() - t0 });
      const r = F.redirect(ci.kind, sc.fallbackLine);
      return reply200(body, headers, { reply: r.reply, note_vi: r.note_vi, done: false, filtered: ci.kind });
    }
    const turns = hist.filter((m) => m.role === "user").length + 1;
    if (turns > P.MAX_TURNS + 1) return reply200(body, headers, { reply: "Great job today! See you next time.", done: true });
    if (!(await budget(1))) return fb(out, 503, "budget");

    const messages = hist.concat([{ role: "user", content: ci.text }]);
    if (wantsSse(body, headers) && llmStream) {   // stream thật: chữ đầu tới trình duyệt ngay khi câu đầu qua lọc; adapter đọc r.stream (xem app.js)
      let s;
      try {
        s = await llmStream({ kind: "turn", system: P.turnSystem(sc, level), messages, schema: P.TURN_SCHEMA });
      } catch (e) {
        log({ rp: "turn_error", code: String((e && e.status) || (e && e.message) || "err").slice(0, 30), ms: Date.now() - t0 });
        return fb(out, 502, "ai_failed");
      }
      return { status: 200, type: "text/event-stream; charset=utf-8", cancel: () => s.abort(), stream: turnEvents(s, { userText: ci.text, turns, maxTurns: P.MAX_TURNS, sc, t0, log }) };
    }
    let res;
    try {
      res = await llm({ kind: "turn", system: P.turnSystem(sc, level), messages, schema: P.TURN_SCHEMA });
    } catch (e) {
      log({ rp: "turn_error", code: String((e && e.status) || (e && e.message) || "err").slice(0, 30), ms: Date.now() - t0 });
      return fb(out, 502, "ai_failed");
    }
    const v = V.validateTurn(res.obj, { userText: ci.text, turns, maxTurns: P.MAX_TURNS });
    const u = res.usage || {};
    const met = { rp: "turn", ms: Date.now() - t0, inLen: ci.text.length, in: u.input_tokens, out: u.output_tokens, cacheRead: u.cache_read_input_tokens, cacheWrite: u.cache_creation_input_tokens };
    if (!v.ok) {   // đầu ra vi phạm (link, hỏi thông tin cá nhân, lạc ngôn ngữ...): thay bằng câu an toàn trong bối cảnh
      log({ ...met, filtered_out: v.kind });
      const r = F.redirect("default", sc.fallbackLine);
      return reply200(body, headers, { reply: r.reply, done: turns >= P.MAX_TURNS, filtered: "out:" + v.kind });
    }
    log({ ...met, outLen: v.value.reply.length });
    return reply200(body, headers, v.value);
  });

  route("POST", /^\/api\/roleplay\/report$/, async ({ body, ip }) => {
    const t0 = Date.now(), why = ready();
    if (why) return fb(out, 503, why);
    const sc = pickScenario(body);
    if (!sc) return out(400, { fallback: true, error: "scenario" });
    const level = P.LEVELS[body.level] ? body.level : "A2";
    if (await limited("rp:r:" + hash(ip), 8, 3600000)) return out(429, { fallback: true, error: "rate_limited" });
    const hist = cleanHistory(body.history);
    const learner = hist.filter((m) => m.role === "user" && m.content !== "(start the scene)").map((m) => m.content);
    if (!learner.length) return out(400, { fallback: true, error: "empty" });
    if (!(await budget(4))) return fb(out, 503, "budget");
    const transcript = hist.map((m) => (m.role === "user" ? "learner: " : "partner: ") + m.content).join("\n");
    let res;
    try {
      res = await llm({ kind: "report", system: P.reportSystem(sc, level), messages: [{ role: "user", content: transcript }], schema: P.REPORT_SCHEMA });
    } catch (e) {
      log({ rp: "report_error", code: String((e && e.status) || (e && e.message) || "err").slice(0, 30), ms: Date.now() - t0 });
      return fb(out, 502, "ai_failed");
    }
    const v = V.validateReport(res.obj, { learner, pronunciation: body.pronunciation });
    log({ rp: "report", ok: v.ok, kind: v.kind, ms: Date.now() - t0, inLen: transcript.length });
    return v.ok ? out(200, v.value) : fb(out, 502, "ai_failed");
  });
  return { on, available };
};
module.exports.cleanHistory = cleanHistory;
