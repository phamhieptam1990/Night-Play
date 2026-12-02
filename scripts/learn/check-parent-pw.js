#!/usr/bin/env node
/* Kiểm mật khẩu phụ huynh (learn/parent/pw-core.js): đặt/kiểm/đổi/quên/tắt, khoá chờ khi sai nhiều, không lưu mật khẩu thô, không lọt vào sao lưu, độ dài tệp. */
"use strict";
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..", "..");
const mem = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, _m: m }; };
if (!globalThis.crypto) globalThis.crypto = require("crypto").webcrypto;
globalThis.localStorage = mem(); globalThis.sessionStorage = mem();
const PW = require(path.join(root, "learn/parent/pw-core.js"));
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("  ✗ " + m); } };
(async () => {
  ok(PW.supported(), "supported()"); ok(!PW.has(), "chưa đặt");
  ok((await PW.set("ab", "ba.me@gmail.com")).why === "short", "mật khẩu quá ngắn bị từ chối");
  ok((await PW.set("abcd", "khong-phai-email")).why === "email", "email sai định dạng bị từ chối");
  ok((await PW.set("Mật-khẩu-1", "  Ba.Me@Gmail.com ")).ok, "đặt được"); ok(PW.has() && PW.hint() === "ba***@gmail.com", "có + email che");
  const raw = localStorage.getItem("learn:pwd"); ok(!/Mật|ba\.me/i.test(raw), "không lưu mật khẩu/email thô");
  ok((await PW.check("Mật-khẩu-1")).ok, "đúng"); ok(!(await PW.check("sai")).ok, "sai");
  ok((await PW.emailMatches("BA.me@gmail.com")).ok, "email khớp (không phân biệt hoa/thường)"); ok((await PW.emailMatches("la@gmail.com")).why === "nomatch", "email khác bị từ chối");
  ok((await PW.change("Mật-khẩu-1", "moi5678")).ok && (await PW.check("moi5678")).ok && !(await PW.check("Mật-khẩu-1")).ok, "đổi mật khẩu");
  ok((await PW.change("saisai", "xyz12345")).ok === false, "đổi cần mật khẩu cũ");
  ok((await PW.resetVerified("newpass1")).why === "unverified", "quên: chưa xác nhận mã thì không đặt lại được");
  PW.markVerified(); ok((await PW.resetVerified("ab")).why === "short", "quên: mật khẩu mới quá ngắn");
  ok((await PW.resetVerified("newpass1")).ok && (await PW.check("newpass1")).ok, "quên: xác nhận mã rồi thì đặt lại được");
  ok((await PW.resetVerified("another1")).why === "unverified", "xác nhận chỉ dùng được một lần");
  sessionStorage.removeItem("learn:pwt"); let last; for (let i = 0; i < 5; i++) last = await PW.check("x" + i); ok(last.why === "wait" && PW.wait() > 0, "khoá chờ sau 5 lần sai");
  ok((await PW.check("newpass1")).why === "wait", "trong lúc chờ, cả mật khẩu đúng cũng bị từ chối"); sessionStorage.removeItem("learn:pwt");
  ok(!(await PW.remove("sai")).ok && PW.has(), "tắt cần mật khẩu đúng"); ok((await PW.remove("newpass1")).ok && !PW.has(), "tắt được");
  /* máy chủ: server/parent-pw.js với db/limited/sendMail giả */
  const routes = {}, store = {}, cnt = {}, mails = [];
  const db = { query: async (sql, p) => {
    if (/insert into otps/.test(sql)) { store[p[0]] = { hash: p[1], tries: 0, exp: Date.now() + 600000 }; return { rows: [] }; }
    if (/update otps/.test(sql)) { const r = store[p[0]]; if (!r || r.exp < Date.now() || r.tries >= 5) return { rows: [] }; r.tries++; return { rows: [{ hash: r.hash }] }; }
    if (/delete from otps/.test(sql)) { const r = store[p[0]]; if (r && r.hash === p[1]) { delete store[p[0]]; return { rowCount: 1 }; } return { rowCount: 0 }; }
    return { rows: [] }; } };
  const cr = require("crypto"), hmac = x => cr.createHmac("sha256", "k").update(x).digest("base64url"), safeEq = (a, b) => a === b;
  const limited = async (k, max) => (cnt[k] = (cnt[k] || 0) + 1) > max, out = (status, body) => ({ status, body });
  const normEmail = e => String(e || "").trim().toLowerCase(), validEmail = e => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
  let mailOk = true; const sendMail = async (to, sub, text) => { mails.push({ to, sub, text }); return mailOk; };
  require(path.join(root, "server/parent-pw.js"))({ route: (m, re, fn) => { routes[re.source] = fn; }, out, db, limited, ipHash: ip => ip, sendMail, hmac, safeEq, normEmail, validEmail });
  const send = routes[Object.keys(routes).find(k => /send/.test(k))], ver = routes[Object.keys(routes).find(k => /verify/.test(k))];
  ok((await send({ body: { email: "xx" }, ip: "1" })).status === 400, "gửi mã: email sai -> 400");
  let r = await send({ body: { email: "Ba.Me@gmail.com", lang: "vi" }, ip: "1" }); ok(r.status === 200 && mails.length === 1, "gửi mã: 200 + có thư"); const code = (mails[0].text.match(/\b(\d{6})\b/) || [])[1]; ok(!!code && mails[0].to === "ba.me@gmail.com", "thư có mã 6 số, gửi đúng người");
  ok((await ver({ body: { email: "ba.me@gmail.com", otp: "000000" }, ip: "2" })).status === 400, "xác nhận: mã sai -> 400");
  ok((await ver({ body: { email: "ba.me@gmail.com", otp: code }, ip: "2" })).status === 200, "xác nhận: mã đúng -> 200"); ok((await ver({ body: { email: "ba.me@gmail.com", otp: code }, ip: "2" })).status === 400, "mã chỉ dùng một lần");
  r = await send({ body: { email: "c@x.vn" }, ip: "3" }); const c2 = (mails[1].text.match(/\b(\d{6})\b/) || [])[1]; for (let i = 0; i < 5; i++) await ver({ body: { email: "c@x.vn", otp: "111111" === c2 ? "222222" : "111111" }, ip: "4" });
  ok((await ver({ body: { email: "c@x.vn", otp: c2 }, ip: "4" })).status === 400, "quá 5 lần thử thì mã đúng cũng bị từ chối");
  await send({ body: { email: "d@x.vn" }, ip: "5" }); await send({ body: { email: "d@x.vn" }, ip: "5" }); await send({ body: { email: "d@x.vn" }, ip: "5" });
  ok((await send({ body: { email: "d@x.vn" }, ip: "5" })).status === 429, "gửi quá 3 lần/10 phút cho một email -> 429");
  mailOk = false; ok((await send({ body: { email: "e@x.vn" }, ip: "6" })).status === 503, "chưa cấu hình gửi thư -> 503");
  ok(!/Học|Hoc/.test(JSON.stringify(store)) && Object.keys(store).every(k => /^pp:/.test(k)), "bảng otps chỉ dùng khoá pp:<email> (không lẫn khôi phục Night Pass)");
  const bk = fs.readFileSync(path.join(root, "learn/backup.js"), "utf8"); ok(/learn:pwd/.test(bk), "backup.js loại learn:pwd");
  for (const f of ["learn/parent/pw-core.js", "learn/parent/js/pw.js", "learn/parent/js/pw-reset.js", "learn/parent/css/pw.css", "learn/content/parent-pw-copy.js", "server/parent-pw.js"]) { const p = path.join(root, f);
    if (!fs.existsSync(p)) { ok(false, "thiếu " + f); continue; } const L = fs.readFileSync(p, "utf8").split("\n"); ok(L.length <= 400, f + " > 400 dòng"); ok(L.every(l => l.length <= 230), f + " có dòng quá dài"); }
  console.log("\n" + (bad ? "✗ " + bad + " lỗi (" + n + " phép kiểm)" : "✓ mật khẩu phụ huynh đạt (" + n + " phép kiểm)")); process.exit(bad ? 1 : 0);
})();
