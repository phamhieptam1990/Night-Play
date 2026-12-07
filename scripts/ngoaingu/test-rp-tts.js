"use strict";
/* Bộ thử cổng giọng đọc /api/roleplay/tts với giọng GIẢ (không gọi mạng): node scripts/ngoaingu/test-rp-tts.js */
const install = require("../../server/roleplay");
const mkEnv = (o) => (k, d) => (o[k] !== undefined ? o[k] : d);
function harness(env = {}, tts, ttsStream) {
  const routes = [], counters = new Map(), calls = [];
  const limited = async (key, max) => { const n = (counters.get(key) || 0) + 1; counters.set(key, n); return n > max; };
  const out = (status, body, type) => ({ status, body, type });
  const fake = tts || (async (a) => (calls.push(a), new Uint8Array([0x52, 0x49, 1, 2, 3])));
  install({ route: (m, re, fn) => routes.push({ m, re, fn }), out, limited, env: mkEnv(env), ipHash: (x) => "h" + x }, { tts: fake, ttsStream, log: () => {} });
  return { call: (m, path, body) => routes.find((r) => r.m === m && r.re.test(path)).fn({ body, ip: "1.1.1.1", headers: {} }), calls };
}
let pass = 0, fail = 0;
const t = (n, c, x) => (c ? pass++ : (fail++, console.log("  ✗ " + n + (x ? " -> " + x : ""))));
(async () => {
  let h = harness();
  let r = await h.call("POST", "/api/roleplay/tts", { text: "Hello! Nice to meet you.", lang: "en" });
  t("đọc được câu thường", r.status === 200 && r.type === "audio/wav" && r.body instanceof Uint8Array, JSON.stringify(r).slice(0, 80));
  t("giọng mặc định tiếng Anh", h.calls[0].voice === "af_heart" && h.calls[0].lang === "en");
  r = await h.call("POST", "/api/roleplay/tts", { text: "Hello! Nice to meet you.", lang: "en" });
  t("câu lặp lấy từ bộ nhớ đệm", r.status === 200 && h.calls.length === 1, "calls=" + h.calls.length);
  r = await h.call("POST", "/api/roleplay/tts", { text: "{vi}Xin chào bạn{/vi}", lang: "vi", voice: "Thùy Dung" });
  t("bỏ thẻ {vi}, nhận tên giọng có dấu", r.status === 200 && h.calls[1].text === "Xin chào bạn" && h.calls[1].voice === "Thùy Dung", JSON.stringify(h.calls[1]));
  await h.call("POST", "/api/roleplay/tts", { text: "Hi again", lang: "en", voice: "../../etc/passwd" });
  t("tên giọng lạ bị thay bằng mặc định", h.calls[2].voice === "af_heart", h.calls[2] && h.calls[2].voice);
  r = await h.call("POST", "/api/roleplay/tts", { text: "x".repeat(301), lang: "en" });
  t("quá 300 ký tự bị từ chối", r.status === 400);
  r = await h.call("POST", "/api/roleplay/tts", { text: "   ", lang: "en" });
  t("rỗng bị từ chối", r.status === 400);
  r = await h.call("POST", "/api/roleplay/tts", { text: "Visit http://evil.example now", lang: "en" });
  t("câu có link bị lọc, không đọc", r.status === 422 && r.body.fallback === true, JSON.stringify(r.body).slice(0, 80));
  h = harness({ TTS_ENABLED: "off" });
  r = await h.call("POST", "/api/roleplay/tts", { text: "Hello there friend", lang: "en" });
  t("công tắc tắt → fallback 503", r.status === 503 && r.body.fallback);
  h = harness({ ROLEPLAY_TTS_PER_HOUR: "2" });
  const rs = [];
  for (let i = 0; i < 4; i++) rs.push((await h.call("POST", "/api/roleplay/tts", { text: "Sentence number " + i + " here", lang: "en" })).status);
  t("vượt hạn mức giờ → 429", rs.join() === "200,200,429,429", rs.join());
  h = harness({}, async () => { throw new Error("down"); });
  r = await h.call("POST", "/api/roleplay/tts", { text: "Hello there my friend", lang: "en" });
  t("dịch vụ giọng lỗi → fallback 502", r.status === 502 && r.body.fallback);
  /* stream: mẩu PCM đi qua ngay, ghép đủ thì vào cache dạng WAV */
  let aborted = 0;
  const mk = (parts, fail) => async () => ({ abort: () => aborted++, async *[Symbol.asyncIterator]() { for (const p of parts) yield new Uint8Array(p); if (fail) throw new Error("mid"); } });
  h = harness({}, undefined, mk([[1, 2], [3, 4, 5, 6]]));
  r = await h.call("POST", "/api/roleplay/tts", { text: "Streaming sentence one", lang: "en", stream: true });
  const got = []; for await (const c of r.stream) got.push(...c);
  t("stream: trả từng mẩu PCM, đúng kiểu", r.status === 200 && /^audio\/L16/.test(r.type) && got.join() === "1,2,3,4,5,6", r.type + " " + got.join());
  r = await h.call("POST", "/api/roleplay/tts", { text: "Streaming sentence one", lang: "en", stream: true });
  const got2 = []; for await (const c of r.stream) got2.push(...c);
  t("stream: lần 2 lấy từ cache (PCM không có đầu WAV)", got2.join() === "1,2,3,4,5,6", got2.join());
  r = await h.call("POST", "/api/roleplay/tts", { text: "Streaming sentence one", lang: "en" });
  t("cache dạng WAV 44 byte đầu + PCM", r.body.length === 44 + 6 && String.fromCharCode(...r.body.slice(0, 4)) === "RIFF", r.body.length);
  h = harness({}, undefined, mk([[1, 2]], true));
  r = await h.call("POST", "/api/roleplay/tts", { text: "Broken stream sentence", lang: "en", stream: true });
  let err = null; try { for await (const c of r.stream); } catch (e) { err = e; }
  t("stream đứt giữa chừng: ném lỗi và huỷ kết nối", !!err && aborted === 1, aborted);
  h = harness({}, undefined, async () => { throw new Error("down"); });
  r = await h.call("POST", "/api/roleplay/tts", { text: "Cannot open stream", lang: "en", stream: true });
  t("không mở được stream → fallback 502", r.status === 502 && r.body.fallback);
  r = await h.call("GET", "/api/roleplay/tts/status");
  t("trạng thái", r.status === 200 && r.body.tts === true);
  console.log(fail ? "✗ " + fail + " lỗi" : "✓ " + pass + " ca đạt");
  process.exit(fail ? 1 : 0);
})();
