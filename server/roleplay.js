"use strict";
/* AI NHẬP VAI luyện nói (Học thử ngay của Ngoại Ngữ): docs/PLAN-NGOAINGU-HOC-THU-AI-NHAP-VAI.md mục 4.2, 4.3, 4.5, 6.
   - Khoá chỉ từ env ANTHROPIC_API_KEY. Thiếu khoá / ROLEPLAY_ENABLED=off / hết trần chi phí / lỗi AI -> mã không-2xx kèm {fallback:true}
     để trình duyệt chuyển sang kịch bản cố định.
   - TOKEN PHIÊN (roleplay-session.js): /turn và /report đòi header x-rp-session (xin qua GET+POST /api/roleplay/session, thử thách 14 bit, chỉ từ trình duyệt đúng trang); ROLEPLAY_SESSION=off để tắt khẩn cấp; ROLEPLAY_SESSION_CALLS (200 lượt/token), ROLEPLAY_SESSIONS_PER_HOUR (30 token/giờ/IP).
   - Env tuỳ chọn: ROLEPLAY_FREE_MINUTES (10 phút/ngày miễn phí; 1 phút ≈ ROLEPLAY_TURNS_PER_MIN=2 lượt, trần lượt/ngày/IP; gói trả phí truyền opts.minutesOf), ROLEPLAY_TURNS_PER_HOUR (120), ROLEPLAY_DAILY_CAP (3000 đơn vị/ngày; lượt=1, báo cáo=4).
   - Lọc nghiêm đầu vào/đầu ra (trẻ <13): roleplay-filter.js. Prompt: roleplay-prompts.js. Validator: roleplay-check.js.
   - KHÔNG lưu hội thoại; chỉ log số liệu ẩn danh (độ dài, độ trễ, mã). */
const F = require("./roleplay-filter");
const NM = require("./ng-memory").pure;
const P = require("./roleplay-prompts");
const V = require("./roleplay-check");
const { callClaude, streamClaude } = require("./roleplay-llm");
const { turnEvents } = require("./roleplay-stream");
const createSession = require("./roleplay-session");
const makeWho = require("./roleplay-who");

const S = require("./roleplay-scenes");
const LG = require("./roleplay-lang");
const FAQ = require("./rp-faq");
const LESSON = require("./roleplay-lesson");
/* lượt mở đầu CHỦ ĐỘNG (khi có bộ nhớ, ở trò chuyện tự do): AI tự bắt chuyện thay vì câu chào có sẵn. Chuỗi này do server tạo (tin cậy), không phải lời người học. */
const KICKOFF = "(The learner has just opened the app. Start the conversation yourself: greet them warmly in your own words, show you remember them by mentioning ONE specific thing from the learner memory (a recent topic or a word they learned), and offer ONE small easy suggestion for today. At most 2 short sentences, end with a question.)";   // bối cảnh dựng từ kho tình huống (nguồn duy nhất) + "free-chat"

const fb = (out, status, reason) => out(status, { fallback: true, error: reason });
const roleOf = (x) => (x && (x.r === "a" || x.role === "assistant") ? "assistant" : "user");
const textOf = (x) => (x && (typeof x.t === "string" ? x.t : typeof x.content === "string" ? x.content : typeof x.text === "string" ? x.text : "")) || "";

/* bối cảnh: ưu tiên scenarioId (dữ liệu tin cậy); tương thích cũ: brief do trình duyệt gửi - phải qua lọc như văn bản người dùng */
function pickScenario(body, level) {
  const id = String(body.scenarioId || "");
  const sc = S.get(id, level, null, LG.norm(body.lang));
  if (sc) return sc;
  const b = body.brief;
  if (!id && b && typeof b === "object") {
    const parts = [b.title, b.situation, b.role].map((x) => F.checkInput(String(x || "").slice(0, 200)));
    if (parts.every((p) => p.ok)) return { id: "brief", role: parts[2].text || "the other person in this scene", situation: parts[0].text + ". " + parts[1].text, goals: [], fallbackLine: "Let's continue our scene." };
  }
  return null;
}
/* history từ trình duyệt KHÔNG tin được: lượt nào không qua lọc bị bỏ; xen kẽ user/assistant, bắt đầu bằng user */
function cleanHistory(h, adult, lang) {
  const out = [];
  for (const x of (Array.isArray(h) ? h : []).slice(-16)) {
    const role = roleOf(x), raw = textOf(x).slice(0, 700);
    const c = adult ? F.checkInputLite(raw) : role === "user" ? F.checkInput(raw) : F.checkOutput(raw, lang || "en");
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

module.exports = function install({ route, out, limited, env, ipHash, hmac }, opts = {}) {
  const log = opts.log || ((o) => console.log(JSON.stringify(o)));
  const hash = ipHash || ((x) => x);
  const on = () => env("ROLEPLAY_ENABLED", "on") !== "off";
  const key = () => env("ANTHROPIC_API_KEY", "");
  const available = () => on() && (!!opts.llm || !!key());
  const llmStream = opts.llmStream || (!opts.llm && key() ? (a) => streamClaude({ key: key(), ...a }) : null);   // chỉ dùng khi có khoá thật hoặc mock stream
  const llm = opts.llm || ((a) => callClaude({ key: key(), ...a }));
  const num = (k, d) => Math.max(1, +env(k, String(d)) || d);
  const day = () => new Date().toISOString().slice(0, 10);

  /* token phiên (roleplay-session.js): chỉ bật khi có hmac (chạy thật); bộ thử không truyền hmac thì không đòi token */
  const sess = createSession({ hmac, limited, env, hash, num, tsVerify: opts.tsVerify });
  sess.install(route, out);
  const whoOf = makeWho(sess, hash);   // khoá hạn mức theo mã phiên, không theo IP (roleplay-who.js)
  const noSession = async (headers, kind) => { const e = await sess.guard(headers, kind); return e ? out(e === "session" ? 401 : 429, { fallback: true, error: e }) : null; };

  async function budget(units) {
    for (let i = 0; i < units; i++) if (await limited("rp:cap:" + day(), num("ROLEPLAY_DAILY_CAP", 3000), 86400000)) return false;
    return true;
  }
  const ready = () => (!on() ? "off" : !available() ? "no_key" : null);
  const wantsSse = (body, headers) => body.stream === true || /text\/event-stream/.test(String((headers && headers.accept) || ""));
  const reply200 = (body, headers, r) => (wantsSse(body, headers) ? out(200, sse(r.reply, r), "text/event-stream; charset=utf-8") : out(200, r));

  /* lời mở đầu có sẵn: giao diện tiếng Việt + người mới (A1-A2) → thêm bản dịch tiếng Việt (câu Anh trước, câu Việt sau, mỗi câu một ngôn ngữ) */
  /* bản song ngữ: phần tiếng Việt bọc {vi}…{/vi} (xem roleplay-tags.js) để giọng đọc chọn đúng giọng, không phải đoán */
  const openerOf = (sc, level, ui, persona) => (persona && sc.id === S.FREE ? openerBase(sc, level, ui).replace(/\bBubi\b/g, persona) : openerBase(sc, level, ui));   // câu chào tự do xưng đúng tên linh vật
  const OPENER_VI = false;   // true: lời mở đầu TRÒ CHUYỆN TỰ DO của người mới cũng kèm bản dịch Việt (nghe như "nói Anh rồi dịch" → tắt). Tình huống kịch bản: luôn kèm như cũ
  const openerBase = (sc, level, ui) => (sc.id === S.FREE && sc.openers && !OPENER_VI ? sc.openers[Math.floor(Math.random() * sc.openers.length)] : (OPENER_VI || sc.id !== S.FREE) && ui === "vi" && P.BEGINNER(level) && sc.openerVi ? (sc.openerHead || sc.opener || "Hello!") + " {vi}" + sc.openerVi + "{/vi}" : sc.opener || "Hello! Shall we start?");

  /* bộ nhớ người học → đoạn ngắn đưa vào prompt. 13+ có gói AI: bản trên server (xuyên thiết bị). Khách / dưới 13: chỉ bản trên máy do trình duyệt gửi
     (KHÔNG tin: ép lại hình + lọc từng chuỗi bằng ng-memory). Lỗi gì cũng trả rỗng - bộ nhớ không được làm hỏng cuộc trò chuyện. */
  async function memoryFor(body, headers, adult) {
    try {
      if (body.memory && typeof body.memory === "object") return NM.compact(body.memory);   // bản trình duyệt đã đồng bộ đầu phiên: không đụng DB trên đường hội thoại
      if (adult && opts.memory) {
        const p = await opts.memory.of(headers);   // dự phòng: trình duyệt chưa có bản nào (phiên đầu / vừa xoá cache)
        if (p) return NM.compact(p);
      }
    } catch (e) { /* bỏ qua */ }
    return "";
  }

  /* trạng thái công khai (không dữ liệu cá nhân): trình duyệt biết AI có sẵn không để thẻ "Trò chuyện tự do" báo rõ cần AI */
  route("GET", /^\/api\/roleplay\/status$/, async () => out(200, { ai: !ready() }));

  route("POST", /^\/api\/roleplay\/turn$/, async ({ body, ip, headers }) => {
    const t0 = Date.now(), why = ready();
    if (why) return fb(out, 503, why);
    if (body.lang && !["en", "ja", "ko"].includes(body.lang)) return out(400, { fallback: true, error: "lang" });
    const tl = LG.norm(body.lang);   // ngôn ngữ đang luyện (en | ja | ko)
    const level = Object.hasOwn(P.LEVELS, body.level) ? body.level : "A2";
    const sc = pickScenario(body, level);
    if (!sc) return out(400, { fallback: true, error: "scenario" });
    const who = whoOf(headers, ip);

    const ui = body.ui === "vi" ? "vi" : "en";
    const persona = P.PERSONA_NAMES.includes(body.persona) ? body.persona : "";   // tên linh vật đang hiện ở trình duyệt (chỉ nhận trong danh sách)   // ngôn ngữ giao diện của người học: "vi" → chế độ song ngữ theo trình độ (roleplay-prompts.js langBlock)
    const lesson = LESSON.validate(body.lesson);   // chế độ bài học: {goal, mustUse} đã kiểm tra, hoặc null
    const adult = body.adult === true;   // người dùng tự chọn 13+ ở cửa chọn tuổi: bỏ lọc nội dung để phản hồi nhanh; dưới 13 / không rõ thì lọc chặt
    const outLang = LG.outLang(tl, ui);   // ngôn ngữ cho bộ lọc đầu ra (ja/ko cho phép chữ không Latin)
    const hist = cleanHistory(body.history, adult, outLang);
    let userText = body.userText;
    if (userText == null && hist.length && hist[hist.length - 1].role === "user") userText = hist.pop().content;   // tương thích cũ: lượt người học nằm cuối history

    /* TỐC ĐỘ: trước khi gọi AI, các việc I/O ĐỘC LẬP chạy SONG SONG thay vì tuần tự (mỗi việc là một vòng tới cơ sở dữ liệu, ~55 ms ở dev, nhiều hơn ở Worker):
       kiểm phiên + hạn mức theo giờ chạy cùng lúc, đồng thời bắt đầu sẵn tra số phút của gói và bộ nhớ người học (chỉ lượt thường, không phải lời mở đầu). */
    const early = userText != null && userText !== "";
    const acctP = opts.accountOf ? Promise.resolve(opts.accountOf(headers)).catch(() => "") : Promise.resolve("");   // tài khoản (gói trả phí hoặc free đã đăng nhập): "" nếu chưa đăng nhập
    const minsP = early && opts.minutesOf ? Promise.resolve(opts.minutesOf(headers)).catch(() => 0) : null;
    const memP = early ? memoryFor(body, headers, adult) : null;   // memoryFor không ném lỗi (trả rỗng)
    const [ns, hrOver] = await Promise.all([noSession(headers), (async () => {   // gói trả phí: trần giờ nới bằng trần ngày của gói (chỉ còn hạn mức phút/ngày giới hạn); miễn phí giữ 120 lượt/giờ
        const pm = minsP ? await minsP : 0;
        return limited("rp:t:" + who, pm ? Math.max(num("ROLEPLAY_TURNS_PER_HOUR", 120), Math.ceil(pm * num("ROLEPLAY_TURNS_PER_MIN", 5))) : num("ROLEPLAY_TURNS_PER_HOUR", 120), 3600000);
      })()]);
    if (ns) return ns;
    if (hrOver) return out(429, { fallback: true, error: "rate_limited" });

    let kickoff = false, memText = null;
    if (userText == null || userText === "") {   // mở đầu phiên
      if (hist.length) return out(400, { fallback: true, error: "empty" });
      memText = await memoryFor(body, headers, adult);
      if (!(memText && sc.id === S.FREE)) {   // chưa có gì để nhớ / đang vào một tình huống cụ thể: lời chào có sẵn của nhân vật, không tốn LLM
        log({ rp: "opener", ms: Date.now() - t0 });
        return reply200(body, headers, { reply: openerOf(sc, level, ui, persona), done: false });
      }
      kickoff = true;   // có bộ nhớ + trò chuyện tự do: AI chủ động bắt chuyện (1 lượt LLM, đi qua đủ hạn mức/ngân sách như lượt thường)
      userText = KICKOFF;
    }
    const opener = () => reply200(body, headers, { reply: openerOf(sc, level, ui, persona), done: false });   // lui về câu có sẵn nếu AI mở đầu lỗi
    const ci = kickoff ? { ok: true, text: KICKOFF } : adult ? F.checkInputLite(userText) : F.checkInput(userText);
    if (!ci.ok) {
      if (ci.kind === "empty" || ci.kind === "too_long") return out(400, { fallback: true, error: ci.kind });
      log({ rp: "filtered_in", kind: ci.kind, ms: Date.now() - t0 });
      const r = F.redirect(ci.kind, sc.fallbackLine);
      return reply200(body, headers, { reply: r.reply, note_vi: r.note_vi, done: false, filtered: ci.kind });
    }
    const turns = hist.filter((m) => m.role === "user").length + 1;
    if (turns > P.MAX_TURNS + 1) return reply200(body, headers, { reply: "Great job today! See you next time.", done: true });
    /* ĐĂNG NHẬP (NG_FREE=on): nói thử ROLEPLAY_ANON_TURNS (3) lượt không cần tài khoản; lượt sau phải có tài khoản (gói trả phí hoặc email+OTP) để phút free tính theo tài khoản. Đếm theo history đã lọc, không tin trình duyệt. */
    if (!kickoff && opts.freeLogin && opts.freeLogin() && turns > num("ROLEPLAY_ANON_TURNS", 3) && !(await acctP)) return out(401, { fallback: true, error: "login" });
    /* hạn mức theo thời gian/ngày: phút (mặc định miễn phí 10; gói trả phí 30/60/120 qua opts.minutesOf(headers)) × số lượt mỗi phút ≈ trần lượt/ngày/IP.
       Trình duyệt tự đếm phút hiển thị; đây là trần cứng ở server nếu client bị xoá/giả. */
    /* KHO CÂU HỎI HAY GẶP dùng chung (rp-faq.js): câu hỏi độc lập đã có câu trả lời (đã qua lọc) thì trả luôn, KHÔNG gọi AI, không tốn hạn mức ngày/ngân sách */
    const fk = opts.faq && !kickoff && !lesson ? FAQ.keyOf({ text: ci.text, scene: sc.id, tl, level, ui, adult }) : null;
    if (fk) {
      const hit = await opts.faq.get(fk);
      if (hit && hit.r) {
        log({ rp: "faq_hit", ms: Date.now() - t0 });
        return reply200(body, headers, { reply: hit.r, mood: hit.m || "neutral", done: turns >= P.MAX_TURNS, cached: true });
      }
    }
    const saveFaq = (v) => { if (fk && v && v.reply && !v.done && !v.switch && !P.PERSONA_NAMES.some((n) => v.reply.includes(n))) opts.faq.put(fk, { r: v.reply, m: v.mood }); };
    /* TỐC ĐỘ: hạn mức NGÀY + ngân sách chung chạy NỀN (gate), song song với việc dựng prompt và MỞ KẾT NỐI AI (đường stream): AI mất ~0,8 s nên các vòng DB này nằm gọn trong đó.
       Bị chặn → huỷ ngay kết nối AI vừa mở (chưa có byte nào tới người học). Lượt đã qua kiểm phiên + hạn mức GIỜ nên số lần "mở rồi huỷ" bị chặn trần (30/giờ/IP).
       Ngân sách chỉ tính SAU hạn mức ngày (request bị chặn không tiêu ngân sách chung). */
    const gate = async () => {
      /* hạn mức theo thời gian/ngày: phút (mặc định miễn phí 10; gói trả phí 30/60/120 qua opts.minutesOf(headers)) × số lượt mỗi phút ≈ trần lượt/ngày/IP.
         Trình duyệt tự đếm phút hiển thị; đây là trần cứng ở server nếu client bị xoá/giả. */
      let mins = Math.max(1, +(minsP ? await minsP : opts.minutesOf ? await opts.minutesOf(headers) : 0) || num("ROLEPLAY_FREE_MINUTES", 10));
      /* người có gói AI: trần NGÀY tính theo TÀI KHOẢN (không đổi theo phiên/máy/IP, đổi thiết bị hay xoá dữ liệu cũng không có thêm phút); người miễn phí: theo mã phiên */
      const uid = await acctP;
      const ctl = uid && opts.aiCtrl ? await opts.aiCtrl.check(uid) : {};   // admin: chặn / đè số phút theo tài khoản (server/ng-ai-ctrl.js)
      if (ctl.blocked) { opts.aiCtrl.record(uid, "blocked"); return out(403, { fallback: true, error: "blocked" }); }
      if (ctl.minutes) mins = ctl.minutes;
      if (await limited("rp:d:" + (uid ? "u" + uid : who), Math.ceil(mins * num("ROLEPLAY_TURNS_PER_MIN", 5)), 86400000)) return out(429, { fallback: true, error: "time_limit", minutes: mins });
      if (!(await budget(1))) return fb(out, 503, "budget");
      if (uid && opts.aiCtrl) opts.aiCtrl.record(uid, "turns");   // sổ lượt dùng theo tài khoản (admin xem)
      return null;
    };
    const gateP = gate();

    const voice = body.voice === true && !kickoff;   // lời người học đến từ nhận dạng giọng nói: cho AI sửa lỗi nghe nhầm (heard_fix)
    const messages = hist.concat([{ role: "user", content: ci.text + (voice ? "\n[transcribed from speech; may contain misheard words]" : "") }]);
    if (memText === null) memText = memP ? await memP : await memoryFor(body, headers, adult);
    if (wantsSse(body, headers) && llmStream) {   // stream thật: chữ đầu tới trình duyệt ngay khi câu đầu qua lọc; adapter đọc r.stream (xem app.js)
      let err = null;
      const sP = llmStream({ kind: "turn", system: P.turnSystem(sc, level, adult, memText, body.reacted === true, ui, persona, tl, lesson), messages, schema: P.TURN_SCHEMA }).catch((e) => ((err = e), null));
      const [blocked, s] = await Promise.all([gateP, sP]);
      if (blocked) { if (s && s.abort) s.abort(); return blocked; }   // bị chặn (hạn mức ngày / ngân sách): huỷ kết nối AI vừa mở
      if (err || !s) {
        log({ rp: "turn_error", code: String((err && err.status) || (err && err.message) || "err").slice(0, 30), ms: Date.now() - t0 });
        return kickoff ? opener() : fb(out, 502, "ai_failed");
      }
      return { status: 200, type: "text/event-stream; charset=utf-8", cancel: () => s.abort(), stream: turnEvents(s, { adult, kickoff, outLang, userText: ci.text, voice, turns, onOk: saveFaq, maxTurns: P.MAX_TURNS, sc, t0, log }) };
    }
    const blocked2 = await gateP;
    if (blocked2) return blocked2;
    let res;
    try {
      res = await llm({ kind: "turn", system: P.turnSystem(sc, level, adult, memText, body.reacted === true, ui, persona, tl, lesson), messages, schema: P.TURN_SCHEMA });
    } catch (e) {
      log({ rp: "turn_error", code: String((e && e.status) || (e && e.message) || "err").slice(0, 30), ms: Date.now() - t0 });
      return kickoff ? opener() : fb(out, 502, "ai_failed");
    }
    const v = V.validateTurn(res.obj, { userText: ci.text, turns, maxTurns: P.MAX_TURNS, adult, noTip: kickoff, outLang, voice });
    const u = res.usage || {};
    const met = { rp: "turn", ms: Date.now() - t0, inLen: ci.text.length, in: u.input_tokens, out: u.output_tokens, cacheRead: u.cache_read_input_tokens, cacheWrite: u.cache_creation_input_tokens };
    if (!v.ok) {   // đầu ra vi phạm (link, hỏi thông tin cá nhân, lạc ngôn ngữ...): thay bằng câu an toàn trong bối cảnh
      log({ ...met, filtered_out: v.kind });
      const r = F.redirect("default", sc.fallbackLine);
      return reply200(body, headers, { reply: r.reply, done: turns >= P.MAX_TURNS, filtered: "out:" + v.kind });
    }
    log({ ...met, outLen: v.value.reply.length });
    saveFaq(v.value);
    return reply200(body, headers, v.value);
  });

  route("POST", /^\/api\/roleplay\/report$/, async ({ body, ip, headers }) => {
    const t0 = Date.now(), why = ready();
    if (why) return fb(out, 503, why);
    const ns = await noSession(headers);
    if (ns) return ns;
    const level = Object.hasOwn(P.LEVELS, body.level) ? body.level : "A2";
    const sc = pickScenario(body, level);
    if (!sc) return out(400, { fallback: true, error: "scenario" });
    if (await limited("rp:r:" + whoOf(headers, ip), 8, 3600000)) return out(429, { fallback: true, error: "rate_limited" });
    const tl = LG.norm(body.lang),
      hist = cleanHistory(body.history, body.adult === true, LG.outLang(tl, body.ui === "vi" ? "vi" : "en"));
    const learner = hist.filter((m) => m.role === "user" && m.content !== "(start the scene)").map((m) => m.content);
    if (!learner.length) return out(400, { fallback: true, error: "empty" });
    if (!(await budget(4))) return fb(out, 503, "budget");
    const transcript = hist.map((m) => (m.role === "user" ? "learner: " : "partner: ") + m.content).join("\n");
    let res;
    try {
      res = await llm({ kind: "report", system: P.reportSystem(sc, level, tl), messages: [{ role: "user", content: transcript }], schema: P.REPORT_SCHEMA });
    } catch (e) {
      log({ rp: "report_error", code: String((e && e.status) || (e && e.message) || "err").slice(0, 30), ms: Date.now() - t0 });
      return fb(out, 502, "ai_failed");
    }
    const v = V.validateReport(res.obj, { learner, pronunciation: body.pronunciation, tl });
    log({ rp: "report", ok: v.ok, kind: v.kind, ms: Date.now() - t0, inLen: transcript.length });
    if (!v.ok) return fb(out, 502, "ai_failed");
    /* bộ nhớ sau phiên: 13+ có gói AI -> gộp vào bản trong DB (xuyên thiết bị); khách / dưới 13 -> gộp không lưu (stateless) từ bản trình duyệt gửi lên, trả về để lưu trên máy */
    const delta = { level, scene: { id: sc.id, title: S.titleOf(sc.id) }, report: v.value };
    let mem = body.adult === true && opts.memory ? await opts.memory.learn(headers, delta, body.memory) : null;
    if (!mem) mem = NM.merge(body.memory, delta);
    return out(200, { ...v.value, memory: mem });
  });
  require("./roleplay-vitrans")({ route, out, limited, env }, { noSession, num, log, llm, whoOf, ready });   // bản dịch tiếng Việt dưới phụ đề (gọi riêng sau "done"): roleplay-vitrans.js
  require("./roleplay-stt")({ route, out, limited, env, hash }, { noSession, num, log, minutesOf: opts.minutesOf, userOf: opts.userOf, stt: opts.stt, whoOf, aiCtrl: opts.aiCtrl });   // nghe đa ngôn ngữ (Groq Whisper, chỉ người có gói): roleplay-stt.js
  require("./roleplay-tts")({ route, out, limited, env, hash }, { noSession, num, log, tts: opts.tts, ttsStream: opts.ttsStream, whoOf });   // giọng đọc (dịch vụ tts-server: Kokoro + VieNeu): roleplay-tts.js
  return { on, available };
};
module.exports.cleanHistory = cleanHistory;
