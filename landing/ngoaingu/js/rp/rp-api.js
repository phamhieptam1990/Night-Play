/* Hợp đồng: POST /api/roleplay/turn {scenarioId,lang,level,history[{r:'a'|'b',t}],userText?,turn} → {reply,tip?{better,why_vi},done,filtered?,note_vi?};
   POST /api/roleplay/report {scenarioId,lang,level,history,pronunciation?} → {scores,mistakes,newWords,betterVersion,summary_vi}.
   Mã không phải 2xx (kèm {fallback:true}: 503 no_key/off/budget, 429 rate_limited/session_limit) hoặc 404/timeout → ném lỗi, giao diện chuyển sang kịch bản. */
import { authHeaders } from "./rp-pass.js";
import { isTeen } from "./rp-age.js";   // 13+ → server bỏ lọc nội dung
import { sessionHeader, ensure as ensureSession } from "./rp-session.js";   // token phiên: gọi API không có token hợp lệ thì server từ chối
import { forSend, set as saveMemory } from "./rp-memory.js";   // bộ nhớ học tập: gửi bản gọn kèm mỗi lượt, lưu bản mới server trả cuối phiên
/* Gọi AI nhập vai (server/roleplay.js). Lỗi / hết hạn mức → ném lỗi để giao diện chuyển chế độ kịch bản. */
const needLogin = (r) => r.clone().json().then((j) => !!j && j.error === "login", () => false);
/* gửi kèm token phiên; server báo 401 (token hỏng/hết hạn) thì xin token mới rồi thử lại đúng một lần */
async function send(url, init) {
  const go = () => fetch(url, { ...init, headers: { ...init.headers, ...sessionHeader() } });
  let r = await go();
  if (r.status === 401 && !(await needLogin(r)) && (await ensureSession(true))) r = await go();   // 401 {error:"login"} = cần đăng nhập, xin token phiên mới cũng vô ích
  return r;
}
/* lỗi HTTP kèm mã lý do của server ({error:"time_limit"|"rate_limited"|"session"|…}) để giao diện nói rõ vì sao AI không chạy */
async function httpError(r) {
  let code = "";
  try {
    code = (await r.json()).error || "";
  } catch (e) {}
  return Object.assign(new Error("http " + r.status), { status: r.status, code });
}
export async function post(path, body) {
  const ctl = new AbortController(),
    to = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await send("/api/roleplay/" + path, { method: "POST", headers: { "content-type": "application/json", ...authHeaders() }, body: JSON.stringify({ ...body, adult: isTeen(), memory: forSend() }), signal: ctl.signal });
    if (!r.ok) throw await httpError(r);
    const j = await r.json();
    if (path === "report" && j && j.memory) saveMemory(j.memory);   // server gộp phiên vừa xong vào hồ sơ và trả bản mới
    return j;
  } finally {
    clearTimeout(to);
  }
}
/* Gọi nhẹ (bản dịch phụ đề): không kèm bộ nhớ học tập; lỗi/timeout → ném lỗi, nơi gọi bỏ qua. */
export async function postLite(path, body) {
  const ctl = new AbortController(),
    to = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await send("/api/roleplay/" + path, { method: "POST", headers: { "content-type": "application/json", ...authHeaders() }, body: JSON.stringify({ ...body, adult: isTeen() }), signal: ctl.signal });
    if (!r.ok) throw await httpError(r);
    return await r.json();
  } finally {
    clearTimeout(to);
  }
}
/* Lượt thoại dạng stream (SSE): onDelta(chữ mới) gọi ngay khi chữ tới; trả về dữ liệu của sự kiện "done" ({reply,tip?,done,replace?...}).
   Server không hỗ trợ stream (trả JSON thường / host gom đệm) vẫn chạy: đọc cả thân rồi xử lý như nhau. Lỗi/404/timeout/sự kiện error → ném lỗi. */
export async function postStream(path, body, onDelta, onMood) {   // onMood(m): sự kiện "mood" tới TRƯỚC câu chữ (chỉnh giọng/biểu cảm sớm)
  const ctl = new AbortController();
  let to = setTimeout(() => ctl.abort(), 15000);   // chờ byte đầu; sau đó là hạn im lặng giữa hai mảnh
  const bump = () => {
    clearTimeout(to);
    to = setTimeout(() => ctl.abort(), 9000);
  };
  try {
    const r = await send("/api/roleplay/" + path, { method: "POST", headers: { "content-type": "application/json", accept: "text/event-stream", ...authHeaders() }, body: JSON.stringify({ ...body, stream: true, adult: isTeen(), memory: forSend() }), signal: ctl.signal });
    if (!r.ok) throw await httpError(r);
    if (!/event-stream/.test(r.headers.get("content-type") || "")) return await r.json();
    let fin = null,
      buf = "";
    const handle = (blk) => {
      const name = (/^event:\s*(\S+)/m.exec(blk) || [])[1],
        dl = /^data:\s*(.*)$/m.exec(blk);
      if (!name || !dl) return;
      let d;
      try {
        d = JSON.parse(dl[1]);
      } catch (e) {
        return;
      }
      if (name === "delta" && d.t) onDelta(String(d.t));
      else if (name === "mood" && onMood && d.mood) onMood(String(d.mood));
      else if (name === "done") fin = d;
      else if (name === "error") throw new Error("stream " + (d.error || "error"));
    };
    const eat = (final) => {
      let k;
      while ((k = buf.indexOf("\n\n")) >= 0) {
        handle(buf.slice(0, k));
        buf = buf.slice(k + 2);
      }
      if (final && buf.trim()) handle(buf);
    };
    if (r.body && r.body.getReader) {
      const rd = r.body.getReader(),
        dec = new TextDecoder();
      for (;;) {
        const { value, done } = await rd.read();
        if (done) break;
        bump();
        buf += dec.decode(value, { stream: true }).replace(/\r\n/g, "\n");
        eat(false);
      }
      eat(true);
    } else {
      buf = (await r.text()).replace(/\r\n/g, "\n");
      eat(true);
    }
    if (!fin || !fin.reply) throw new Error("stream incomplete");
    return fin;
  } finally {
    clearTimeout(to);
  }
}
/* Âm thanh giọng đọc STREAM (rp-tts-play.js): POST /api/roleplay/tts {stream:true} → mẩu PCM tới là onChunk(Uint8Array) ngay. signal để huỷ. Lỗi HTTP → ném lỗi (giao diện lùi giọng máy). */
export async function streamBinary(path, body, { signal, onChunk }) {
  const r = await send("/api/roleplay/" + path, { method: "POST", headers: { "content-type": "application/json", ...authHeaders() }, body: JSON.stringify({ ...body, stream: true }), signal });
  if (!r.ok) throw await httpError(r);
  if (!r.body || !r.body.getReader) return onChunk(new Uint8Array(await r.arrayBuffer()));
  const rd = r.body.getReader();
  for (;;) {
    const { value, done } = await rd.read();
    if (done) return;
    if (value && value.length) onChunk(value);
  }
}
export async function getJson(path) {
  const r = await fetch("/api/roleplay/" + path);
  if (!r.ok) throw await httpError(r);
  return r.json();
}
