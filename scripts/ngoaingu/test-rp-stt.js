"use strict";
/* Bộ thử cổng nghe /api/roleplay/stt với Groq GIẢ (không gọi mạng): node scripts/ngoaingu/test-rp-stt.js */
const install = require("../../server/roleplay");
const mkEnv = (o) => (k, d) => (o[k] !== undefined ? o[k] : d);
function harness({ env = {}, mins = 30, uid = "u1", stt } = {}) {
  const routes = [], counters = new Map();
  const limited = async (key, max) => { const n = (counters.get(key) || 0) + 1; counters.set(key, n); return n > max; };
  const out = (status, body, type) => ({ status, body, type });
  const calls = [];
  const fake = stt || (async (a) => (calls.push(a), { text: " Xin chào, I would like a coffee. ", duration: 4, segments: [{ no_speech_prob: 0.01, avg_logprob: -0.2 }] }));
  install({ route: (m, re, fn) => routes.push({ m, re, fn }), out, limited, env: mkEnv(env), ipHash: (x) => "h" + x }, { stt: fake, minutesOf: async () => mins, userOf: async () => (mins ? uid : ""), log: () => {} });
  return { call: (body) => routes.find((r) => r.m === "POST" && r.re.test("/api/roleplay/stt")).fn({ body, ip: "1.1.1.1", headers: {} }), calls, counters };
}
const A = { audio: Buffer.from("fake").toString("base64"), mime: "audio/webm;codecs=opus", ms: 4000, lang: "auto" };
let pass = 0, fail = 0;
const t = (n, c, x) => (c ? pass++ : (fail++, console.log("  ✗ " + n + (x ? " -> " + x : ""))));
(async () => {
  let h = harness();
  let r = await h.call(A);
  t("có gói: chép được, chữ được làm sạch", r.status === 200 && r.body.text === "Xin chào, I would like a coffee.", JSON.stringify(r));
  t("tự nhận tiếng: không gửi language", h.calls[0].lang === "auto");
  r = await harness({ mins: 0 }).call(A);
  t("không có gói → 402 need_plan", r.status === 402 && r.body.error === "need_plan");
  r = await h.call({ ...A, ms: 16000 });
  t("quá 15 giây bị từ chối", r.status === 400 && r.body.error === "too_long");
  r = await h.call({ ...A, mime: "text/html" });
  t("định dạng lạ bị từ chối", r.status === 400);
  r = await h.call({ ...A, audio: "A".repeat(131000) });
  t("âm thanh quá lớn bị từ chối", r.status === 400);
  h = harness({ env: { STT_MINUTES_PER_DAY: "1" } });   // 60 s = 12 đơn vị 5 s; mỗi đoạn 4 s = 1 đơn vị, duration 4 → không bù
  const st = [];
  for (let i = 0; i < 14; i++) st.push((await h.call(A)).status);
  t("hết hạn mức ngày → 429 stt_quota", st.slice(0, 12).every((s) => s === 200) && st[12] === 429, st.join());
  h = harness({ stt: async () => ({ text: "Thank you.", duration: 2, segments: [] }) });
  t("câu bịa của Whisper bị bỏ", (await h.call({ ...A, ms: 2000 })).body.text === "");
  h = harness({ stt: async () => ({ text: "hmm", duration: 2, segments: [{ no_speech_prob: 0.9, avg_logprob: -0.3 }] }) });
  t("đoạn không có tiếng nói bị bỏ", (await h.call(A)).body.text === "");
  h = harness({ stt: async () => { throw new Error("boom"); } });
  r = await h.call(A);
  t("Groq lỗi → fallback 502", r.status === 502 && r.body.fallback);
  h = harness({ stt: async () => ({ text: "long one", duration: 14, segments: [] }), env: { STT_MINUTES_PER_DAY: "15" } });
  await h.call({ ...A, ms: 1000 });
  t("khai báo thiếu thời lượng → tính bù theo thời lượng thật", [...h.counters.entries()].find(([k]) => k.startsWith("rp:stt:"))[1] === 3, JSON.stringify([...h.counters]));
  r = await harness({ env: { STT_ENABLED: "off" } }).call(A);
  t("công tắc tắt → 503", r.status === 503);
  console.log(fail ? "✗ " + fail + " lỗi" : "✓ " + pass + " ca đạt");
  process.exit(fail ? 1 : 0);
})();
