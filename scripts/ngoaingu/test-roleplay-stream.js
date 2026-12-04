"use strict";
/* Ca thử STREAM (LLM giả, không mạng) cho AI nhập vai: delta đến trước done, nội dung xấu bị chặn giữa chừng, lỗi giữa luồng,
   bộ rút trường reply, streamClaude với fetch giả, hợp đồng JSON thường khi không stream. Gọi từ test-roleplay.js. */
const install = require("../../server/roleplay");
const { replyScanner } = require("../../server/roleplay-stream");
const { streamClaude } = require("../../server/roleplay-llm");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chunk = (s, n) => s.match(new RegExp(".{1," + n + "}", "gs"));
/* LLM stream giả: pieces = mảnh JSON; failAfter = ném lỗi sau mảnh thứ n */
const mkStream = (json, { n = 5, failAfter, gap = 0, final } = {}) => async () => {
  let aborted = false;
  async function* deltas() {
    const ps = chunk(json, n);
    for (let i = 0; i < ps.length; i++) {
      if (aborted) return;
      if (failAfter === i) throw new Error("boom");
      if (gap) await sleep(gap);
      yield ps[i];
    }
  }
  return { deltas: deltas(), abort: () => (aborted = true), result: () => ({ obj: final || JSON.parse(json), usage: { output_tokens: 9 } }), get aborted() { return aborted; } };
};
const J = (o) => JSON.stringify(Object.assign({ reply: "Hi!", tip_better: "", tip_why_vi: "", done: false }, o));
const parse = async (r) => {
  const ev = [];
  for await (const c of r.stream) for (const b of c.split("\n\n").filter(Boolean)) ev.push({ name: /^event: (\S+)/.exec(b)[1], data: JSON.parse(/data: (.*)$/m.exec(b)[1]), at: Date.now() });
  return ev;
};

module.exports = async function run(t) {
  const out = (status, body, type) => ({ status, body, type });
  const mk = (llmStream, extra = {}) => {
    const routes = [];
    let n = 0;
    install({ route: (m, re, fn) => routes.push({ re, fn }), out, limited: async () => false, env: (k, d) => (k === "ANTHROPIC_API_KEY" ? "x" : d), ipHash: (x) => x }, { llmStream, llm: extra.llm, log: () => {} });
    return (body) => routes.find((r) => r.re.test("/api/roleplay/turn")).fn({ body: { scenarioId: "cafe-order", lang: "en", level: "A2", userText: "I want a latte", history: [], ...body }, ip: "i" + ++n, headers: {} });
  };
  const text = (ev) => ev.filter((e) => e.name === "delta").map((e) => e.data.t).join("");

  /* 1. delta đến trước done, ghép lại đúng reply, câu theo câu, tip qua validator */
  let r = await mk(mkStream(J({ reply: "Sure thing! One latte, coming up. Anything else for you?", tip_better: "I would like a latte.", tip_why_vi: "Lịch sự hơn." }), { gap: 2 }))({ stream: true });
  t("stream: status 200 + event-stream + có r.stream", r.status === 200 && /event-stream/.test(r.type) && r.stream && !r.body);
  let ev = await parse(r);
  const di = ev.findIndex((e) => e.name === "delta"), dn = ev.findIndex((e) => e.name === "done");
  t("stream: delta đến trước done", di === 0 && dn === ev.length - 1 && ev.filter((e) => e.name === "delta").length >= 2, ev.map((e) => e.name).join());
  t("stream: ghép delta = reply cuối", text(ev) === "Sure thing! One latte, coming up. Anything else for you?" && ev[dn].data.reply === text(ev), text(ev));
  t("stream: done có tip đã qua validator, không replace", ev[dn].data.tip && ev[dn].data.tip.better === "I would like a latte." && !ev[dn].data.replace);
  t("stream: delta đầu tới sớm hơn done (thời gian)", ev[0].at < ev[dn].at);

  /* 2. nội dung xấu giữa chừng: câu xấu không bao giờ tới trình duyệt, upstream bị huỷ, done thay bằng câu an toàn */
  const bad = "Nice choice! Send me your phone number and where do you live? Okay.";
  let st;
  const mkBad = mkStream(J({ reply: bad }), { n: 4 });
  r = await mk(async (a) => (st = await mkBad(a)))({ stream: true });
  ev = await parse(r);
  const all = JSON.stringify(ev);
  t("chặn giữa chừng: câu đầu sạch đã đi, câu xấu không lọt", text(ev).startsWith("Nice choice!") && !/phone|live|number/i.test(text(ev)), text(ev));
  t("chặn giữa chừng: done filtered out + replace + câu an toàn", ev[ev.length - 1].name === "done" && /^out:/.test(ev[ev.length - 1].data.filtered) && ev[ev.length - 1].data.replace === true && !/phone number/i.test(ev[ev.length - 1].data.reply), all);
  t("chặn giữa chừng: huỷ luồng upstream", st.aborted === true);
  r = await mk(mkStream(J({ reply: "Check www.evil.com now. Bye!" }), { n: 3 }))({ stream: true });
  ev = await parse(r);
  t("chặn link ngay câu đầu: không có delta nào", !ev.some((e) => e.name === "delta") && ev[ev.length - 1].data.filtered === "out:reply_link" && ev[ev.length - 1].data.replace === false, JSON.stringify(ev));
  r = await mk(mkStream(J({ reply: "Hello <script>x</script> friend. Bye." }), { n: 3 }))({ stream: true });
  ev = await parse(r);
  t("chặn HTML", !/script/i.test(JSON.stringify(ev.filter((e) => e.name === "delta"))) && /out:/.test(ev[ev.length - 1].data.filtered));
  r = await mk(mkStream(J({ reply: "Great! You are stupid. Bye." }), { n: 3 }))({ stream: true });
  ev = await parse(r);
  t("chặn từ cấm cả khi mảnh JSON cắt giữa chữ", !/stupid/i.test(JSON.stringify(ev)) && /out:/.test(ev[ev.length - 1].data.filtered));

  /* 3. lỗi giữa luồng -> event error {fallback:true}, không có done */
  r = await mk(mkStream(J({ reply: "Welcome in! What would you like today?" }), { n: 6, failAfter: 8 }))({ stream: true });
  ev = await parse(r);
  t("lỗi giữa luồng -> error fallback, không done", ev[ev.length - 1].name === "error" && ev[ev.length - 1].data.fallback === true && !ev.some((e) => e.name === "done"), JSON.stringify(ev));
  r = await mk(mkStream('{"reply": "Hello there! How are you?"', { n: 7, final: null }))({ stream: true });   // JSON cụt, result() ném
  ev = await parse(r);
  t("JSON cụt cuối luồng -> error", ev[ev.length - 1].name === "error" || ev[ev.length - 1].data.filtered);
  r = await mk(async () => { throw Object.assign(new Error("anthropic 529"), { status: 529 }); })({ stream: true });
  t("lỗi trước khi stream -> JSON 502 fallback như cũ", r.status === 502 && r.body.fallback && !r.stream, JSON.stringify(r.body));

  /* 4. hợp đồng JSON thường khi không gửi stream:true; opener/lọc đầu vào không dùng LLM */
  r = await mk(mkStream(J()), { llm: async () => ({ obj: { reply: "Sure! Anything else?", tip_better: "", tip_why_vi: "", done: false }, usage: {} }) })({});
  t("không stream:true -> JSON thường (dùng llm thường, không llmStream)", r.status === 200 && r.body.reply === "Sure! Anything else?" && !r.stream, JSON.stringify(r.body));
  r = await mk(mkStream(J()))({ stream: true, userText: "f u c k" });
  t("đầu vào xấu + stream -> SSE từ bộ lọc, không LLM", r.status === 200 && /event: done/.test(r.body) && /filtered/.test(r.body));

  /* 5. bộ rút reply: mảnh 1 ký tự, escape, \uXXXX bị cắt */
  const sc = replyScanner();
  let got = "";
  for (const c of '{"reply":"He said \\"hi\\" \\u0041\\n ok","tip_better":"zzz","done":false}') got += sc.feed(c);
  t("replyScanner mảnh 1 ký tự + escape", got === 'He said "hi" A\n ok', JSON.stringify(got));

  /* 6. streamClaude: SSE Anthropic giả, mảnh cắt ngang sự kiện */
  const sse = (n, d) => "event: " + n + "\ndata: " + JSON.stringify(d) + "\n\n";
  const wire = sse("message_start", { type: "message_start", message: { usage: { input_tokens: 40 } } }) + chunk(JSON.stringify({ reply: "Hi there! Ready?", tip_better: "", tip_why_vi: "", done: false }), 6).map((p) => sse("content_block_delta", { type: "content_block_delta", delta: { type: "text_delta", text: p } })).join("") + sse("message_delta", { type: "message_delta", delta: { stop_reason: "end_turn" }, usage: { output_tokens: 22 } });
  const fakeFetch = async (url, o) => ({ ok: true, status: 200, body: new ReadableStream({ start(c) { const e = new TextEncoder().encode(wire); for (let i = 0; i < e.length; i += 11) c.enqueue(e.slice(i, i + 11)); c.close(); } }), _b: JSON.parse(o.body) });
  let sent;
  const s = await streamClaude({ key: "k", kind: "turn", system: [], messages: [], schema: {}, fetchImpl: async (u, o) => ((sent = JSON.parse(o.body)), fakeFetch(u, o)) });
  let joined = "";
  for await (const p of s.deltas) joined += p;
  const res = s.result();
  t("streamClaude: gửi stream:true, ghép đúng, usage gộp", sent.stream === true && res.obj.reply === "Hi there! Ready?" && res.usage.input_tokens === 40 && res.usage.output_tokens === 22 && joined.includes("Hi there"), JSON.stringify(res));
  let thrown = false;
  try { await streamClaude({ key: "k", kind: "turn", system: [], messages: [], schema: {}, fetchImpl: async () => ({ ok: false, status: 529 }) }); } catch (e) { thrown = e.status === 529; }
  t("streamClaude: HTTP lỗi ném ngay", thrown);
};
