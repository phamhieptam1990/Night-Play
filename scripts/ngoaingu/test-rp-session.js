"use strict";
/* Bộ thử token phiên AI nhập vai (server/roleplay-session.js + nối vào /turn, /report): node scripts/ngoaingu/test-rp-session.js
   Chứng minh: gọi API không token / token giả / hết hạn đều bị từ chối; xin token phải đúng trang + giải thử thách; thử thách dùng một lần; giới hạn theo token và theo IP. */
const crypto = require("crypto");
const install = require("../../server/roleplay");

let pass = 0, fail = 0;
const t = (name, cond, extra) => { if (cond) pass++; else { fail++; console.log("  ✗ " + name + (extra ? "  -> " + extra : "")); } };

const hmac = (s) => crypto.createHmac("sha256", "test-secret").update(s).digest("base64url");
const ours = { host: "nightplay.vn", "sec-fetch-site": "same-origin" };
const lead0 = (buf, bits) => { let n = 0; for (const b of buf) { if (b === 0) { n += 8; continue; } n += Math.clz32(b) - 24; break; } return n >= bits; };
const solve = (ch, bits) => { for (let n = 0; ; n++) if (lead0(crypto.createHash("sha256").update(ch + ":" + n).digest(), bits)) return n; };

function mk(env = {}, extra = {}) {
  const routes = [], counters = new Map();
  const limited = async (k, max) => { const n = (counters.get(k) || 0) + 1; counters.set(k, n); return n > max; };
  const out = (status, body) => ({ status, body });
  const llm = async () => ({ obj: { reply: "Nice!", tip_better: "", tip_why_vi: "", done: false, switch: "", mood: "happy" }, usage: {} });
  install({ route: (m, re, fn) => routes.push({ m, re, fn }), out, limited, env: (k, d) => ({ ANTHROPIC_API_KEY: "x", ...env }[k] ?? d), ipHash: (x) => "h" + x, hmac }, { llm, log: () => {}, ...extra });
  return (m, path, o = {}) => routes.find((r) => r.m === m && r.re.test(path)).fn({ body: o.body || {}, ip: o.ip || "1.1.1.1", headers: o.headers || {}, query: new URLSearchParams() });
}
const turnBody = { scenarioId: "restaurant", lang: "en", level: "B1", userText: "I would like a coffee" };

(async () => {
  const call = mk();
  /* 1. không token → từ chối (curl) */
  let r = await call("POST", "/api/roleplay/turn", { body: turnBody });
  t("/turn không token → 401 session, kèm fallback", r.status === 401 && r.body.error === "session" && r.body.fallback === true, JSON.stringify(r));
  r = await call("POST", "/api/roleplay/report", { body: { ...turnBody, history: [{ r: "b", t: "hi" }] } });
  t("/report không token → 401", r.status === 401);
  r = await call("POST", "/api/roleplay/turn", { body: turnBody, headers: { "x-rp-session": "v1.9999999999999.abc.fakefakefake" } });
  t("token giả chữ ký → 401", r.status === 401);

  /* 2. xin token: đúng trang + giải thử thách */
  r = await call("GET", "/api/roleplay/session", { headers: { host: "nightplay.vn" } });
  t("xin thử thách từ curl trần (không Sec-Fetch-Site/Origin) → 403", r.status === 403 && r.body.error === "origin");
  r = await call("GET", "/api/roleplay/session", { headers: { host: "nightplay.vn", "sec-fetch-site": "cross-site" } });
  t("từ trang khác (cross-site) → 403", r.status === 403);
  r = await call("GET", "/api/roleplay/session", { headers: { host: "nightplay.vn", origin: "https://evil.example" } });
  t("Origin lạ → 403", r.status === 403);
  r = await call("GET", "/api/roleplay/session", { headers: { host: "nightplay.vn", origin: "https://nightplay.vn" } });
  t("Origin trùng Host → 200 có thử thách", r.status === 200 && /^c1\./.test(r.body.challenge) && r.body.bits === 14);
  const ch = r.body;
  r = await call("POST", "/api/roleplay/session", { headers: ours, body: { challenge: ch.challenge, nonce: 0 } });
  t("nghiệm sai → 400 (không cấp token)", r.status === 400 && r.body.error === "challenge" && !r.body.sid, JSON.stringify(r.body));
  r = await call("POST", "/api/roleplay/session", { headers: { host: "nightplay.vn" }, body: { challenge: ch.challenge, nonce: solve(ch.challenge, ch.bits) } });
  t("nghiệm đúng nhưng từ curl trần → 403", r.status === 403);
  const nonce = solve(ch.challenge, ch.bits);
  r = await call("POST", "/api/roleplay/session", { headers: ours, body: { challenge: ch.challenge.replace(/.$/, "x"), nonce } });
  t("thử thách bị sửa chữ ký → 400", r.status === 400);
  r = await call("POST", "/api/roleplay/session", { headers: ours, body: { challenge: ch.challenge, nonce } });
  t("nghiệm đúng + đúng trang → 200 có sid + ttl", r.status === 200 && /^v1\./.test(r.body.sid) && r.body.ttl > 0, JSON.stringify(r.body));
  const sid = r.body.sid;
  r = await call("POST", "/api/roleplay/session", { headers: ours, body: { challenge: ch.challenge, nonce } });
  t("thử thách chỉ đổi được MỘT lần (dùng lại → 400)", r.status === 400 && r.body.error === "challenge_used", JSON.stringify(r.body));

  /* 3. có token → chạy */
  r = await call("POST", "/api/roleplay/turn", { body: turnBody, headers: { "x-rp-session": sid } });
  t("/turn có token hợp lệ → 200", r.status === 200 && r.body.reply === "Nice!", JSON.stringify(r));
  r = await call("POST", "/api/roleplay/turn", { body: turnBody, headers: { "x-rp-session": sid.replace(/.$/, "x") } });
  t("token bị sửa 1 ký tự → 401", r.status === 401);
  const parts = sid.split(".");
  r = await call("POST", "/api/roleplay/turn", { body: turnBody, headers: { "x-rp-session": [parts[0], "1", parts[2], parts[3]].join(".") } });
  t("sửa hạn dùng (giữ nguyên chữ ký) → 401", r.status === 401);
  const body = "v1." + (Date.now() - 1000) + ".zzz";
  r = await call("POST", "/api/roleplay/turn", { body: turnBody, headers: { "x-rp-session": body + "." + hmac("rps|" + body).slice(0, 22) } });
  t("token ký đúng nhưng ĐÃ HẾT HẠN → 401", r.status === 401);

  /* 4. mỗi token chỉ dùng được số lần nhất định */
  const c2 = mk({ ROLEPLAY_SESSION_CALLS: "3", ROLEPLAY_FREE_MINUTES: "100", ROLEPLAY_TURNS_PER_HOUR: "500" });
  const mint = async (ip) => { const g = await c2("GET", "/api/roleplay/session", { headers: ours, ip }); return c2("POST", "/api/roleplay/session", { headers: ours, ip, body: { challenge: g.body.challenge, nonce: solve(g.body.challenge, g.body.bits) } }); };
  const s2 = (await mint("2.2.2.2")).body.sid;
  const codes = [];
  for (let i = 0; i < 5; i++) codes.push((await c2("POST", "/api/roleplay/turn", { body: turnBody, headers: { "x-rp-session": s2 } })).status);
  t("mỗi token tối đa 3 lượt (cấu hình): 200,200,200 rồi 429", JSON.stringify(codes) === "[200,200,200,429,429]", JSON.stringify(codes));

  /* 5. mỗi IP chỉ xin được số token nhất định mỗi giờ */
  const c3 = mk({ ROLEPLAY_SESSIONS_PER_HOUR: "2" });
  const m3 = [];
  for (let i = 0; i < 4; i++) {
    const g = await c3("GET", "/api/roleplay/session", { headers: ours, ip: "3.3.3.3" });
    m3.push((await c3("POST", "/api/roleplay/session", { headers: ours, ip: "3.3.3.3", body: { challenge: g.body.challenge, nonce: solve(g.body.challenge, g.body.bits) } })).status);
  }
  t("mỗi IP 2 token/giờ (cấu hình): 200,200 rồi 429", JSON.stringify(m3) === "[200,200,429,429]", JSON.stringify(m3));
  const other = await (async () => { const g = await c3("GET", "/api/roleplay/session", { headers: ours, ip: "4.4.4.4" }); return c3("POST", "/api/roleplay/session", { headers: ours, ip: "4.4.4.4", body: { challenge: g.body.challenge, nonce: solve(g.body.challenge, g.body.bits) } }); })();
  t("IP khác không bị ảnh hưởng", other.status === 200);

  /* 6. công tắc tắt: ROLEPLAY_SESSION=off thì không đòi token (khẩn cấp / dev) */
  const c4 = mk({ ROLEPLAY_SESSION: "off" });
  r = await c4("POST", "/api/roleplay/turn", { body: turnBody });
  t("ROLEPLAY_SESSION=off: không cần token", r.status === 200);
  r = await c4("GET", "/api/roleplay/session", { headers: {} });
  t("…và route xin token báo off", r.status === 200 && r.body.off === true);

  /* 7. Cloudflare Turnstile (chặn bot thật): chỉ bật khi có đủ 2 khoá; mã sai/thiếu/đã dùng → 403 */
  const used = new Set();
  const tsVerify = async (secret, resp) => secret === "sec" && resp === "good" && !used.has(resp + used.size) && (used.add("x"), true);
  const c5 = mk({ TURNSTILE_SECRET: "sec", TURNSTILE_SITEKEY: "site123", ROLEPLAY_SESSIONS_PER_HOUR: "50" }, { tsVerify });
  const g5 = await c5("GET", "/api/roleplay/session", { headers: ours });
  t("bật Turnstile: server báo khoá công khai cho trình duyệt", g5.status === 200 && g5.body.ts === "site123");
  const post5 = async (cf) => { const g = await c5("GET", "/api/roleplay/session", { headers: ours }); return c5("POST", "/api/roleplay/session", { headers: ours, body: { challenge: g.body.challenge, nonce: solve(g.body.challenge, g.body.bits), cf } }); };
  r = await post5(undefined);
  t("thiếu mã Turnstile (dù giải đúng thử thách) → 403 bot", r.status === 403 && r.body.error === "bot", JSON.stringify(r.body));
  r = await post5("bad");
  t("mã Turnstile sai → 403 bot", r.status === 403 && r.body.error === "bot");
  r = await post5("good");
  t("mã Turnstile đúng + thử thách đúng → cấp token", r.status === 200 && /^v1\./.test(r.body.sid));
  const c6 = mk({ TURNSTILE_SECRET: "sec" }, { tsVerify });
  r = await c6("GET", "/api/roleplay/session", { headers: ours });
  t("chỉ có khoá bí mật, thiếu khoá công khai → không bật (không khoá chết người dùng)", r.status === 200 && r.body.ts === undefined);
  r = await mk()("GET", "/api/roleplay/session", { headers: ours });
  t("chưa đặt khoá: không có trường ts", r.body.ts === undefined);
  const realFetch = global.fetch;
  global.fetch = async () => { throw new Error("net"); };   // Cloudflare không với tới được
  const c7 = mk({ TURNSTILE_SECRET: "sec", TURNSTILE_SITEKEY: "k", ROLEPLAY_SESSIONS_PER_HOUR: "50" });   // dùng bộ xác minh mặc định (fetch thật, ở đây bị giả lỗi)
  const g7 = await c7("GET", "/api/roleplay/session", { headers: ours });
  r = await c7("POST", "/api/roleplay/session", { headers: ours, body: { challenge: g7.body.challenge, nonce: solve(g7.body.challenge, g7.body.bits), cf: "any" } });
  global.fetch = realFetch;
  t("Cloudflare lỗi mạng khi xác minh → từ chối (403 bot), KHÔNG cấp token", r.status === 403 && r.body.error === "bot" && !r.body.sid, JSON.stringify(r));

  console.log(fail ? "✗ " + fail + " lỗi, " + pass + " đạt" : "✓ tất cả đạt (" + pass + " kiểm)");
  process.exit(fail ? 1 : 0);
})();
