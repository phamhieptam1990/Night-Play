"use strict";
/* Gọi Claude (Anthropic Messages API) bằng fetch - Worker/Netlify không cần thêm gói. Khoá chỉ từ env, không bao giờ log.
   Lượt thoại: claude-haiku-5-5 (tắt thinking, effort thấp) - Báo cáo: claude-sonnet-5-5 (effort thấp). Cả hai: prompt caching ở system. */

const API = "https://api.anthropic.com/v1/messages";
const MODELS = { turn: "claude-haiku-5-5", trans: "claude-haiku-5-5", report: "claude-sonnet-5-5" };

function body(kind, system, messages, schema, structured, model, maxTokens) {
  const b = { model, max_tokens: maxTokens || (kind === "turn" ? 250 : kind === "trans" ? 500 : 1200), system, messages, output_config: { effort: "low" } };
  if (kind === "turn" || kind === "trans") b.thinking = { type: "disabled" };   // Haiku 5.5: tắt thinking được khi effort <= high; Sonnet 5.5 thì bỏ trống (thinking luôn bật, effort thấp)
  if (structured) b.output_config.format = { type: "json_schema", schema };
  return b;
}
const textOf = (j) => (j.content || []).filter((c) => c && c.type === "text").map((c) => c.text || "").join("");
const parseJson = (t) => {
  try {
    return JSON.parse(String(t).trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch (e) {
    return null;
  }
};

/* trả {obj, usage} hoặc ném lỗi (không kèm nội dung hội thoại / khoá) */
async function callClaude({ key, kind, system, messages, schema, model, structured = true, timeoutMs, maxTokens, fetchImpl = fetch }) {
  const m = model || MODELS[kind];
  for (let attempt = 0; attempt < 2; attempt++) {
    const use = structured && attempt === 0;
    const r = await fetchImpl(API, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(body(kind, system, messages, schema, use, m, maxTokens)),
      signal: AbortSignal.timeout(timeoutMs || (kind === "turn" || kind === "trans" ? 8000 : 20000)),
    });
    if (r.status === 400 && use) continue;   // có thể do định dạng schema chưa được hỗ trợ: thử lại không schema (validator vẫn chặn)
    if (!r.ok) throw Object.assign(new Error("anthropic " + r.status), { status: r.status });
    const j = await r.json();
    if (j.stop_reason === "refusal") throw Object.assign(new Error("refusal"), { status: 200 });
    const obj = parseJson(textOf(j));
    if (!obj) throw new Error("bad_json");
    return { obj, usage: j.usage || {} };
  }
  throw new Error("anthropic 400");
}

/* Stream thật: trả {deltas: AsyncIterable<mảnh JSON>, result(), abort()} sau khi kết nối thành công (lỗi kết nối/HTTP ném ngay ở đây,
   trước khi gửi byte nào cho trình duyệt). connectMs: chờ phản hồi đầu; idleMs: im lặng tối đa giữa hai mảnh. */
async function streamClaude({ key, kind, system, messages, schema, model, structured = true, connectMs = 8000, idleMs = 8000, fetchImpl = fetch }) {
  const m = model || MODELS[kind], ctl = new AbortController();
  let r;
  for (let attempt = 0; attempt < 2; attempt++) {
    const use = structured && attempt === 0, tm = setTimeout(() => ctl.abort(), connectMs);
    try {
      r = await fetchImpl(API, {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ ...body(kind, system, messages, schema, use, m), stream: true }),
        signal: ctl.signal,
      });
    } finally {
      clearTimeout(tm);
    }
    if (r.status === 400 && use) continue;
    break;
  }
  if (!r.ok || !r.body) throw Object.assign(new Error("anthropic " + r.status), { status: r.status });
  const st = { usage: {}, text: "", stop: null };
  const onEvent = (d) => {
    if (d.type === "message_start") Object.assign(st.usage, (d.message && d.message.usage) || {});
    else if (d.type === "content_block_delta" && d.delta && d.delta.type === "text_delta") return d.delta.text || "";
    else if (d.type === "message_delta") {
      Object.assign(st.usage, d.usage || {});
      if (d.delta && d.delta.stop_reason) st.stop = d.delta.stop_reason;
    } else if (d.type === "error") throw new Error("anthropic stream error");
    return "";
  };
  async function* deltas() {
    const rd = r.body.getReader(), dec = new TextDecoder();
    let buf = "", idle;
    try {
      for (;;) {
        clearTimeout(idle);
        idle = setTimeout(() => ctl.abort(), idleMs);
        const { value, done } = await rd.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let k;
        while ((k = buf.indexOf("\n\n")) >= 0) {
          const block = buf.slice(0, k);
          buf = buf.slice(k + 2);
          const line = block.split("\n").find((x) => x.startsWith("data:"));
          if (!line) continue;
          let d;
          try { d = JSON.parse(line.slice(5)); } catch (e) { continue; }
          const t = onEvent(d);
          if (t) { st.text += t; yield t; }
        }
      }
    } finally {
      clearTimeout(idle);
      try { rd.cancel(); } catch (e) {}
    }
  }
  return {
    deltas: deltas(),
    abort: () => ctl.abort(),
    result() {
      if (st.stop === "refusal") throw Object.assign(new Error("refusal"), { status: 200 });
      const obj = parseJson(st.text);
      if (!obj) throw new Error("bad_json");
      return { obj, usage: st.usage };
    },
  };
}

module.exports = { callClaude, streamClaude, MODELS };
