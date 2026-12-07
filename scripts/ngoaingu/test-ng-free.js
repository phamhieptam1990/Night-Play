"use strict";
/* Tài khoản miễn phí Ngoại Ngữ (server/ng-free.js) + cổng "3 lượt thử rồi đăng nhập" ở server/roleplay.js. Chạy: node scripts/ngoaingu/test-ng-free.js */
const assert = require("assert");
const installFree = require("../../server/ng-free");
const installRp = require("../../server/roleplay");
let ok = 0, bad = 0;
const t = (n, c, x) => (c ? (ok++, console.log("  ✓ " + n)) : (bad++, console.log("  ✗ " + n + (x ? " → " + x : ""))));
const out = (status, body) => ({ status, body });
const hmac = (s) => "h" + Buffer.from(s).toString("base64url").slice(0, 40);
const signToken = (u, x, p, k, a) => Buffer.from(JSON.stringify({ u, x, p, a })).toString("base64url") + ".sig";
const readToken = (tok, app) => { try { const o = JSON.parse(Buffer.from(String(tok).split(".")[0], "base64url").toString()); return o.u && (o.a || "") === (app || "") ? o : null; } catch (e) { return null; } };
const bearerOf = (h) => { const m = /^Bearer (.+)$/.exec(h.authorization || ""); return m ? m[1] : ""; };

(async () => {
  const otps = new Map(), counts = new Map(), mails = [];
  const db = {
    async query(sql, p) {
      if (sql.startsWith("insert into otps")) { otps.set(p[0], { hash: p[1], tries: 0, exp: Date.now() + 600000 }); return { rows: [] }; }
      if (sql.startsWith("update otps set tries")) { const r = otps.get(p[0]); if (!r || r.exp < Date.now() || r.tries >= p[1]) return { rows: [] }; r.tries++; return { rows: [{ hash: r.hash }] }; }
      if (sql.startsWith("delete from otps")) { const r = otps.get(p[0]); if (r && r.hash === p[1]) { otps.delete(p[0]); return { rowCount: 1 }; } return { rowCount: 0 }; }
      return { rows: [], rowCount: 1 };
    },
    tx: async (fn) => fn(db),
  };
  const limited = async (key, max) => { const n = (counts.get(key) || 0) + 1; counts.set(key, n); return n > max; };
  const env = (flag) => (k, d) => (k === "NG_FREE" ? flag : k === "ANTHROPIC_API_KEY" ? "x" : d);
  const mk = (flag) => {
    const routes = [];
    const api = installFree({ route: (m, re, fn) => routes.push({ re, fn }), out, limited, db, hmac, env: env(flag), ipHash: (x) => x, normEmail: (e) => String(e || "").trim().toLowerCase(), validEmail: (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e),
      sendMail: async (to, s, text) => (mails.push({ to, text }), true), userIdForEmail: async () => 7, signToken, readToken, bearerOf, safeEq: (a, b) => a === b, noTable: () => false });
    const call = (path, body, ip = "9.9.9.9") => routes.find((r) => r.re.test(path)).fn({ body, ip, headers: {} });
    return { api, call };
  };
  const on = mk("on"), off = mk("off");
  t("tắt (NG_FREE=off): start và verify trả 404 free_off, không ai bị đòi đăng nhập", (await off.call("/api/ngai/free/start", { email: "a@b.vn" })).status === 404 && (await off.call("/api/ngai/free/verify", { email: "a@b.vn", otp: "123456" })).status === 404 && off.api.freeAccount({ authorization: "Bearer x" }) === "");
  t("email sai định dạng / tên miền dùng một lần → 400", (await on.call("/api/ngai/free/start", { email: "khong-phai-email" })).status === 400 && (await on.call("/api/ngai/free/start", { email: "x@mailinator.com" })).status === 400);
  let r = await on.call("/api/ngai/free/start", { email: "Be@Gmail.com " });
  const code = (/\b(\d{6})\b/.exec((mails[0] || {}).text || "") || [])[1];
  t("start: trả ok, gửi thư tới email đã chuẩn hoá, thư có mã 6 số", r.status === 200 && r.body.ok === true && mails[0].to === "be@gmail.com" && !!code, JSON.stringify(mails[0]));
  t("start: email lạ vẫn trả y hệt ({ok:true}) → không lộ email nào đã đăng ký", JSON.stringify((await on.call("/api/ngai/free/start", { email: "nguoila@gmail.com" })).body) === JSON.stringify(r.body));
  const third = await on.call("/api/ngai/free/start", { email: "be@gmail.com" });   // đây là mã thứ 2 của be@ (mã 1 ở trên); thêm một lần nữa là thứ 3
  const third2 = await on.call("/api/ngai/free/start", { email: "be@gmail.com" });
  t("start: 3 mã / 10 phút / email được phép", third.status === 200 && third2.status === 200);
  t("start: mã thứ 4 trong 10 phút → 429", (await on.call("/api/ngai/free/start", { email: "be@gmail.com" })).status === 429);
  const real = [...otps.entries()].find(([k]) => k === "free:be@gmail.com");
  t("OTP lưu bằng khoá 'free:' (không đè mã khôi phục Night Pass)", !!real && !otps.has("be@gmail.com"));
  t("verify: mã sai → 400", (await on.call("/api/ngai/free/verify", { email: "be@gmail.com", otp: "000000" })).status === 400);
  // lấy mã đúng mới nhất: tính lại từ hash là không thể → đặt lại một mã biết trước
  await on.call("/api/ngai/free/start", { email: "me@gmail.com" });
  const c2 = (/\b(\d{6})\b/.exec(mails[mails.length - 1].text) || [])[1];
  r = await on.call("/api/ngai/free/verify", { email: "me@gmail.com", otp: c2 });
  t("verify: mã đúng → token ngfree + số phút", r.status === 200 && !!r.body.token && r.body.minutes === 10 && r.body.exp > Date.now() + 80 * 86400000, JSON.stringify(r.body).slice(0, 80));
  t("mã chỉ dùng được MỘT lần", (await on.call("/api/ngai/free/verify", { email: "me@gmail.com", otp: c2 })).status === 400);
  t("freeAccount: token còn hạn → mã người dùng; token sai sản phẩm / hết hạn / không token → rỗng", on.api.freeAccount({ authorization: "Bearer " + r.body.token }) === "7"
    && on.api.freeAccount({ authorization: "Bearer " + signToken(7, Date.now() + 1e6, "x", undefined, "ngai") }) === ""
    && on.api.freeAccount({ authorization: "Bearer " + signToken(7, Date.now() - 1, "free", undefined, "ngfree") }) === "" && on.api.freeAccount({}) === "");
  await on.call("/api/ngai/free/start", { email: "lock@gmail.com" });
  for (let i = 0; i < 5; i++) await on.call("/api/ngai/free/verify", { email: "lock@gmail.com", otp: "111111" });
  const c3 = (/\b(\d{6})\b/.exec(mails[mails.length - 1].text) || [])[1];
  t("thử sai 5 lần thì khoá: ngay cả mã đúng cũng bị từ chối", (await on.call("/api/ngai/free/verify", { email: "lock@gmail.com", otp: c3 })).status === 400);

  /* cổng 3 lượt thử ở roleplay.js */
  const rts = [];
  installRp({ route: (m, re, fn) => rts.push({ re, fn }), out, limited, env: env("on"), ipHash: (x) => x },
    { llm: async () => ({ obj: { mood: "neutral", reply: "Hi there!", tip_better: "", tip_why_vi: "", done: false, switch: "", heard_fix: "" }, usage: {} }),
      accountOf: async (h) => on.api.freeAccount(h), freeLogin: on.api.on, log: () => {} });
  const hist = (n) => Array.from({ length: n }, (_, i) => [{ r: "b", t: "Hello number " + i }, { r: "a", t: "Nice!" }]).flat();
  const turn = (n, headers = {}) => rts.find((x) => x.re.test("/api/roleplay/turn")).fn({ body: { scenarioId: "coffee", lang: "en", level: "A2", userText: "I want a latte", history: hist(n) }, ip: "5.5.5.5", headers });
  t("chưa đăng nhập: lượt 1–3 được phép", (await turn(0)).status === 200 && (await turn(1)).status === 200 && (await turn(2)).status === 200);
  const x4 = await turn(3);
  t("chưa đăng nhập: lượt 4 → 401 {error:'login'}", x4.status === 401 && x4.body.error === "login" && x4.body.fallback === true, x4.status + " " + JSON.stringify(x4.body));
  t("có tài khoản free: lượt 4 được phép", (await turn(3, { authorization: "Bearer " + r.body.token })).status === 200);
  console.log(bad ? "✗ " + bad + " lỗi, " + ok + " đạt" : "✓ " + ok + " ca đạt");
  process.exit(bad ? 1 : 0);
})();
