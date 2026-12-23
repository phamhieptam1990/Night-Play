/**
 * Night Play – lõi API thanh toán (dùng chung cho server local và Netlify Function).
 *
 * Luồng:
 *  1) POST /api/orders        client chọn gói + email → server tạo đơn, giá lấy từ SERVER, trả QR VietQR
 *  2) Người dùng chuyển khoản (QR đã điền sẵn số tiền + mã đơn)
 *  3) POST /api/webhook/sepay cổng/ngân hàng báo có tiền → xác thực, khớp mã đơn + số tiền, cấp quyền (idempotent, trong 1 transaction)
 *  4) GET  /api/orders/:id    client poll → khi paid nhận token đã ký
 *  5) GET  /api/pass          game/landing gửi token → server trả active/exp (nguồn sự thật = bảng passes)
 *  6) POST /api/restore, /api/restore/verify   khôi phục gói bằng email + OTP
 *
 * handle({method, pathname, headers, bodyText, ip}) → { status, body }
 */
"use strict";
const crypto = require("crypto");
const db = require("./db");
const guard = require("./api-guard");

/* ===== CẤU HÌNH (biến môi trường) ===== */
const env = (k, d) => (process.env[k] !== undefined && process.env[k] !== "" ? process.env[k] : d);
const CFG = {
  tokenSecret: env("TOKEN_SECRET", ""),            // BẮT BUỘC: chuỗi ngẫu nhiên >= 32 ký tự
  webhookKey: env("SEPAY_API_KEY", ""),            // BẮT BUỘC: khoá đặt ở SePay (Authorization: Apikey <khoá>)
  bankBin: env("BANK_BIN", ""),
  bankAccount: env("BANK_ACCOUNT", ""),
  bankAccountName: env("BANK_ACCOUNT_NAME", ""),
  bankName: env("BANK_NAME", ""),
  orderTtlMin: +env("ORDER_TTL_MIN", 15),
  adminKey: env("ADMIN_KEY", ""),                  // khoá vào trang /admin/ (để trống = tắt trang admin)
  dev: env("DEV_RELOAD", "") === "1",
  devOtp: env("DEV_OTP_LOG", "") === "1"
};
if (CFG.dev) {   // giá trị tạm để chạy local, KHÔNG dùng cho production
  CFG.tokenSecret ||= crypto.randomBytes(32).toString("hex");
  CFG.webhookKey ||= crypto.randomBytes(16).toString("hex");
  CFG.bankBin ||= "970436"; CFG.bankAccount ||= "0000000000"; CFG.bankAccountName ||= "DEV";
  CFG.adminKey ||= "dev-admin-key";
}
if (CFG.adminKey && CFG.adminKey.length < 16 && !CFG.dev) throw new Error("ADMIN_KEY phải dài >= 16 ký tự");
const missing = ["tokenSecret", "webhookKey", "bankBin", "bankAccount"].filter(k => !CFG[k]);
if (!env("DATABASE_URL", "")) missing.push("DATABASE_URL");
if (missing.length) throw new Error("Thiếu cấu hình: " + missing.join(", "));
if (CFG.tokenSecret.length < 32) throw new Error("TOKEN_SECRET phải dài >= 32 ký tự");

/* Bảng giá nằm ở SERVER. Client chỉ gửi plan id. */
const PLANS = {
  day:   { amount: 9000,   days: 1 },
  week:  { amount: 18000,  days: 7 },
  month: { amount: 36000,  days: 30 },
  year:  { amount: 199000, days: 365 }
};

/* ===== TIỆN ÍCH ===== */
const b64u = b => Buffer.from(b).toString("base64url");
const hmac = s => crypto.createHmac("sha256", CFG.tokenSecret).update(s).digest("base64url");
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const normEmail = e => String(e || "").trim().toLowerCase();
const validEmail = e => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // bỏ ký tự dễ nhầm
const newCode = () => "NP" + Array.from(crypto.randomBytes(8), b => ALPHA[b % ALPHA.length]).join("");
const ms = d => (d ? new Date(d).getTime() : 0);

/* Token chỉ để định danh (user id); quyền thật nằm ở bảng passes. */
function signToken(userId, exp, plan, kid, app) {   // app = "learn" cho Học Vui Plus (token game không có trường a)
  const o = kid ? { u: userId, x: exp, p: plan, k: kid } : { u: userId, x: exp, p: plan }; if (app) o.a = app;
  const body = b64u(JSON.stringify(o));
  return body + "." + hmac(body);
}
function readToken(tok, app) {   // token game (không a) KHÔNG mở Plus và ngược lại: phải khớp sản phẩm
  if (typeof tok !== "string") return null;
  const [body, sig] = tok.split(".");
  if (!body || !sig || !safeEq(sig, hmac(body))) return null;
  try { const t = JSON.parse(Buffer.from(body, "base64url").toString()); return t && t.u && (t.a || "") === (app || "") ? t : null; } catch { return null; }
}
/* ===== THIẾT BỊ (chặn chia sẻ Night Pass) =====
   Token có trường k = kid của một khoá thiết bị. Mỗi request tới /api/pass, /api/pro/* phải kèm X-Device-Sig = "<ts>.<chữ ký ECDSA P-256/SHA-256 base64url>"
   trên chuỗi `${ts}|${METHOD}|${pathname}` (|giờ máy chủ - ts| <= 120 giây). Khoá riêng nằm trong IndexedDB của trình duyệt (không xuất được),
   nên chép nguyên token sang máy khác vẫn bị từ chối. Token CŨ (không có k) chỉ được chấp nhận đến LEGACY_TOKEN_UNTIL. */
const MAX_DEVICES = Math.max(1, Math.min(10, Math.floor(+env("MAX_DEVICES", 3)) || 3));
/* DEVICE_LOCK=off: TẠM TẮT giới hạn thiết bị (không thu hồi thiết bị, không đòi chữ ký, không giới hạn nhận đơn, token cũ dùng mãi). Mặc định bật. */
const LOCK_OFF = String(env("DEVICE_LOCK", "on")).toLowerCase() === "off";
const LEGACY_DEFAULT = "2026-11-17T00:00:00Z";
const LEGACY_UNTIL = (() => { const t = Date.parse(env("LEGACY_TOKEN_UNTIL", LEGACY_DEFAULT)); return Number.isFinite(t) ? t : Date.parse(LEGACY_DEFAULT); })();
const subtle = () => (globalThis.crypto && globalThis.crypto.subtle) || crypto.webcrypto.subtle;
const B64_43 = /^[A-Za-z0-9_-]{43}$/;
const okJwk = j => !!j && typeof j === "object" && j.kty === "EC" && j.crv === "P-256" && B64_43.test(j.x || "") && B64_43.test(j.y || "");
const jwkKid = j => crypto.createHash("sha256").update(JSON.stringify({ crv: j.crv, kty: j.kty, x: j.x, y: j.y })).digest("base64url");
const parsePub = s => { try { s = String(s || ""); if (!s || s.length > 400) return null; const j = JSON.parse(Buffer.from(s, "base64url").toString()); return okJwk(j) ? { kty: "EC", crv: "P-256", x: j.x, y: j.y } : null; } catch { return null; } };
const noTable = e => !!e && (e.code === "42P01" || e.code === "42703");   // chưa chạy migration 006 → lùi về chế độ cũ (không chặn), không làm hỏng web
async function registerDevice(userId, jwk) {
  const kid = jwkKid(jwk);
  await db.query("insert into pass_devices(user_id, kid, jwk) values ($1, $2, $3::jsonb) on conflict (user_id, kid) do update set last_seen = now()", [userId, kid, JSON.stringify(jwk)]);
  if (!LOCK_OFF) await db.query("delete from pass_devices where user_id = $1 and kid in (select kid from pass_devices where user_id = $1 order by last_seen desc, first_seen desc offset $2)", [userId, MAX_DEVICES]);
  return kid;
}
/* Trả "ok" hoặc lý do từ chối. ctx = { sig, method, path } hoặc null (không có chữ ký, vd huy hiệu bảng điểm: chỉ cần thiết bị còn đăng ký) */
async function deviceVerdict(t, ctx) {
  if (LOCK_OFF) return "ok";
  if (!t.k) return Date.now() < LEGACY_UNTIL ? "ok" : "legacy_expired";
  let d;
  try { ({ rows: [d] } = await db.query("select jwk, last_seen < now() - interval '10 minutes' as stale from pass_devices where user_id = $1 and kid = $2", [t.u, t.k])); }
  catch (e) { if (noTable(e)) return "revoked"; throw e; }
  if (!d) return "revoked";
  if (!ctx) return "ok";
  const m = /^(\d{9,11})\.([A-Za-z0-9_-]{86})$/.exec(String(ctx.sig || ""));
  if (!m) return "nosig";
  if (Math.abs(Date.now() / 1000 - +m[1]) > 120) return "skew";
  let ok = false;
  try {
    const key = await subtle().importKey("jwk", d.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    ok = await subtle().verify({ name: "ECDSA", hash: "SHA-256" }, key, Buffer.from(m[2], "base64url"), new TextEncoder().encode(m[1] + "|" + ctx.method + "|" + ctx.path));
  } catch { ok = false; }
  if (!ok) return "badsig";
  if (d.stale) await db.query("update pass_devices set last_seen = now() where user_id = $1 and kid = $2", [t.u, t.k]).catch(() => {});
  return "ok";
}
const bearerOf = headers => { const m = /^Bearer (.+)$/.exec(headers.authorization || ""); return m ? m[1] : ""; };
const ctxOf = h => ({ sig: h["x-device-sig"], method: h["x-np-method"], path: h["x-np-path"] });
/* Cấp token cho một thiết bị: có khoá công khai → token có k (đăng ký thiết bị, áp giới hạn); không có → token cũ (chỉ trong thời gian ân hạn). */
async function issueToken(userId, exp, plan, pubHeader, app) {
  const jwk = parsePub(pubHeader);
  if (!jwk) return LOCK_OFF || (!app && Date.now() < LEGACY_UNTIL) ? { token: signToken(userId, exp, plan, undefined, app) } : { token: null, needKey: true };   // token Plus không có "ân hạn cũ": luôn cần khoá thiết bị (trừ khi DEVICE_LOCK=off)
  try { return { token: signToken(userId, exp, plan, await registerDevice(userId, jwk), app) }; }
  catch (e) { if (noTable(e)) return { token: signToken(userId, exp, plan, undefined, app) }; throw e; }
}
async function passState(userId, q = db) {
  const { rows: [p] } = await q.query("select exp, plan from passes where user_id = $1", [userId]);
  return p ? { active: ms(p.exp) > Date.now(), exp: ms(p.exp), plan: p.plan } : { active: false, exp: 0, plan: null };
}

/* Rate limit theo cửa sổ cố định, lưu ở DB (chạy đúng khi nhiều instance serverless). */
async function limited(key, max, windowMs = 60000) {
  const bucket = Math.floor(Date.now() / windowMs);
  const { rows: [r] } = await db.query(
    `insert into rate_limits(key, bucket, count, expires_at) values ($1, $2, 1, to_timestamp($3))
     on conflict (key, bucket) do update set count = rate_limits.count + 1 returning count`,
    [key, bucket, (bucket + 1) * windowMs / 1000 + 60]);
  if (Math.random() < 0.02) sweep().catch(() => {});
  return r.count > max;
}
/* Số lượt ĐÃ dùng trong khung hiện tại của một khoá giới hạn (không tính thêm). Trả { used, resetMin } để giao diện hiện "còn N lượt". Lỗi/thiếu bảng: used 0. */
async function peek(key, windowMs = 60000) {
  const bucket = Math.floor(Date.now() / windowMs), resetMin = Math.max(1, Math.ceil(((bucket + 1) * windowMs - Date.now()) / 60000));
  try { const { rows: [r] } = await db.query("select count from rate_limits where key = $1 and bucket = $2", [key, bucket]); return { used: r ? r.count : 0, resetMin }; }
  catch (e) { return { used: 0, resetMin }; }
}
async function sweep() {
  await db.query("delete from rate_limits where expires_at < now()");
  await db.query("delete from otps where exp < now()");
  await db.query("delete from presence where last_seen < now() - interval '1 day'");
  await db.query("delete from relays where expires_at < now()");
}

/* Gửi email (OTP khôi phục gói). Dùng API HTTP nên chạy được cả trên Node/Netlify lẫn Cloudflare Workers.
   Chọn nhà cung cấp bằng biến môi trường (đặt loại Secret):
     - BREVO_API_KEY  + MAIL_FROM  (Brevo: gói miễn phí ~300 thư/ngày; MAIL_FROM phải là địa chỉ đã xác minh "Sender" trong Brevo, không cần tên miền riêng)
     - RESEND_API_KEY + MAIL_FROM  (Resend: cần xác minh tên miền gửi thư để gửi cho người khác)
     - GAS_MAIL_URL + GAS_MAIL_SECRET  (Google Apps Script gửi từ Gmail riêng, ~100 thư/ngày; xem scripts/gas-mail.gs; không cần MAIL_FROM)
   MAIL_FROM_NAME (tuỳ chọn, mặc định "Night Play"). MAIL_REPLY_TO (tuỳ chọn, vd support@nightplay.vn). Chưa cấu hình: chỉ ghi log tên nhà cung cấp còn thiếu (KHÔNG ghi nội dung/OTP) và trả false.
   Không bao giờ ném lỗi ra ngoài: /api/restore luôn trả 200 để không lộ email nào đã mua. */
async function sendMail(to, subject, text) {
  if (CFG.devOtp) console.log(`[mail] to=${to} | ${subject} | ${text}`);
  const from = env("MAIL_FROM", ""), name = env("MAIL_FROM_NAME", "Night Play"), brevo = env("BREVO_API_KEY", ""), resend = env("RESEND_API_KEY", "");
  const replyTo = env("MAIL_REPLY_TO", "");   // vd support@nightplay.vn: khách bấm Trả lời thì thư đến hộp hỗ trợ (noreply@ chỉ để gửi)
  const gasUrl = env("GAS_MAIL_URL", ""), gasSecret = env("GAS_MAIL_SECRET", "");
  if (gasUrl && gasSecret) {
    const ac2 = typeof AbortController !== "undefined" ? new AbortController() : null, tm2 = ac2 ? setTimeout(() => ac2.abort(), 15000) : 0;
    try {
      const r = await fetch(gasUrl, { method: "POST", redirect: "follow", signal: ac2 && ac2.signal, headers: { "content-type": "text/plain;charset=utf-8" }, body: JSON.stringify({ secret: gasSecret, to, subject, text, name }) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j || !j.ok) { console.error("sendMail gas HTTP " + r.status + " " + String(j && j.error || "").slice(0, 120)); return false; }
      return true;
    } catch (e) { console.error("sendMail gas lỗi mạng:", String(e && e.message || e).slice(0, 120)); return false; }
    finally { clearTimeout(tm2); }
  }
  if (!from || (!brevo && !resend)) { console.error("sendMail: chưa cấu hình (cần GAS_MAIL_URL+GAS_MAIL_SECRET, hoặc MAIL_FROM và BREVO_API_KEY/RESEND_API_KEY)"); return false; }
  const html = `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5">${String(text).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(/\n/g, "<br>")}</div>`;
  const ac = typeof AbortController !== "undefined" ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), 8000) : 0;
  try {
    const r = brevo
      ? await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", signal: ac && ac.signal, headers: { "api-key": brevo, "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({ sender: { name, email: from }, to: [{ email: to }], subject, textContent: text, htmlContent: html, ...(replyTo ? { replyTo: { email: replyTo } } : {}) }) })
      : await fetch("https://api.resend.com/emails", { method: "POST", signal: ac && ac.signal, headers: { authorization: "Bearer " + resend, "content-type": "application/json" },
          body: JSON.stringify({ from: `${name} <${from}>`, to: [to], subject, text, html, ...(replyTo ? { reply_to: [replyTo] } : {}) }) });
    if (!r.ok) { const b = await r.text().catch(() => ""); console.error("sendMail " + (brevo ? "brevo" : "resend") + " HTTP " + r.status + " " + String(b).slice(0, 200).replace(/[A-Za-z0-9_\-]{24,}/g, "<ẩn>")); return false; }
    return true;
  } catch (e) { console.error("sendMail lỗi mạng:", String(e && e.message || e).slice(0, 120)); return false; }
  finally { clearTimeout(tm); }
}

/* ===== NGƯỜI DÙNG / ĐỊNH DANH ===== */
/* Tìm user theo email: ưu tiên identity đã xác thực (vd Google), sau đó identity email; chưa có thì tạo mới (chưa xác thực). */
async function userIdForEmail(c, email, create) {
  let { rows: [r] } = await c.query(
    `select user_id from identities where email_verified and lower(email) = $1 order by id limit 1`, [email]);
  if (r) return r.user_id;
  ({ rows: [r] } = await c.query(`select user_id from identities where provider = 'email' and provider_uid = $1`, [email]));
  if (r) return r.user_id;
  if (!create) return null;
  const { rows: [u] } = await c.query("insert into users default values returning id");
  await c.query(
    `insert into identities(user_id, provider, provider_uid, email, email_verified) values ($1, 'email', $2, $2, false)
     on conflict (provider, provider_uid) do nothing`, [u.id, email]);
  /* nếu bị tranh chấp (2 request cùng lúc), lấy user thắng cuộc */
  ({ rows: [r] } = await c.query(`select user_id from identities where provider = 'email' and provider_uid = $1`, [email]));
  return r.user_id;
}

/* ===== CẤP QUYỀN: gọi trong transaction, order đã bị khoá (FOR UPDATE) và tx đã được ghi ===== */
async function grant(c, order, txId) {
  const plan = PLANS[order.plan];
  const { rows: [p] } = await c.query(
    `insert into passes(user_id, exp, plan) values ($1, now() + make_interval(days => $2), $3)
     on conflict (user_id) do update set exp = greatest(now(), passes.exp) + make_interval(days => $2), plan = $3, updated_at = now()
     returning exp`, [order.user_id, plan.days, order.plan]);   // mua thêm = cộng dồn
  await c.query("update orders set status = 'paid', paid_at = now(), exp = $2, tx_id = $3 where id = $1", [order.id, p.exp, txId]);
}

/* ===== HANDLERS ===== */
const routes = [];
const route = (method, re, fn) => routes.push({ method, re, fn });
const out = (status, body, type) => ({ status, body, type });   // type: trả văn bản thô (vd. JavaScript) thay vì JSON
/* Route stream (SSE) trả thêm r.stream = AsyncIterable<string> (không có body). Adapter: worker/index.js + server/server.js ghi dần; netlify/functions/api.js gom lại (Functions v1 không stream). */

route("POST", /^\/api\/orders$/, async ({ body, ip }) => {
  if (await limited("o:" + ip, 10)) return out(429, { error: "rate_limited" });
  const product = body.product === "learn" ? "learn" : body.product === "ngai" ? "ngai" : "game";
  if (product === "learn" && !learn.on()) return out(404, { error: "learn_off" });
  if (product === "ngai" && !ngai.on()) return out(404, { error: "ngai_off" });
  const plan = product === "learn" ? learn.plans()[body.plan] : product === "ngai" ? ngai.plans()[body.plan] : PLANS[body.plan];   // mỗi sản phẩm một bảng giá (id learn_* / ngai* không lẫn với game)
  const email = normEmail(body.email);
  if (!plan) return out(400, { error: "bad_plan" });
  if (!validEmail(email)) return out(400, { error: "bad_email" });
  const id = crypto.randomBytes(16).toString("hex");
  const method = String(body.method || "bank").slice(0, 16);
  let order;
  for (let i = 0; i < 5 && !order; i++) {
    try {
      order = await db.tx(async c => {
        const userId = await userIdForEmail(c, email, true);
        const { rows: [o] } = await c.query(
          product === "game"
            ? `insert into orders(id, code, user_id, email, plan, amount, method, expires_at)
               values ($1, $2, $3, $4, $5, $6, $7, now() + make_interval(mins => $8)) returning code, expires_at`
            : `insert into orders(id, code, user_id, email, plan, amount, method, expires_at, product)
               values ($1, $2, $3, $4, $5, $6, $7, now() + make_interval(mins => $8), $9) returning code, expires_at`,
          product === "game" ? [id, newCode(), userId, email, body.plan, plan.amount, method, CFG.orderTtlMin] : [id, newCode(), userId, email, body.plan, plan.amount, method, CFG.orderTtlMin, product]);
        return o;
      });
    } catch (e) { if (!(e.code === "23505" && /code/.test(e.constraint || ""))) throw e; }   // trùng mã → thử mã khác
  }
  if (!order) return out(500, { error: "server" });
  const qs = new URLSearchParams({ amount: plan.amount, addInfo: order.code });
  if (CFG.bankAccountName) qs.set("accountName", CFG.bankAccountName);
  return out(201, {
    orderId: id, code: order.code, amount: plan.amount, expiresAt: ms(order.expires_at),
    qr: `https://img.vietqr.io/image/${CFG.bankBin}-${CFG.bankAccount}-compact2.png?${qs}`,
    bank: { name: CFG.bankName, account: CFG.bankAccount, holder: CFG.bankAccountName }
  });
});

route("GET", /^\/api\/orders\/([a-f0-9]{32})$/, async ({ m, headers }) => {
  const { rows: [o] } = await db.query("select user_id, plan, status, exp, expires_at from orders where id = $1", [m[1]]);
  if (!o) return out(404, { error: "not_found" });
  if (o.status === "paid") {
    const base = { status: "paid", exp: ms(o.exp), plan: o.plan }, jwk = parsePub(headers["x-device-pub"]);
    if (jwk && !LOCK_OFF) {   // đơn chỉ được MỘT thiết bị nhận token (kid đầu tiên); thiết bị khác phải khôi phục bằng email
      try {
        const r = await db.query("update orders set claim_kid = $2 where id = $1 and (claim_kid is null or claim_kid = $2)", [m[1], jwkKid(jwk)]);
        if (!r.rowCount) return out(200, { ...base, token: null, claimed: true });
      } catch (e) { if (!noTable(e)) throw e; }
    }
    return out(200, { ...base, ...(await issueToken(o.user_id, ms(o.exp), o.plan, headers["x-device-pub"], learn.isLearnPlan(o.plan) ? "learn" : ngai.isNgaiPlan(o.plan) ? "ngai" : undefined)) });
  }
  if (Date.now() > ms(o.expires_at)) return out(200, { status: "expired" });
  return out(200, { status: "pending" });
});

/* Webhook SePay: header "Authorization: Apikey <SEPAY_API_KEY>"; body: id, transferType, transferAmount, content, accountNumber. */
route("POST", /^\/api\/webhook\/sepay$/, async ({ headers, body }) => {
  if (!safeEq(String(headers.authorization || ""), "Apikey " + CFG.webhookKey)) return out(401, { success: false });
  if (body.transferType !== "in") return out(200, { success: true });
  const txId = String(body.id ?? body.referenceCode ?? "");
  if (!txId) return out(400, { success: false });
  const amount = Math.round(Number(body.transferAmount));
  if (!Number.isFinite(amount) || amount <= 0) return out(400, { success: false });
  const account = body.accountNumber == null ? null : String(body.accountNumber);
  const content = String(body.content || "");
  const m = content.toUpperCase().replace(/[^A-Z0-9]/g, "").match(/NP[A-HJ-NP-Z2-9]{8}/);

  await db.tx(async c => {
    /* khoá đơn trước để 2 webhook cùng đơn chạy tuần tự */
    const wrongAccount = account !== null && account.replace(/\W/g, "") !== CFG.bankAccount.replace(/\W/g, "");
    const order = !wrongAccount && m ? (await c.query("select * from orders where code = $1 for update", [m[0]])).rows[0] : undefined;
    let result;
    if (wrongAccount) result = "wrong_account";                                      // giao dịch của tài khoản khác
    else if (!order) result = "unmatched";
    else if (amount < order.amount) result = "underpaid";                            // thiếu tiền: không cấp, xử lý tay
    else if (order.status === "paid") result = "duplicate";                          // đơn đã trả rồi, khoản này cần hoàn/xử lý tay
    else result = "granted";                                                         // nhận cả đơn đã hết hạn vì tiền đã vào
    /* tx.id là PK: webhook gọi lại → conflict → bỏ qua, không cấp lần 2 */
    const ins = await c.query(
      `insert into txs(id, amount, content, account, order_id, result, raw) values ($1, $2, $3, $4, $5, $6, $7)
       on conflict (id) do nothing returning id`,
      [txId, amount, content.slice(0, 200), account, order && result !== "wrong_account" ? order.id : null, result, JSON.stringify(body).slice(0, 4000)]);
    if (ins.rowCount === 1 && result === "granted") await (learn.isLearnPlan(order.plan) ? learn.grant(c, order, txId) : ngai.isNgaiPlan(order.plan) ? ngai.grant(c, order, txId) : grant(c, order, txId));
  });
  return out(200, { success: true });
});

route("GET", /^\/api\/pass$/, async ({ headers, query }) => {
  if (query.get("product") === "ngai") return ngai.passRoute(headers);   // Gói AI Ngoại Ngữ: token a:"ngai", bảng ng_passes
  if (query.get("product") === "learn") return learn.passRoute(headers);   // Học Vui Plus: token a:"learn", bảng learn_passes
  const t = readToken(bearerOf(headers));
  if (!t) return out(401, { active: false, reason: "token" });
  const v = await deviceVerdict(t, ctxOf(headers));
  if (v !== "ok") return out(401, { active: false, reason: v, now: Date.now() });
  const s = await passState(t.u);
  let devices = null;
  if (t.k) { try { const { rows: [c] } = await db.query("select count(*)::int as n from pass_devices where user_id = $1", [t.u]); devices = { n: c.n, max: MAX_DEVICES }; } catch (e) { if (!noTable(e)) throw e; } }
  return out(200, { ...s, devices, legacy: !t.k, legacyUntil: !t.k ? LEGACY_UNTIL : undefined });
});
/* Nâng token cũ (không k) lên token gắn thiết bị: chỉ trong thời gian ân hạn, giữ nguyên gói đã mua (không bắt người dùng khôi phục lại). */
route("POST", /^\/api\/pass\/upgrade$/, async ({ headers, ip }) => {
  if (await limited("up:" + ip, 20)) return out(429, { error: "rate_limited" });
  const tok = bearerOf(headers), t = readToken(tok);
  if (!t) return out(401, { active: false, reason: "token" });
  if (t.k) return out(200, { token: tok, exp: t.x, plan: t.p, upgraded: false });
  if (Date.now() >= LEGACY_UNTIL) return out(401, { active: false, reason: "legacy_expired" });
  const jwk = parsePub(headers["x-device-pub"]); if (!jwk) return out(400, { error: "bad_input" });
  const s = await passState(t.u); if (!s.active) return out(401, { active: false, reason: "expired" });
  try { return out(200, { token: signToken(t.u, s.exp, s.plan, await registerDevice(t.u, jwk)), exp: s.exp, plan: s.plan, upgraded: true }); }
  catch (e) { if (noTable(e)) return out(200, { token: tok, exp: t.x, plan: t.p, upgraded: false }); throw e; }
});
/* Đăng xuất mọi thiết bị khác: giữ thiết bị đang gọi (phải có chữ ký hợp lệ). */
route("POST", /^\/api\/pass\/signout-others$/, async ({ headers, ip }) => {
  if (await limited("so:" + ip, 10)) return out(429, { error: "rate_limited" });
  const t = readToken(bearerOf(headers));
  if (!t) return out(401, { active: false, reason: "token" });
  if (!t.k) return out(400, { error: "upgrade_required" });
  const v = await deviceVerdict(t, ctxOf(headers));
  if (v !== "ok") return out(401, { active: false, reason: v, now: Date.now() });
  const r = await db.query("delete from pass_devices where user_id = $1 and kid <> $2", [t.u, t.k]);
  return out(200, { ok: true, removed: r.rowCount });
});

/* Khôi phục: luôn trả 200 để không lộ email nào đã mua. */
route("POST", /^\/api\/restore$/, async ({ body, ip }) => {
  const email = normEmail(body.email);
  if ((await limited("r:" + ip, 5)) || !validEmail(email)) return out(429, { error: "rate_limited" });
  const userId = await userIdForEmail(db, email, false);
  if (userId && (await passState(userId)).exp && !(await limited("re:" + email, 3, 600000))) {
    const otp = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    await db.query(
      `insert into otps(email, hash, exp, tries) values ($1, $2, now() + interval '10 minutes', 0)
       on conflict (email) do update set hash = $2, exp = now() + interval '10 minutes', tries = 0`, [email, hmac(email + otp)]);
    await sendMail(email, `Mã xác nhận Night Play: ${otp}`,
      `Mã xác nhận Night Play của bạn là ${otp}.\nMã có hiệu lực trong 10 phút. Nhập mã này vào trang khôi phục Night Pass.\n\nNếu bạn không yêu cầu, hãy bỏ qua thư này, tài khoản của bạn vẫn an toàn.\n\nYour Night Play verification code is ${otp}. It is valid for 10 minutes. If you did not request it, you can ignore this email.\n\nNight Play - nightplay.vn - support@nightplay.vn`);
  }
  return out(200, { ok: true });
});
route("POST", /^\/api\/restore\/verify$/, async ({ body, ip, headers }) => {
  const email = normEmail(body.email), otp = String(body.otp || "");
  if (await limited("v:" + ip, 10)) return out(429, { error: "rate_limited" });
  /* tăng số lần thử nguyên tử; hết hạn hoặc quá 5 lần thì không còn bản ghi khớp */
  const { rows: [r] } = await db.query("update otps set tries = tries + 1 where email = $1 and exp > now() and tries < 5 returning hash", [email]);
  if (!r || !/^\d{6}$/.test(otp) || !safeEq(r.hash, hmac(email + otp))) return out(400, { error: "invalid" });
  const userId = await db.tx(async c => {
    const del = await c.query("delete from otps where email = $1 and hash = $2", [email, r.hash]);
    if (del.rowCount !== 1) return null;                                              // đã dùng ở request khác
    const id = await userIdForEmail(c, email, false);
    if (id) await c.query("update identities set email_verified = true where provider = 'email' and provider_uid = $1", [email]);   // OTP chứng minh quyền sở hữu email
    return id;
  });
  if (!userId) return out(400, { error: "invalid" });
  const s = await passState(userId);
  if (!s.active) return out(200, { ...s, token: null });
  return out(200, { ...s, ...(await issueToken(userId, s.exp, s.plan, headers["x-device-pub"] || body.pub)) });
});

const TZ = "Asia/Ho_Chi_Minh";   // ngày thống kê tính theo giờ Việt Nam
/* ===== THỐNG KÊ TRUY CẬP (ẩn danh; không lưu IP, UA hay mã định danh lâu dài) ===== */
const SITES = new Set(["home", "popplay", "cozyplay", "subscribe", "learn", "ngoaingu", "vutru", "titanic", "rubik"]);   // learn = Học Vui, ngoaingu = Học Vui Ngoại Ngữ (chỉ đếm lượt mở trang)
const REF_GROUPS = new Set(["chatgpt", "perplexity", "gemini", "claude", "copilot", "google", "bing"]);
const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
const TODAY = "(now() at time zone $1)::date";
/* Body: { e: view|play|beat|stop, s: site, g: id game, n: tên game, i: mã phiên chơi (ngẫu nhiên, 1 lần chơi) } */
route("POST", /^\/api\/t$/, async ({ body }) => {
  const e = String(body.e || ""), site = String(body.s || "");
  const game = clean(body.g, 40), name = clean(body.n, 40), sid = clean(body.i, 32);
  const okGame = /^[a-z0-9_-]{1,40}$/.test(String(body.g == null ? "" : body.g)), okSid = /^[a-z0-9]{8,32}$/.test(String(body.i == null ? "" : body.i));
  if (e === "ref") {   // nguồn đến từ AI/công cụ tìm kiếm: chỉ nhóm thô trong danh sách cố định, đếm theo ngày (site "ref")
    if (!REF_GROUPS.has(String(body.g || ""))) return out(400, { error: "bad_ref" });
    await db.query(`insert into stats_daily(day, site, game, views) values (${TODAY}, 'ref', $2::text, 1)
      on conflict (day, site, game) do update set views = stats_daily.views + 1`, [TZ, String(body.g)]);
  } else if (e === "stop") {
    if (okSid) await db.query("delete from presence where sid = $1", [sid]);
  } else if (!SITES.has(site)) {
    return out(400, { error: "bad_site" });
  } else if (e === "view" && okGame && /^seo-[a-z0-9_-]{1,34}$/.test(game)) {   // trang hướng dẫn SEO của vutru/titanic/rubik: cộng views theo game="seo-<slug>" (tối đa 120 trang/site/ngày)
    if (!["vutru", "titanic", "rubik"].includes(site)) return out(400, { error: "bad_event" });
    await db.query(`insert into stats_daily(day, site, game, views)
      select ${TODAY}, $2::text, $3::text, 1 where exists(select 1 from stats_daily where day = ${TODAY} and site = $2 and game = $3)
        or (select count(*) from stats_daily where day = ${TODAY} and site = $2 and game like 'seo-%') < 120
      on conflict (day, site, game) do update set views = stats_daily.views + 1`, [TZ, site, game]);
  } else if (e === "view") {
    await db.query(`insert into stats_daily(day, site, game, views) values (${TODAY}, $2::text, '', 1)
      on conflict (day, site, game) do update set views = stats_daily.views + 1`, [TZ, site]);
  } else if ((e === "play" || e === "beat") && okGame && okSid) {
    /* chống rác: mỗi site tối đa 60 game khác nhau mỗi ngày (game đã có thì luôn được ghi) */
    const { rows: [a] } = await db.query(`select exists(select 1 from stats_daily where day = ${TODAY} and site = $2 and game = $3)
      or (select count(*) from stats_daily where day = ${TODAY} and site = $2 and game <> '') < 60 as ok`, [TZ, site, game]);
    if (!a.ok) return out(200, { ok: true });
    if (e === "play") {
      await db.tx(async c => {
        await c.query(`insert into stats_daily(day, site, game, name, plays) values (${TODAY}, $2::text, $3::text, $4::text, 1)
          on conflict (day, site, game) do update set plays = stats_daily.plays + 1, name = coalesce(nullif(excluded.name, ''), stats_daily.name)`, [TZ, site, game, name]);
        await c.query(`insert into presence(sid, site, game, name) values ($1, $2, $3, $4)
          on conflict (sid) do update set site = excluded.site, game = excluded.game, name = excluded.name, last_seen = now()`, [sid, site, game, name]);
      });
    } else {
      /* nhịp 60s: chỉ cộng giây khi cách nhịp trước >= 45s (chống bơm số liệu bằng cách gửi dồn dập) */
      await db.query(`with p as (
          insert into presence(sid, site, game, name) values ($5, $2, $3, $4)
          on conflict (sid) do update set site = excluded.site, game = excluded.game, name = excluded.name, last_seen = now()
            where presence.last_seen < now() - interval '45 seconds'
          returning sid)
        insert into stats_daily(day, site, game, name, play_seconds)
        select ${TODAY}, $2::text, $3::text, $4::text, 60 from p
        on conflict (day, site, game) do update set play_seconds = stats_daily.play_seconds + 60, name = coalesce(nullif(excluded.name, ''), stats_daily.name)`,
        [TZ, site, game, name, sid]);
    }
  } else return out(400, { error: "bad_event" });
  return out(200, { ok: true });
});

/* ===== ADMIN (cần header Authorization: Bearer <ADMIN_KEY>) ===== */
async function adminGuard(headers, ip) {
  if (!CFG.adminKey) return out(503, { error: "admin_disabled" });
  if (await limited("adm:" + ip, 120)) return out(429, { error: "rate_limited" });
  if (!safeEq(String(headers.authorization || "").replace(/^Bearer /, ""), CFG.adminKey)) return out(401, { error: "unauthorized" });
  return null;
}
const pageArgs = query => {
  const size = Math.min(100, Math.max(1, parseInt(query.get("size"), 10) || 10));
  const page = Math.max(1, parseInt(query.get("page"), 10) || 1);
  return { size, page, offset: (page - 1) * size };
};

/* Đang chơi: phiên có nhịp trong 150s gần nhất */
async function liveNow() {
  const { rows } = await db.query(`select site, game, max(name) as name, count(*)::int n from presence
    where last_seen > now() - interval '150 seconds' group by site, game order by n desc, game`);
  return { total: rows.reduce((a, r) => a + r.n, 0), items: rows.map(r => ({ site: r.site, game: r.game, name: r.name, n: r.n })) };
}
route("GET", /^\/api\/admin\/live$/, async ({ headers, ip }) => {
  const denied = await adminGuard(headers, ip); if (denied) return denied;
  return out(200, await liveNow());
});

route("GET", /^\/api\/admin\/stats$/, async ({ headers, ip, query }) => {
  const denied = await adminGuard(headers, ip); if (denied) return denied;
  const days = Math.min(365, Math.max(1, parseInt(query.get("days"), 10) || 30));
  const { rows: [{ start }] } = await db.query("select (((now() at time zone $1)::date - ($2::int - 1))::timestamp at time zone $1) as start", [TZ, days]);
  const [tot, daily, plans, users, passes, review, traffic, games, prevGames, live, refs, paywall] = await Promise.all([
    db.query(`select
        count(*) filter (where status = 'paid' and paid_at >= $1)::int paid_period,
        coalesce(sum(amount) filter (where status = 'paid' and paid_at >= $1), 0)::bigint revenue_period,
        count(*) filter (where created_at >= $1)::int created_period,
        count(*) filter (where status = 'pending' and expires_at > now())::int pending_now,
        count(*) filter (where status = 'paid')::int paid_all,
        coalesce(sum(amount) filter (where status = 'paid'), 0)::bigint revenue_all
      from orders`, [start]),
    db.query(`select to_char(d, 'YYYY-MM-DD') as day, coalesce(sum(o.amount), 0)::bigint revenue, count(o.id)::int orders
      from generate_series(($1::timestamptz at time zone $2)::date, (now() at time zone $2)::date, interval '1 day') d
      left join orders o on o.status = 'paid' and (o.paid_at at time zone $2)::date = d::date
      group by d order by d`, [start, TZ]),
    db.query(`select plan, count(*)::int n, sum(amount)::bigint revenue from orders where status = 'paid' and paid_at >= $1 group by plan`, [start]),
    db.query(`select count(*)::int total, count(*) filter (where created_at >= $1)::int new_period from users`, [start]),
    db.query(`select count(*)::int active, count(*) filter (where exp > now() and exp <= now() + interval '3 days')::int expiring from passes where exp > now()`),
    db.query(`select count(*)::int n from txs where result <> 'granted'`),
    db.query(`select to_char(d, 'YYYY-MM-DD') as day, coalesce(sum(s.views), 0)::bigint views, coalesce(sum(s.plays), 0)::bigint plays, coalesce(sum(s.play_seconds), 0)::bigint secs
      from generate_series(($1::timestamptz at time zone $2)::date, (now() at time zone $2)::date, interval '1 day') d
      left join stats_daily s on s.day = d::date and s.site <> 'ref' group by d order by d`, [start, TZ]),
    db.query(`select site, game, max(name) as name, sum(plays)::int plays, sum(play_seconds)::bigint secs from stats_daily
      where game <> '' and day >= ($1::timestamptz at time zone $2)::date group by site, game having sum(plays) > 0
      order by plays desc, secs desc limit 8`, [start, TZ]),
    db.query(`select site, game, sum(plays)::int plays from stats_daily
      where game <> '' and day >= (($1::timestamptz at time zone $2)::date - $3::int) and day < ($1::timestamptz at time zone $2)::date
      group by site, game`, [start, TZ, days]),
    liveNow(),
    db.query(`select game as src, sum(views)::int n from stats_daily where site = 'ref' and day >= ($1::timestamptz at time zone $2)::date group by game order by n desc`, [start, TZ]),
    db.query(`select split_part(key, ':', 1) as f, split_part(key, ':', 2) as k, sum(n)::int n from paywall_daily where day >= ($1::timestamptz at time zone $2)::date group by 1, 2`, [start, TZ])
  ]);
  const t = tot.rows[0];
  const byPlan = Object.fromEntries(plans.rows.map(r => [r.plan, r]));
  return out(200, {
    days, since: ms(start), tz: TZ,
    totals: {
      revenuePeriod: Number(t.revenue_period), paidPeriod: t.paid_period, createdPeriod: t.created_period,
      pendingNow: t.pending_now, paidAll: t.paid_all, revenueAll: Number(t.revenue_all),
      users: users.rows[0].total, newUsers: users.rows[0].new_period,
      activePasses: passes.rows[0].active, expiringSoon: passes.rows[0].expiring,
      reviewCount: review.rows[0].n,
      views: traffic.rows.reduce((a, r) => a + Number(r.views), 0),
      plays: traffic.rows.reduce((a, r) => a + Number(r.plays), 0),
      playMinutes: Math.round(traffic.rows.reduce((a, r) => a + Number(r.secs), 0) / 60),
      playingNow: live.total
    },
    daily: daily.rows.map(r => ({ day: r.day, revenue: Number(r.revenue), orders: r.orders })),
    traffic: traffic.rows.map(r => ({ day: r.day, views: Number(r.views), plays: Number(r.plays), minutes: Math.round(Number(r.secs) / 60) })),
    games: games.rows.map(r => {
      const prev = prevGames.rows.find(x => x.site === r.site && x.game === r.game);
      return { site: r.site, game: r.game, name: r.name || r.game, plays: r.plays, minutes: Math.round(Number(r.secs) / 60),
               avgMin: r.plays ? Math.round(Number(r.secs) / r.plays / 6) / 10 : 0, prevPlays: prev ? prev.plays : 0 };
    }),
    live,
    refs: refs.rows.map(r => ({ src: r.src, n: r.n })),
    paywall: { view: paywall.rows.filter(r => r.k === "view").reduce((a, r) => a + r.n, 0), click: paywall.rows.filter(r => r.k === "click").reduce((a, r) => a + r.n, 0), trial: paywall.rows.filter(r => r.k === "trial").reduce((a, r) => a + r.n, 0),
      byFeature: paywall.rows.map(r => ({ feature: r.f, kind: r.k, n: r.n })) },
    plans: Object.keys(PLANS).map(id => ({ plan: id, price: PLANS[id].amount, orders: byPlan[id] ? byPlan[id].n : 0, revenue: byPlan[id] ? Number(byPlan[id].revenue) : 0 }))
  });
});

/* Bộ lọc đơn (dùng chung cho danh sách và CSV): ?status=all|paid|pending|expired&q=<email hoặc mã đơn> */
function ordersFilter(query) {
  const where = [], params = [];
  const status = query.get("status") || "all";
  if (status === "paid") where.push("status = 'paid'");
  else if (status === "pending") where.push("status = 'pending' and expires_at > now()");
  else if (status === "expired") where.push("status = 'pending' and expires_at <= now()");
  const q = String(query.get("q") || "").trim().slice(0, 80);
  if (q) {
    params.push("%" + q.replace(/[\\%_]/g, "\\$&") + "%");
    where.push("(email ilike $" + params.length + " or code ilike $" + params.length + ")");
  }
  return { w: where.length ? "where " + where.join(" and ") : "", params };
}
const ORDER_COLS = "id, code, email, plan, amount, status, created_at, expires_at, paid_at";
const orderRow = r => ({ id: r.id, code: r.code, email: r.email, plan: r.plan, amount: r.amount, status: r.status,
  createdAt: ms(r.created_at), expiresAt: ms(r.expires_at), paidAt: ms(r.paid_at) });
/* Danh sách đơn, phân trang phía server: ?page=1&size=10&status=all|paid|pending|expired&q=<email hoặc mã đơn> */
route("GET", /^\/api\/admin\/orders$/, async ({ headers, ip, query }) => {
  const denied = await adminGuard(headers, ip); if (denied) return denied;
  const { size, page, offset } = pageArgs(query);
  const { w, params } = ordersFilter(query);
  const [{ rows: [c] }, { rows }] = await Promise.all([
    db.query(`select count(*)::int n from orders ${w}`, params),
    db.query(`select ${ORDER_COLS} from orders ${w}
              order by created_at desc limit $${params.length + 1} offset $${params.length + 2}`, [...params, size, offset])
  ]);
  return out(200, { page, size, total: c.n, rows: rows.map(orderRow) });
});

/* Giao dịch cần xử lý, phân trang: ?page=1&size=10&result=all|underpaid|unmatched|wrong_account|duplicate */
route("GET", /^\/api\/admin\/review$/, async ({ headers, ip, query }) => {
  const denied = await adminGuard(headers, ip); if (denied) return denied;
  const { size, page, offset } = pageArgs(query);
  const result = query.get("result") || "all";
  const params = [], where = ["t.result <> 'granted'"];
  if (["underpaid", "unmatched", "wrong_account", "duplicate"].includes(result)) { params.push(result); where.push("t.result = $1"); }
  const w = "where " + where.join(" and ");
  const [{ rows: [c] }, { rows }] = await Promise.all([
    db.query(`select count(*)::int n from txs t ${w}`, params),
    db.query(`select t.id, t.at, t.amount, t.content, t.account, t.result, o.code, o.email, o.amount order_amount
              from txs t left join orders o on o.id = t.order_id ${w}
              order by t.at desc limit $${params.length + 1} offset $${params.length + 2}`, [...params, size, offset])
  ]);
  return out(200, { page, size, total: c.n, rows: rows.map(r => ({
    id: r.id, at: ms(r.at), amount: Number(r.amount), content: r.content, account: r.account, result: r.result,
    code: r.code, email: r.email, orderAmount: r.order_amount })) });
});

/* ===== ADMIN: QUẢN LÝ NIGHT PASS (tìm, chi tiết, thao tác tay có nhật ký, xuất CSV) =====
   Mọi endpoint dùng adminGuard (Bearer ADMIN_KEY). Thao tác ghi: bắt buộc lý do, giới hạn tần suất, ghi admin_actions TRONG CÙNG transaction.
   Bảng admin_actions (migration 007) chưa có: endpoint xem vẫn chạy (rows rỗng, available:false), endpoint ghi trả 503 migration_required.
   Không ghi email/khoá ra console. */
const UUID_RE = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const iso = d => (d ? new Date(d).toISOString() : "");
const CSV_MAX = 20000;
/* CSV: BOM UTF-8 để Excel đọc đúng tiếng Việt; ô chuỗi bắt đầu bằng = + - @ (hoặc tab/CR) thì thêm dấu nháy ở đầu (chống CSV injection) */
const csvCell = v => {
  if (v == null) return "";
  if (typeof v === "number" || typeof v === "bigint") return String(v);
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
};
const csvOut = (header, rows) => out(200, "﻿" + [header, ...rows].map(r => r.map(csvCell).join(",")).join("\r\n") + "\r\n", "text/csv; charset=utf-8");

/* Bộ lọc pass: ?status=all|active|expiring|expired&q=<email, mã đơn hoặc user id> */
function passesFilter(query) {
  const where = [], params = [];
  const status = query.get("status") || "all";
  if (status === "active") where.push("p.exp > now()");
  else if (status === "expiring") where.push("p.exp > now() and p.exp <= now() + interval '3 days'");
  else if (status === "expired") where.push("p.exp <= now()");
  const q = String(query.get("q") || "").trim().slice(0, 80);
  if (q) {
    params.push("%" + q.replace(/[\\%_]/g, "\\$&") + "%");
    const n = "$" + params.length;
    where.push(`(exists (select 1 from identities i where i.user_id = p.user_id and i.email ilike ${n})
      or exists (select 1 from orders o where o.user_id = p.user_id and o.code ilike ${n}) or p.user_id::text ilike ${n})`);
  }
  return { w: where.length ? "where " + where.join(" and ") : "", params };
}
async function passesPage(query, limit, offset) {
  const { w, params } = passesFilter(query);
  const [{ rows: [c] }, { rows }] = await Promise.all([
    db.query(`select count(*)::int n from passes p ${w}`, params),
    db.query(`select p.user_id, p.exp, p.plan,
        (select i.email from identities i where i.user_id = p.user_id and i.email is not null order by (i.provider = 'email') desc, i.email_verified desc, i.id limit 1) as email,
        lo.code as last_code, lo.status as last_status, lo.created_at as last_at, lo.plan as last_plan,
        coalesce(pd.total, 0)::bigint as total_paid, coalesce(pd.n, 0)::int as paid_n
      from passes p
      left join lateral (select code, status, created_at, plan from orders o where o.user_id = p.user_id order by created_at desc limit 1) lo on true
      left join lateral (select sum(amount) as total, count(*) as n from orders o where o.user_id = p.user_id and o.status = 'paid') pd on true
      ${w} order by p.exp desc, p.user_id limit $${params.length + 1} offset $${params.length + 2}`, [...params, limit, offset])
  ]);
  let devs = null;   // chưa có bảng pass_devices (migration 006) → null (giao diện hiện "—")
  if (rows.length) {
    try { const { rows: d } = await db.query("select user_id, count(*)::int n from pass_devices where user_id = any($1::uuid[]) group by user_id", [rows.map(r => r.user_id)]); devs = Object.fromEntries(d.map(r => [r.user_id, r.n])); }
    catch (e) { if (!noTable(e)) throw e; }
  }
  return { total: c.n, rows: rows.map(r => ({
    userId: r.user_id, email: r.email, plan: r.plan, exp: ms(r.exp), active: ms(r.exp) > Date.now(),
    devices: devs ? devs[r.user_id] || 0 : null, maxDevices: MAX_DEVICES,
    lastOrder: r.last_code ? { code: r.last_code, status: r.last_status, plan: r.last_plan, at: ms(r.last_at) } : null,
    totalPaid: Number(r.total_paid), paidOrders: r.paid_n })) };
}
route("GET", /^\/api\/admin\/passes$/, async ({ headers, ip, query }) => {
  const denied = await adminGuard(headers, ip); if (denied) return denied;
  const { size, page, offset } = pageArgs(query);
  const d = await passesPage(query, size, offset);
  return out(200, { page, size, total: d.total, maxDevices: MAX_DEVICES, rows: d.rows });
});
route("GET", /^\/api\/admin\/passes\.csv$/, async ({ headers, ip, query }) => {
  const denied = await adminGuard(headers, ip); if (denied) return denied;
  const d = await passesPage(query, CSV_MAX, 0);
  return csvOut(["email", "user_id", "plan", "exp", "active", "devices", "max_devices", "last_order_code", "last_order_status", "last_order_at", "total_paid_vnd", "paid_orders"],
    d.rows.map(r => [r.email || "", r.userId, r.plan, iso(r.exp), r.active ? "yes" : "no", r.devices == null ? "" : r.devices, r.maxDevices,
      r.lastOrder ? r.lastOrder.code : "", r.lastOrder ? r.lastOrder.status : "", r.lastOrder ? iso(r.lastOrder.at) : "", r.totalPaid, r.paidOrders]));
});
route("GET", /^\/api\/admin\/orders\.csv$/, async ({ headers, ip, query }) => {
  const denied = await adminGuard(headers, ip); if (denied) return denied;
  const { w, params } = ordersFilter(query);
  const { rows } = await db.query(`select ${ORDER_COLS} from orders ${w} order by created_at desc limit ${CSV_MAX}`, params);
  return csvOut(["created_at", "code", "email", "plan", "amount_vnd", "status", "expires_at", "paid_at"],
    rows.map(orderRow).map(r => [iso(r.createdAt), r.code, r.email, r.plan, r.amount, r.status === "pending" && r.expiresAt < Date.now() ? "expired" : r.status, iso(r.expiresAt), iso(r.paidAt)]));
});

const actionRow = r => ({ id: Number(r.id), at: ms(r.at), userId: r.user_id, email: r.email || null, action: r.action, reason: r.reason, before: r.before, after: r.after });
const ACTION_SQL = `select a.id, a.at, a.user_id, a.action, a.reason, a.before, a.after,
  (select i.email from identities i where i.user_id = a.user_id and i.email is not null order by (i.provider = 'email') desc, i.id limit 1) as email from admin_actions a`;
/* Nhật ký thao tác gần đây (toàn hệ thống), phân trang */
route("GET", /^\/api\/admin\/passes\/actions$/, async ({ headers, ip, query }) => {
  const denied = await adminGuard(headers, ip); if (denied) return denied;
  const { size, page, offset } = pageArgs(query);
  try {
    const [{ rows: [c] }, { rows }] = await Promise.all([
      db.query("select count(*)::int n from admin_actions"),
      db.query(`${ACTION_SQL} order by a.at desc, a.id desc limit $1 offset $2`, [size, offset])
    ]);
    return out(200, { available: true, page, size, total: c.n, rows: rows.map(actionRow) });
  } catch (e) { if (!noTable(e)) throw e; return out(200, { available: false, page, size, total: 0, rows: [] }); }
});
/* Chi tiết một pass: danh tính, đơn, giao dịch, thiết bị, nhật ký thao tác */
route("GET", new RegExp("^/api/admin/passes/(" + UUID_RE + ")$"), async ({ m, headers, ip }) => {
  const denied = await adminGuard(headers, ip); if (denied) return denied;
  const uid = m[1];
  const { rows: [u] } = await db.query("select id, created_at from users where id = $1", [uid]);
  if (!u) return out(404, { error: "not_found" });
  const soft = async (sql, params) => { try { return { ok: true, rows: (await db.query(sql, params)).rows }; } catch (e) { if (!noTable(e)) throw e; return { ok: false, rows: [] }; } };
  const [pass, ids, ord, txs, dev, act] = await Promise.all([
    db.query("select exp, plan, updated_at from passes where user_id = $1", [uid]),
    db.query("select provider, email, email_verified, name, created_at from identities where user_id = $1 order by id", [uid]),
    db.query(`select ${ORDER_COLS} from orders where user_id = $1 order by created_at desc limit 200`, [uid]),
    db.query(`select t.id, t.at, t.amount, t.content, t.result, o.code from txs t join orders o on o.id = t.order_id or o.tx_id = t.id where o.user_id = $1 order by t.at desc limit 200`, [uid]),
    soft("select kid, first_seen, last_seen from pass_devices where user_id = $1 order by last_seen desc, first_seen desc", [uid]),
    soft(`${ACTION_SQL} where a.user_id = $1 order by a.at desc, a.id desc limit 100`, [uid])
  ]);
  const p = pass.rows[0];
  return out(200, {
    userId: uid, createdAt: ms(u.created_at), maxDevices: MAX_DEVICES,
    pass: p ? { exp: ms(p.exp), plan: p.plan, active: ms(p.exp) > Date.now(), updatedAt: ms(p.updated_at) } : null,
    identities: ids.rows.map(r => ({ provider: r.provider, email: r.email, verified: r.email_verified, name: r.name, createdAt: ms(r.created_at) })),
    orders: ord.rows.map(orderRow),
    txs: txs.rows.map(r => ({ id: r.id, at: ms(r.at), amount: Number(r.amount), content: r.content, result: r.result, code: r.code })),
    devicesAvailable: dev.ok, devices: dev.rows.map(r => ({ kid: String(r.kid).slice(0, 12), firstSeen: ms(r.first_seen), lastSeen: ms(r.last_seen) })),
    actionsAvailable: act.ok, actions: act.rows.map(actionRow)
  });
});

/* Thao tác tay. run(c, userId, body) chạy trong transaction, trả { before, after, result } hoặc ném AdminErr. */
class AdminErr extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
async function adminAct(ctx, action, run) {
  const { m, headers, ip, body } = ctx, userId = m[1];
  const denied = await adminGuard(headers, ip); if (denied) return denied;
  const reason = String(body.reason == null ? "" : body.reason).trim();   // kiểm tra lý do trước: yêu cầu thiếu lý do không chạm DB
  if (reason.length < 3) return out(400, { error: "reason_required" });
  if (reason.length > 300) return out(400, { error: "reason_too_long" });
  if ((await limited("admact:" + ip, 30)) || (await limited("admact:u:" + userId, 8))) return out(429, { error: "rate_limited" });
  const { rows: [reg] } = await db.query("select to_regclass('public.admin_actions') as t");
  if (!reg.t) return out(503, { error: "migration_required" });
  try {
    const result = await db.tx(async c => {
      const { rows: [u] } = await c.query("select id from users where id = $1", [userId]);
      if (!u) throw new AdminErr(404, "not_found");
      const { before, after, result } = await run(c, userId, body);
      await c.query("insert into admin_actions(user_id, action, reason, before, after, ip_hash) values ($1, $2, $3, $4::jsonb, $5::jsonb, $6)",
        [userId, action, reason, JSON.stringify(before ?? null), JSON.stringify(after ?? null), ipHash(ip)]);
      return result;
    });
    return out(200, { ok: true, ...result });
  } catch (e) {
    if (e instanceof AdminErr) return out(e.status, { error: e.code });
    if (e && e.code === "23505") return out(409, { error: "email_taken" });
    if (noTable(e)) return out(503, { error: "migration_required" });
    throw e;
  }
}
const ACT_PATH = suffix => new RegExp("^/api/admin/passes/(" + UUID_RE + ")/" + suffix + "$");
/* Cấp thêm ngày: cộng dồn như hàm grant(); còn hạn thì GIỮ gói cũ, hết hạn/chưa có thì ghi gói 'admin' (cột passes.plan là text tự do, không ràng buộc) */
route("POST", ACT_PATH("grant"), ctx => adminAct(ctx, "grant", async (c, userId, body) => {
  const days = Number(body.days);
  if (!Number.isInteger(days) || days < 1 || days > 3650) throw new AdminErr(400, "bad_days");
  const { rows: [b] } = await c.query("select exp, plan from passes where user_id = $1 for update", [userId]);
  const { rows: [a] } = await c.query(
    `insert into passes(user_id, exp, plan) values ($1, now() + make_interval(days => $2), 'admin')
     on conflict (user_id) do update set exp = greatest(now(), passes.exp) + make_interval(days => $2),
       plan = case when passes.exp > now() then passes.plan else 'admin' end, updated_at = now()
     returning exp, plan`, [userId, days]);
  return { before: b ? { exp: iso(b.exp), plan: b.plan } : null, after: { exp: iso(a.exp), plan: a.plan, days }, result: { exp: ms(a.exp), plan: a.plan } };
}));
/* Thu hồi: exp = now(). Nguy hiểm → phải gửi confirmEmail (email của pass, hoặc user id nếu chưa có email), giống bước gõ lại trên giao diện */
route("POST", ACT_PATH("revoke"), ctx => adminAct(ctx, "revoke", async (c, userId, body) => {
  const { rows: ids } = await c.query("select email from identities where user_id = $1 and email is not null", [userId]);
  const ok = [userId, ...ids.map(r => normEmail(r.email))], conf = normEmail(body.confirmEmail);
  if (!conf || !ok.includes(conf)) throw new AdminErr(400, "confirm_mismatch");
  const { rows: [b] } = await c.query("select exp, plan from passes where user_id = $1 for update", [userId]);
  if (!b) throw new AdminErr(404, "no_pass");
  if (ms(b.exp) <= Date.now()) throw new AdminErr(409, "already_expired");
  const { rows: [a] } = await c.query("update passes set exp = now(), updated_at = now() where user_id = $1 returning exp, plan", [userId]);
  return { before: { exp: iso(b.exp), plan: b.plan }, after: { exp: iso(a.exp), plan: a.plan }, result: { exp: ms(a.exp) } };
}));
/* Xoá thiết bị: kid = tiền tố (>= 8 ký tự, như cột "kid" rút gọn trong chi tiết) hoặc "all". Thiết bị bị xoá phải đăng nhập lại (khôi phục bằng email). */
route("POST", ACT_PATH("devices/delete"), ctx => adminAct(ctx, "devices_delete", async (c, userId, body) => {
  const kid = String(body.kid == null ? "" : body.kid);
  if (kid !== "all" && !/^[A-Za-z0-9_-]{8,43}$/.test(kid)) throw new AdminErr(400, "bad_kid");
  const { rows } = await c.query("select kid from pass_devices where user_id = $1 order by last_seen desc for update", [userId]);
  const hit = kid === "all" ? rows : rows.filter(r => r.kid.startsWith(kid));
  if (!hit.length) throw new AdminErr(404, "device_not_found");
  if (hit.length > 1 && kid !== "all") throw new AdminErr(400, "kid_ambiguous");
  await c.query("delete from pass_devices where user_id = $1 and kid = any($2::text[])", [userId, hit.map(r => r.kid)]);
  const short = r => r.kid.slice(0, 12);
  return { before: { devices: rows.map(short) }, after: { deleted: hit.map(short), remaining: rows.length - hit.length }, result: { deleted: hit.length, remaining: rows.length - hit.length } };
}));
/* Đổi email gắn với pass: sửa identity email của user, chống trùng với user khác, đặt email_verified = false */
route("POST", ACT_PATH("email"), ctx => adminAct(ctx, "email_change", async (c, userId, body) => {
  const email = normEmail(body.newEmail);
  if (!validEmail(email)) throw new AdminErr(400, "bad_email");
  const { rows: dup } = await c.query(
    `select user_id from identities where provider = 'email' and provider_uid = $1
     union all select user_id from identities where email_verified and lower(email) = $1`, [email]);
  if (dup.some(r => r.user_id !== userId)) throw new AdminErr(409, "email_taken");
  const { rows: [cur] } = await c.query("select id, email from identities where user_id = $1 and provider = 'email' order by id limit 1 for update", [userId]);
  if (cur && normEmail(cur.email) === email) throw new AdminErr(400, "same_email");
  if (cur) await c.query("update identities set provider_uid = $2, email = $2, email_verified = false where id = $1", [cur.id, email]);
  else await c.query("insert into identities(user_id, provider, provider_uid, email, email_verified) values ($1, 'email', $2, $2, false)", [userId, email]);
  return { before: { email: cur ? cur.email : null }, after: { email, verified: false }, result: { email, verified: false } };
}));

/* ===== XÃ HỘI: bảng xếp hạng tự nguyện + chuyển tiếp kết quả "chơi hộ" =====
   Không lưu IP/thiết bị/email. IP chỉ được băm kèm ngày (không đảo ngược được) để giới hạn spam trong vài giờ. */
const ipHash = ip => hmac("ip|" + ip + "|" + new Date().toISOString().slice(0, 10)).slice(0, 16);
const sha256hex = s => crypto.createHash("sha256").update(String(s)).digest("hex");
const RID = "[A-Za-z0-9_-]{8,22}", HEX64 = /^[a-f0-9]{64}$/;

/* Game có bảng xếp hạng (chỉ game dành cho người lớn; trang trẻ em không có). max = điểm tối đa hợp lệ của 1 lượt chơi. */
/* Game trẻ em (kids:true): KHÔNG nhận tên gõ tay. Chỉ nhận tên vui ghép từ danh sách có sẵn: "<Con vật> <Tính từ> <số 10-99>" (VI) hoặc "<Adj> <Animal> <số>" (EN).
   Danh sách này phải khớp với KID_NAMES trong shared/social.js. */
const KID_NAMES = {
  vi: { a: ["Mèo", "Gấu", "Thỏ", "Ếch", "Cá", "Voi", "Chim", "Cú", "Hổ", "Sóc"], j: ["Vui", "Nhanh", "Giỏi", "Khỏe", "Xinh", "Ngoan", "Siêu", "Lém"] },
  en: { a: ["Cat", "Bear", "Bunny", "Frog", "Fish", "Owl", "Tiger", "Lion", "Panda", "Duck"], j: ["Happy", "Swift", "Brave", "Jolly", "Sunny", "Lucky", "Super", "Zippy"] }
};
const kidNickOk = n => { const p = String(n).split(" "); if (p.length !== 3 || !/^[1-9]\d$/.test(p[2])) return false;
  return (KID_NAMES.vi.a.includes(p[0]) && KID_NAMES.vi.j.includes(p[1])) || (KID_NAMES.en.j.includes(p[0]) && KID_NAMES.en.a.includes(p[1])); };
const POP_GAMES = {};   // max = điểm tối đa hợp lệ của từng game Pop Play (thêm khi có game mới)
POP_GAMES["pop-fly"] = { max: 1500, kids: true };   // Chim Bay Học Vui
POP_GAMES["be-dau-bo-me"] = { max: 200, kids: true };   // Bé Đấu Bố Mẹ (tối đa 10 câu × 10 điểm + 20 thưởng thắng)
POP_GAMES["lang-cua-be"] = { max: 200, kids: true };   // Làng Của Bé (tối đa 60 điểm bài + 30 điểm sao)
const NEW_GAMES = {   // 7 game mới của Pop Play (mỗi game 4 loại × 5 giao diện × 3 cấp). Hợp đồng chung: ch = {t:loại 0-3, lv:cấp 1-3, s:hạt giống, sc:điểm 0-300}
  "ten-lua-cua-be": { vi: "Tên Lửa Của Bé", en: "Baby Rocket", types: [["Tên lửa", "Rocket"], ["Cá con bơi xa", "Little Fish"], ["Tàu hỏa chạy mãi", "Choo-Choo Train"], ["Khủng long chạy", "Dino Run"]], dvi: "Bé bay càng cao càng tốt, trả lời đúng để đổ nhiên liệu. Không bao giờ thua!", den: "Fly as high as you can and answer to refuel. You never lose!" },
  "be-noi-dung-khong": { vi: "Bé Nói Đúng Không?", en: "Did Baby Say It Right?", types: [["Cộng", "Add"], ["Trừ", "Subtract"], ["Đếm", "Count"], ["Chữ cái", "Letters"]], dvi: "Bé nói to đáp án, game nghe và nhảy múa. Giọng ngọng nghịu đáng yêu lắm!", den: "Baby says the answer out loud and the game dances. So cute!" },
  "doan-tuoi-nao": { vi: "Đoán Xem Bé Mấy Tuổi", en: "Guess Baby's Brain Age", types: [["Tổng hợp", "Mixed"], ["Chữ cái", "Letters"], ["Con số", "Numbers"], ["Phép tính", "Math"]], dvi: "10 câu trong 60 giây, rồi xem bộ não của bé bao nhiêu tuổi!", den: "10 questions in 60 seconds, then see your kid's brain age!" },
  "bo-me-5-giay": { vi: "Bố Mẹ Thử Thách 5 Giây", en: "Parents' 5-Second Challenge", types: [["Đáp án nhảy", "Jumping answers"], ["Chữ lộn ngược", "Upside-down"], ["Màu sai", "Wrong colors"], ["Chữ mờ", "Fading text"]], dvi: "Bố mẹ chơi, bé làm trọng tài. Câu dễ nhưng chỉ có 5 giây!", den: "Parents play, the kid is the judge. Easy questions, only 5 seconds!" },
  "con-vat-an-so": { vi: "Con Vật Ăn Số", en: "Number Munchers", types: [["Cá sấu", "Crocodile"], ["Hà mã", "Hippo"], ["Ếch", "Frog"], ["Gấu trúc", "Panda"]], dvi: "Cho con vật ăn đúng số. Chọn sai là nó ợ thật to!", den: "Feed the animal the right number. Pick wrong and it burps loudly!" },
  "ve-chu-quai-vat": { vi: "Vẽ Chữ Thành Quái Vật", en: "Letter Monsters", types: [["Chữ tiếng Việt", "Vietnamese letters"], ["Chữ tiếng Anh", "English letters"], ["Con số", "Numbers"], ["Hình khối", "Shapes"]], dvi: "Bé tô chữ, chữ biến thành quái vật dễ thương của riêng bé. Sưu tập đủ bộ nhé!", den: "Trace a letter and it turns into your very own cute monster. Collect them all!" },
  "nhay-theo-so": { vi: "Nhảy Theo Số", en: "Dance by Numbers", types: [["Nhảy", "Jump"], ["Vỗ tay", "Clap"], ["Dậm chân", "Stomp"], ["Vẫy tay", "Wave"]], dvi: "Màn hình hiện phép tính, bé nhảy hoặc vỗ tay đúng số lần. Vừa học vừa vận động!", den: "A sum appears, the kid jumps or claps that many times. Learn and move!" },
  "qua-song": { vi: "Qua Sông Cùng Bé", en: "River Crossing", types: [["Cảnh sát & Trộm", "Cops & Robbers"], ["Bác nông dân", "Farmer's Trip"], ["Cả nhà qua sông", "Family Crossing"], ["Qua cầu đêm", "Night Bridge"]], dvi: "Đố vui đưa cả nhóm qua sông bằng thuyền. Chọn sai chỉ bị nhắc nhẹ, không bao giờ thua!", den: "A cosy puzzle: get everyone across the river. Wrong picks only get a gentle reminder!" },
  "thap-vong-mau": { vi: "Tháp Vòng Màu", en: "Rainbow Rings", types: [["Tháp 3 cột", "3 Pegs"], ["Tháp 4 cột", "4 Pegs"], ["Tháp xáo trộn", "Shuffled Tower"], ["Tháp vòng tròn", "Round Tower"]], dvi: "Chuyển các vòng màu từ cột này sang cột kia: vòng to không được đè lên vòng nhỏ!", den: "Move the colourful rings between pegs: a big ring never sits on a small one!" },
  "me-cung-toan": { vi: "Mê Cung Toán Nhanh", en: "Quick Math Maze", maxSc: 3000, types: [["Rừng Xanh", "Green Forest"], ["Hang Động", "Bat Cave"], ["Lâu Đài", "Castle"], ["Vũ Trụ", "Outer Space"]], dvi: "Chuột chạy qua các cổng, mỗi cổng là một phép tính từ cộng trừ tới phân số. Chọn sai là rẽ vào đường cụt!", den: "The mouse runs through gates, each a sum from adding to fractions. A wrong pick is a dead end!" },
  "doan-quoc-gia": { vi: "Đoán Quốc Gia", en: "Guess the Country", maxSc: 1500, types: [["Hình bản đồ", "Map shape"], ["Lá cờ", "Flag"], ["Bản đồ + cờ", "Map + flag"], ["Thử thách", "Challenge"]], dvi: "Chỉ thấy đường viền một nước hoặc một phần lá cờ, gõ tên nước đó. Bạn đoán được mấy nước?", den: "See only a country's outline or part of its flag, then type its name. How many can you guess?" },
  "dau-tu-danh-quai": { vi: "Đấu Từ Đánh Quái", en: "Word Duel", maxSc: 1500, types: [["Nhìn hình", "See & pick"], ["Chữ cái", "Letters"], ["Nghĩa & loại", "Meaning & odd"], ["Điền câu", "Fill the gap"]], dvi: "Chọn đúng từ tiếng Anh để cú mèo đánh trúng quái, đúng liên tiếp thì COMBO. Bạn hạ được mấy quái?", den: "Pick the right English word so the owl hits the monster; chain answers for a COMBO. How many monsters can you beat?" },
  "kham-pha-vu-tru": { vi: "Khám Phá Vũ Trụ", en: "Space Explorer", maxSc: 1000, types: [["Hệ Mặt Trời", "Solar System"], ["Mặt Trăng & Mặt Trời", "Moon & Sun"], ["Phi hành gia", "Astronauts"], ["Sao & Thiên hà", "Stars & Galaxies"]], dvi: "Tên lửa bay qua 5 trạm trong vũ trụ, mỗi trạm một câu hỏi và một điều thú vị để khám phá!", den: "A rocket flies past 5 stops in space, each with a question and a fun fact to discover!" },
  "dau-toan-danh-quai": { vi: "Đấu Toán Đánh Quái", en: "Math Duel", maxSc: 5000, types: [["Trong 10", "Within 10"], ["Trong 20", "Within 20"], ["Trong 100", "Within 100"], ["Cửu chương", "Times tables"]], dvi: "Sóc võ sĩ giải toán để đấm quái máy móc. Đúng liên tiếp là COMBO, đòn càng mạnh. Bạn hạ được mấy quái?", den: "A fighter squirrel solves sums to punch machine monsters. Streaks make COMBOs and bigger hits. How many can you beat?" },
  "sudoku-con-vat": { vi: "Sudoku Con Vật", en: "Animal Sudoku", types: [["Sudoku 4×4", "Sudoku 4×4"], ["Sudoku 6×6", "Sudoku 6×6"], ["Sudoku chéo 4×4", "Diagonal 4×4"], ["Sudoku chéo 6×6", "Diagonal 6×6"]], dvi: "Xếp các bạn thú vào bàn Sudoku: mỗi hàng, cột, ô không lặp. Sai chỉ bị nhắc nhẹ, không bao giờ thua!", den: "Place the animals on the Sudoku board: no repeats in any row, column or box. A wrong pick is a gentle nudge, you never lose!" },
};
for (const id in NEW_GAMES) POP_GAMES[id] = { max: NEW_GAMES[id].maxSc || 300, kids: true };
const COZY_NEW = {   // game mới của Cozy Play (người lớn): 1 loại × 5 giao diện (1 free + 4 Night Pass). ch = {s:hạt giống uint32, sc:điểm 0..max}
  "gia-cho-viet": { vi: "Đoán Giá Chợ Việt", en: "Guess the Market Price", max: 500, dvi: "5 món mỗi ngày, cả nước cùng đoán. Bạn đoán sát giá chợ cỡ nào?", den: "5 items a day, everyone guesses the same. How close can you get to the market price?" },
  "doi-doi-2048": { vi: "Đổi Đời 2048", en: "Life Upgrade 2048", max: 20000, dvi: "Ghép đồ từ quả trứng lên biệt thự. Hôm nay cả nước chơi cùng một bàn, bạn lên đời tới đâu?", den: "Merge from an egg up to a villa. Everyone plays the same board today — how far can you go?" },
  "ga-me-ban-trung": { vi: "Gà Mẹ Bắn Trứng", en: "Mama Hen's Egg Pop", max: 30000, dvi: "Bắn trứng cùng màu để nổ cụm, trứng nở ra con vật để sưu tầm. Hôm nay cả nước chơi cùng một bàn!", den: "Shoot matching eggs to pop clusters and hatch animals to collect. Everyone plays the same board today!" },
  "ban-co-hieu-toi": { vi: "Bạn Có Hiểu Tôi Không?", en: "Do You Really Know Me?", max: 10, quiz: true, dvi: "Trả lời 10 câu về chính bạn, gửi link cho bạn bè, người yêu, đồng nghiệp rồi xem ai hiểu bạn nhất!", den: "Answer 10 questions about yourself, send the link to friends, your partner or coworkers, and see who knows you best!" },
  "cho-hang-kieu-viet": { vi: "Chở Hàng Kiểu Việt", en: "Overloaded Rider", max: 20000, dvi: "Chất cả đống hàng lên xe máy rồi giữ thăng bằng đi tới nơi. Càng chất cao càng nhiều điểm, đổ là mất hết!", den: "Pile a mountain of cargo on a scooter and keep it balanced to the finish. The taller the stack, the higher the score — drop it and it’s gone!" },
  "xe-ca-phe": { vi: "Xe Cà Phê Của Tôi", en: "My Coffee Cart", max: 20000, dvi: "Pha đúng công thức, phục vụ khách thật nhanh, cuối ngày nâng cấp xe cà phê thành quán rồi cả chuỗi. Bạn bán được bao nhiêu?", den: "Make the right recipes fast, serve customers, and grow your coffee cart into a café and a whole chain. How much can you sell?" },
  "duong-ray": { vi: "Đường Ray", en: "Rail Rush", max: 500, dvi: "Vẽ đường ray dẫn từng đoàn tàu về đúng ga cùng màu, đừng để hai tàu đâm nhau. Bạn đưa được bao nhiêu chuyến tàu về ga?", den: "Draw rails to bring each train to the station of its colour — and never let two trains collide. How many can you deliver?" },
  "ban-bi-khe-hep": { vi: "Bắn Bi Qua Khe Hẹp", en: "Marble Through the Gap", max: 3000, dvi: "Kéo ngược như ná rồi nhả để bắn bi qua khe trên bức tường: bi lọt thì khe khép hẹp lại, level cao khe còn lắc ngang! Combo, thưởng trúng giữa khe. 12 level (level 12 là thử thách không ai qua nổi), mỗi ván 10 viên.", den: "Pull back like a slingshot and shoot the marble through the gap in the wall: every hit makes the gap shrink, and at higher levels it wobbles sideways! Combos and a bonus for the middle. 12 levels (level 12 is a challenge nobody clears), 10 marbles a round." },
  "bi-phu-het-me-cung": { vi: "Bi Phủ Hết Mê Cung", en: "Marble Paint Maze", max: 3000, dvi: "Viên bi chỉ lăn thẳng: vuốt một hướng, bi lăn tới khi đụng đá và tô mọi ô đi qua. Tô kín MỌI ô của mê cung để thắng! 12 level (level 12 là thử thách không ai qua nổi), càng ít lần lăn càng nhiều điểm!", den: "The marble only rolls in straight lines: swipe a direction, it rolls until it hits a rock and paints every tile on the way. Paint EVERY tile of the maze to win! 12 levels (level 12 is a challenge nobody clears) — fewer rolls, more points!" },
  "cham-nguoc": { vi: "Chạm Theo Chiều Ngược", en: "Reverse Tap", max: 3000, dvi: "Ô nào sáng, chạm ô đối diện qua tâm! Đề cam “đảo luật” thì chạm cùng ô. 10 level (level 10 là thử thách không ai qua nổi), 3 mạng, chuỗi đúng thành combo — nhanh tay mà vẫn phải kiềm chế!", den: "Whichever tile lights up, tap the opposite one through the center! Orange “flip” cues mean tap the same tile. 10 levels (level 10 is a challenge nobody clears), 3 lives, streaks build combos — fast hands and self-control!" },
  "giu-cham": { vi: "Giữ Chấm Trong Đường Hẹp", en: "Dot in the Lane", max: 2100, dvi: "Kéo ngón tay đưa chấm sáng đi dọc đường hẹp uốn lượn, không được chạm thành! 12 level (level 12 là thử thách không ai qua nổi), điểm kiểm tra, sao, chướng ngại trượt, thành khép mở — đi nhanh và sát giữa đường để được nhiều điểm!", den: "Drag your finger to guide a glowing dot along a winding narrow lane without touching the walls! 12 levels (level 12 is a challenge nobody clears), checkpoints, stars, sliding obstacles and closing walls — go fast and stay near the middle for more points!" },
  "cat-doi-lien-hoan": { vi: "Cắt Đôi Liên Hoàn", en: "Chain Halves", max: 3000, dvi: "Kéo ngón tay đặt lưỡi dao, nhả tay để cắt miếng bánh ĐÚNG GIỮA — nửa to giữ lại, phóng lên thành miếng kế tiếp, cắt liên hoàn nhiều nhát! 10 level (level 10 là thử thách không ai qua nổi), 3 mạng, combo — canh thật chuẩn, lệch là mất mạng!", den: "Drag to place the blade and release to cut the cake dead center — the bigger half is kept and grows into the next piece, chain after chain! 10 levels (level 10 is a challenge nobody clears), 3 lives, combos — aim true, big misses cost lives!" },
  "tha-bong": { vi: "Thả Bóng Vào Lỗ", en: "Moving Hole Drop", max: 3000, dvi: "Bóng lơ lửng ở trên, các lỗ ở dưới chạy mãi: giữ + kéo ngang để canh, nhả tay đúng lúc để bóng rơi trúng lỗ. Combo, lỗ vàng nhỏ, thanh chắn và gió! 12 level (level 12 là thử thách không ai qua nổi), mỗi ván 10 bóng.", den: "The ball hovers above while the holes below keep moving: hold and drag to aim, release at the right moment to drop it in. Combos, tiny gold holes, moving bars and wind! 12 levels (level 12 is a challenge nobody clears), 10 balls a round." },
  "thoi-bong": { vi: "Thổi Bóng Bay Sắp Nổ", en: "Balloon Pop Luck", max: 3000, dvi: "Giữ tay để thổi bóng to dần, thả tay đúng lúc để chốt điểm trước khi bóng nổ. Bóng rung, đỏ mặt, kêu cót két là sắp nổ! 12 level (level 12 là thử thách không ai qua nổi), bóng sao điểm ×2, combo khi chốt sát nút!", den: "Hold to inflate the balloon, release at the right moment to bank points before it pops. A shaking, red, creaking balloon is about to burst! 12 levels (level 12 is a challenge nobody clears), star balloons worth ×2, combos for close calls!" },
  "xep-chong": { vi: "Xếp Chồng Thăng Bằng", en: "Balance Stack", max: 3000, dvi: "Thả các khối hình lạ (bánh, mèo, sao, trứng, gỗ) lên nhau cho tháp cao nhất mà không đổ — vật lý thật, chạm để thả, ↻ để xoay. 12 level (level 12 là thử thách không ai qua nổi), có gió, bàn lắc ở level cao!", den: "Drop odd-shaped blocks (cakes, cats, stars, eggs, wood) on top of each other for the tallest tower that doesn't fall — real physics, tap to drop, ↻ to rotate. 12 levels (level 12 is a challenge nobody clears), with wind and a rocking table at high levels!" },
  "bi-duong-hep": { vi: "Bi Lăn Trên Đường Hẹp", en: "Narrow Path Roller", max: 2000, dvi: "Viên bi tự lăn trên con đường hẹp lơ lửng: kéo ngón tay để lái, chạm để nhảy qua khe, ra khỏi mép là rơi. Nhặt đá quý và tới cổng đích! 10 level (level 10 là thử thách không ai qua nổi), đường xa càng hẹp, càng nhanh.", den: "The marble rolls on its own along a narrow floating path: drag to steer, tap to jump over gaps, slip off the edge and you fall. Grab gems and reach the finish gate! 10 levels (level 10 is a challenge nobody clears) — the farther, the narrower and faster." },
  "bi-me-cung": { vi: "Bi Trượt Mê Cung", en: "Marble Slide Maze", max: 3000, dvi: "Viên bi chỉ lăn thẳng: vuốt một hướng, bi lăn tới khi đụng tường, lăn qua hố đen là thắng. 12 level + lên level, ăn đủ 3 sao và đi ít lần lăn nhất để được nhiều điểm!", den: "The marble only rolls in straight lines: swipe a direction, it rolls until it hits a wall, roll over the black hole to win. 12 levels plus level-ups — grab 3 stars with the fewest rolls for more points!" },
  "sep-di-ngang": { vi: "Sếp Đi Ngang", en: "Boss Walking By", max: 3000, dvi: "Ngồi bàn làm việc mà lén chơi cho sướng, thấy sếp đi ngang thì kịp quay lại làm việc! 12 level (level 12 là thử thách không ai qua nổi), 3 điểm tin cậy, 4 loại chơi — lén lút mà tỉnh táo!", den: "Sit at your desk and slack off, but get back to work before the boss walks by! 12 levels (level 12 is a challenge nobody clears), 3 trust points, 4 modes — sneaky but alert!" },
  "chia-ruong": { vi: "Chia Ruộng", en: "Field Split", max: 8000, dvi: "Chia mảnh ruộng thành các vùng liền nhau, mỗi vùng đúng số ô quy định: kéo ngón tay qua các ô để vẽ. 3 độ khó + lên level, phủ kín ruộng càng nhanh càng nhiều điểm!", den: "Split the field into connected regions, each with exactly the given number of cells: drag across cells to draw. 3 difficulty levels plus level-ups — fill the field fast for more points!" },
  "chua-hoc-ba": { vi: "Chùa Học Bá Online", en: "Study Temple Online", max: 3000, dvi: "Thắp hương cầu thi, xin quẻ học tập mỗi ngày và gõ mõ tích công đức. Muốn lời cầu linh thì phải dâng lễ: trả lời đúng một câu ôn bài!", den: "Light incense for exams, draw a study fortune every day and tap the wooden fish. To have your wish answered, make an offering: answer a study question!" },
  "sudoku-chu-so": { vi: "Sudoku Đêm", en: "Night Sudoku", max: 3500, dvi: "Sudoku điền số 1–9: mỗi hàng, cột, hộp không trùng số. 3 độ khó, mỗi đề chỉ có một đáp án, ngày nào cũng có đề mới!", den: "Classic Sudoku: no repeated number in any row, column or box. 3 difficulty levels, exactly one answer per puzzle, a new puzzle every day!" },
  "san-chu-an": { vi: "Săn Chữ Ẩn", en: "Word Hunt", max: 5000, dvi: "Ô chữ tìm từ: kéo ngón tay qua hàng chữ thẳng để khoanh từ tiếng Anh trong danh sách, kèm nghĩa tiếng Việt. 3 độ khó, ngày nào cũng có ô chữ mới!", den: "Word search: drag along a straight line of letters to circle the listed English words, with Vietnamese meanings. 3 difficulty levels and a new puzzle every day!" },
  "truot-so-nam-cham": { vi: "Trượt Số Nam Châm", en: "Magnetic Number Slide", max: 10000, dvi: "Xếp số trượt kiểu nam châm: chạm một ô cùng hàng/cột với ô trống, cả dãy trượt theo. Tự nhập số hàng và số cột, ván nào cũng giải được!", den: "Magnetic sliding number puzzle: tap a tile in the gap's row or column and the whole line slides. Type your own rows and columns!" },
  "tim-doi-the": { vi: "Tìm Đôi Thẻ", en: "Match Pairs", max: 6000, dvi: "Thẻ xếp chồng nhiều tầng: chạm một thẻ không bị đè rồi chạm thẻ giống nó, cả đôi biến mất. 3 độ khó, dọn sạch bàn càng nhanh càng nhiều điểm!", den: "Stacked tiles: tap an uncovered tile, then its match, and the pair vanishes. 3 difficulty levels — clear the board fast for more points!" },
  "bat-ke-noi-doi": { vi: "Bắt Kẻ Nói Dối", en: "Fallacy Hunter", max: 6000, dvi: "Đọc đoạn quảng cáo hay bình luận rồi chỉ ra lỗi lập luận: đánh tráo khái niệm, gán ghép, công kích cá nhân… Có giải thích sau mỗi câu!", den: "Read an ad or comment and spot the flawed reasoning: switching meanings, false links, personal attacks… with an explanation after every answer!" },
  "hoi-xoay-dap-xoay": { vi: "Hỏi Xoáy Đáp Xoay", en: "Twist Trap Quiz", max: 6000, dvi: "Câu đố mẹo và nghịch lý: một cân bông và một cân sắt, cái nào nặng hơn? Tỉ lệ sai cao, gửi bạn bè để bẫy!", den: "Trick questions and paradoxes: a kilo of cotton or a kilo of iron, which is heavier? High miss rate, send them to friends to trap them!" },
  "noi-doi": { vi: "Nối Đôi", en: "Link Pairs", max: 6500, dvi: "Chạm hai thẻ giống nhau, nối được bằng đường tối đa 2 chỗ rẽ qua ô trống thì cả đôi biến mất. 3 độ khó, dọn sạch bàn càng nhanh càng nhiều điểm!", den: "Tap two matching tiles; link them with a path of at most 2 turns through empty cells and the pair vanishes. 3 difficulty levels — clear the board fast for more points!" },
  "ghep-ba-the": { vi: "Ghép Ba Thẻ", en: "Triple Tiles", max: 8000, dvi: "Thẻ xếp chồng nhiều tầng: chạm thẻ không bị đè để cho vào khay, đủ 3 thẻ giống nhau thì biến mất. Khay đầy 7 ô là thua!", den: "Stacked tiles: tap an uncovered tile to drop it in the tray, 3 matching tiles vanish. A full 7-slot tray ends the game!" },
  "xay-cau-tre": { vi: "Xây Cầu Tre", en: "Bamboo Bridge", max: 3000, dvi: "Dùng số cây tre giới hạn để xây cầu qua kênh. Người, xe đạp, xe máy, xe bò lần lượt đi qua. Cầu của bạn có trụ nổi không?", den: "Use a limited number of bamboo poles to build a bridge across the canal. A walker, bicycle, motorbike and ox cart cross in turn. Will your bridge hold?" },
  "song-sot-cuoi-thang": { vi: "Sống Sót Đến Cuối Tháng", en: "Survive to Payday", max: 5000, dvi: "Bạn có 8 triệu lương và phải sống đủ 30 ngày. Mỗi ngày một tình huống: rủ đi lẩu, xe hỏng, sale 11/11… Chọn Có hay Không?", den: "You have an 8M salary and must last 30 days. Each day a new situation: hotpot invite, broken bike, 11/11 sale… YES or NO?" },
  "shipper-sieu-toc": { vi: "Shipper Siêu Tốc", en: "Speedy Shipper", max: 3000, dvi: "Nhận 5 đơn hàng trên bản đồ, vẽ lộ trình giao hết nhanh nhất. Có đơn gấp, đồ nóng, khách hủy phút chót. Bạn đạt bao nhiêu % lộ trình tối ưu?", den: "Take 5 orders on the map and plan the fastest delivery route. Urgent orders, hot food, last-minute cancellations. How close to optimal can you get?" },
  "ne-o-ga": { vi: "Né Ổ Gà Mùa Mưa", en: "Dodge the Potholes", max: 6000, dvi: "Chạy xe máy trên đường ngập mùa mưa: vuốt để né ổ gà, nắp cống, xe tạt nước, nhặt áo mưa và bánh mì. Bạn chạy được bao xa?", den: "Ride a motorbike down a flooded street: swipe to dodge potholes, manholes and splashing cars, grab raincoats and bread. How far can you go?" },
  "noi-mot-net": { vi: "Nối Một Nét", en: "One Line Link", max: 99, dvi: "Vẽ một nét liền đi qua tất cả các đoạn nối giữa các điểm, không nhấc tay và không đi lại đường cũ. Bạn giải được bao nhiêu màn?", den: "Draw one continuous line through every link between the dots. No lifting, no retracing. How many puzzles can you solve?" },
  "mat-tinh-khong": { vi: "Mắt Tinh Không?", en: "Sharp Eyes?", max: 99, dvi: "Lưới ô cùng màu, có 1 ô hơi khác màu. Tìm và chạm vào nó. Mỗi cấp ô khác càng mờ. Mắt bạn đạt cấp mấy?", den: "A grid of same-coloured tiles with one slightly different. Find it! Every level gets fainter. What level can your eyes reach?" },
  "cat-banh-chung": { vi: "Cắt Bánh Chưng", en: "Slice It Even", max: 5000, dvi: "Vuốt một đường để cắt bánh chưng thành hai phần bằng nhau nhất. Game hiện tỉ lệ 49,8% / 50,2%. Bạn cắt đều cỡ nào?", den: "Swipe one line to cut the treat into two perfectly equal pieces. The game shows the exact split. How even can you cut?" },
  "ve-mot-net": { vi: "Vẽ Một Nét", en: "One Stroke", max: 1000, dvi: "Vẽ hình tròn hoàn hảo nhất bằng một nét tay, game chấm độ tròn theo %. Bạn vẽ được bao nhiêu?", den: "Draw the roundest circle you can in one stroke. The game scores it in %. How close can you get?" },
  "bao-nhieu-giay": { vi: "Bao Nhiêu Giây?", en: "How Many Seconds?", max: 5000, dvi: "Bấm bắt đầu, đồng hồ biến mất, rồi bấm dừng khi nghĩ đã đúng 10 giây. Bạn lệch bao nhiêu?", den: "Tap start, the clock vanishes, then tap stop when you think exactly 10 seconds have passed. How close can you get?" },
  "me-cung-truyen-tay": { vi: "Mê Cung Truyền Tay", en: "Maze Pass-Along", max: 1000, dvi: "Tự vẽ mê cung rồi gửi cho bạn bè thoát. Hôm nay cả nước cùng một mê cung!", den: "Draw your own maze and send it to friends. Everyone gets the same maze today!" },
  "xin-nghi": { vi: "Sếp Ơi Em Xin Nghỉ", en: "Boss, I Need a Day Off", max: 100, dvi: "Nghĩ lý do xin nghỉ thật 'thuyết phục' để qua mặt sếp. Sếp có duyệt không?", den: "Come up with a convincing excuse for a day off. Will the boss approve?" }
};
const SCORE_GAMES = { "dap-deadline": { max: 5000 }, "cozy-wings": { max: 5000 }, ...POP_GAMES, ...Object.fromEntries(Object.entries(COZY_NEW).map(([k, v]) => [k, { max: v.max }])) };   // cozy-wings = Cánh Nhỏ Phiêu Lưu
const nickOk = n => /^[\p{L}\p{N} _.\-]{2,16}$/u.test(n) && !/https?|www\.|\.(com|net|org|vn|io)\b|@/i.test(n);

/* Chỉ ghi khi người chơi chủ động bấm "Khoe điểm". */
route("POST", /^\/api\/scores$/, async ({ body, ip }) => {
  const g = SCORE_GAMES[body.game], score = body.score;
  if (!g || !Number.isInteger(score) || score < 1 || score > g.max) return out(400, { error: "bad_input" });
  const nick = String(body.nick || "").trim().replace(/\s+/g, " ");
  if (g.kids ? !kidNickOk(nick) : !nickOk(nick)) return out(400, { error: "bad_nick" });
  if (await limited("sc:" + ipHash(ip), 6, 3600000)) return out(429, { error: "slow_down" });
  const pro = !!(await passFromToken(body.pass));   // huy hiệu Night Pass: máy chủ tự kiểm tra, không lưu token
  await db.query("insert into scores(game, nick, score, day, pro) values ($1, $2, $3, (now() at time zone $4)::date, $5)", [body.game, nick, score, TZ, pro]);
  return out(200, { ok: true });
});
route("GET", /^\/api\/scores$/, async ({ query }) => {
  const game = query.get("game"), period = query.get("period") || "week";
  if (!SCORE_GAMES[game] || !["day", "week", "all"].includes(period)) return out(400, { error: "bad_input" });
  const limit = Math.min(30, Math.max(3, parseInt(query.get("limit") || "10", 10) || 10));
  const today = "(now() at time zone $2)::date", cond = period === "day" ? `day = ${today}` : period === "week" ? `day >= ${today} - 6` : "$2::text is not null";
  const { rows } = await db.query(
    `select nick, max(score) as score, max(day) as day, bool_or(pro) as pro from scores where game = $1 and ${cond}
     group by nick order by score desc, min(created_at) asc limit $3`, [game, TZ, limit]);
  return out(200, { game, period, rows: rows.map((r, i) => ({ rank: i + 1, nick: r.nick, score: r.score, pro: !!r.pro, day: String(r.day instanceof Date ? r.day.toISOString() : r.day).slice(0, 10) })) });
});

/* Chơi hộ: 1) chủ nhân tạo  2) người chơi hộ nhận (chỉ 1 lần)  3) người chơi hộ gửi kết quả đã mã hoá  4) chủ nhân lấy rồi xác nhận → xoá */
route("POST", /^\/api\/relay$/, async ({ body, ip }) => {
  if (!new RegExp("^" + RID + "$").test(String(body.id)) || !HEX64.test(String(body.owner))) return out(400, { error: "bad_input" });
  const game = /^[a-z0-9-]{1,40}$/.test(String(body.game || "")) ? String(body.game) : null, st = /^[A-Za-z0-9_-]{0,4000}$/.test(String(body.st || "")) ? String(body.st || "") : "";
  if (await limited("rl:" + ipHash(ip), 8, 3600000)) return out(429, { error: "slow_down" });
  let r, short = !!game;
  try { r = await db.query("insert into relays(id, owner_hash, expires_at, game, st) values ($1, $2, now() + interval '24 hours', $3, $4) on conflict do nothing", [body.id, body.owner, game, st || null]); }
  catch (e) { if (!noTable(e)) throw e; short = false; r = await db.query("insert into relays(id, owner_hash, expires_at) values ($1, $2, now() + interval '24 hours') on conflict do nothing", [body.id, body.owner]); }   // chưa chạy migration 011 → client dùng link dài như cũ
  return r.rowCount ? out(200, { ok: true, ttlHours: 24, short }) : out(409, { error: "exists" });
});
// Trang /h/<mã> hỏi: link còn dùng được không, game nào, tiến trình (đã mã hoá) của người nhờ. Chỉ trả khi chưa ai nhận.
route("GET", new RegExp("^/api/relay/(" + RID + ")/info$"), async ({ m }) => {
  let r; try { ({ rows: [r] } = await db.query("select state, game, st, expires_at from relays where id = $1", [m[1]])); } catch (e) { if (!noTable(e)) throw e; return out(404, { error: "gone" }); }
  if (!r || ms(r.expires_at) < Date.now()) return out(404, { error: "gone" });
  return out(200, r.state === "open" && r.game ? { state: "open", game: r.game, st: r.st || "" } : { state: r.state });
});
route("POST", new RegExp("^/api/relay/(" + RID + ")/st$"), async ({ m, body }) => {      // chủ nhân cập nhật tiến trình mới nhất khi link chưa ai nhận
  if (typeof body.token !== "string" || body.token.length < 16 || body.token.length > 64 || !/^[A-Za-z0-9_-]{0,4000}$/.test(String(body.st || ""))) return out(400, { error: "bad_input" });
  try { const r = await db.query("update relays set st = $3 where id = $1 and owner_hash = $2 and state = 'open'", [m[1], sha256hex(body.token), body.st || null]); return r.rowCount ? out(200, { ok: true }) : out(403, { error: "forbidden" }); }
  catch (e) { if (!noTable(e)) throw e; return out(503, { error: "migration_required" }); }
});
route("POST", new RegExp("^/api/relay/(" + RID + ")/claim$"), async ({ m, body, ip }) => {
  if (!HEX64.test(String(body.claim))) return out(400, { error: "bad_input" });
  if (await limited("rc:" + ipHash(ip), 30, 3600000)) return out(429, { error: "slow_down" });
  const r = await db.query("update relays set claim_hash = $2, state = 'claimed' where id = $1 and state = 'open' and expires_at > now()", [m[1], body.claim]);
  return r.rowCount ? out(200, { ok: true }) : out(409, { error: "unavailable" });     // đã có người nhận / hết hạn / không tồn tại
});
route("POST", new RegExp("^/api/relay/(" + RID + ")/result$"), async ({ m, body }) => {
  const blob = String(body.blob || "");
  if (!/^[A-Za-z0-9_-]{16,3000}$/.test(blob) || typeof body.token !== "string" || body.token.length < 16 || body.token.length > 64) return out(400, { error: "bad_input" });
  const r = await db.query("update relays set blob = $3, state = 'done' where id = $1 and state = 'claimed' and claim_hash = $2 and expires_at > now()", [m[1], sha256hex(body.token), blob]);
  return r.rowCount ? out(200, { ok: true }) : out(403, { error: "forbidden" });
});
route("GET", new RegExp("^/api/relay/(" + RID + ")$"), async ({ m }) => {
  const { rows: [r] } = await db.query("select state, blob, expires_at from relays where id = $1", [m[1]]);
  if (!r || ms(r.expires_at) < Date.now()) return out(404, { error: "gone" });
  return out(200, { state: r.state, blob: r.state === "done" ? r.blob : null, expiresAt: ms(r.expires_at) });
});
route("POST", new RegExp("^/api/relay/(" + RID + ")/ack$"), async ({ m, body }) => {      // chủ nhân đã nhận → xoá hẳn khỏi máy chủ
  if (typeof body.token !== "string" || body.token.length < 16 || body.token.length > 64) return out(400, { error: "bad_input" });
  const r = await db.query("delete from relays where id = $1 and owner_hash = $2", [m[1], sha256hex(body.token)]);
  return r.rowCount ? out(200, { ok: true }) : out(403, { error: "forbidden" });
});

/* ===== BẢN TRẢ PHÍ CỦA GAME (Night Pass) =====
   Mã chế độ/độ khó/chủ đề/thống kê KHÔNG nằm trong thư mục công khai: chỉ giao khi có token Night Pass còn hạn (hoặc bản dùng thử 1 lượt/ngày). */
const FAIL = new WeakMap();   // headers → lý do từ chối (để trả 401 có reason cho client)
async function passFromToken(tok, ctx) {
  const t = readToken(tok); if (!t) return null;
  const p = await passState(t.u); if (!p.active) return null;
  const v = await deviceVerdict(t, ctx || null); if (v !== "ok") { if (ctx && ctx.h) FAIL.set(ctx.h, v); return null; }
  return p;
}
const authPass = headers => { const tok = bearerOf(headers); return tok ? passFromToken(tok, { ...ctxOf(headers), h: headers }) : Promise.resolve(null); };
const passFail = headers => { const reason = FAIL.get(headers); return reason ? { error: "pass_required", reason, now: Date.now() } : { error: "pass_required" }; };
/* Vé chơi hộ: người có Night Pass cấp một vé ngắn hạn (24 giờ) để bạn bè chơi tiếp đúng chế độ trả phí. Vé KHÔNG phải Night Pass: chỉ mở mã game + thử thách ngày, không có tài khoản, không dùng để đăng ký. */
const mkTicket = () => { const x = Date.now() + 86400000; return "h." + x + "." + hmac("hticket|" + x); };
const okTicket = tok => { const m = /^h\.(\d{13})\.([A-Za-z0-9_-]{43})$/.exec(tok || ""); return !!m && +m[1] > Date.now() && safeEq(m[2], hmac("hticket|" + m[1])); };
const authHelper = headers => { const m = /^Bearer (.+)$/.exec(headers.authorization || ""); return !!m && okTicket(m[1]); };
route("POST", /^\/api\/pro\/ticket$/, async ({ headers }) => {
  if (!(await authPass(headers))) return out(401, passFail(headers));
  return out(200, { ticket: mkTicket() });
});
route("GET", /^\/api\/pro\/dap-deadline\.js$/, async ({ headers, query, ip }) => {
  const pass = await authPass(headers); let trial = false;
  if (!pass && authHelper(headers)) return out(200, require("./pro/dap-deadline").source({ helper: true }), "application/javascript; charset=utf-8");
  if (!pass) {
    if (query.get("trial") !== "1") return out(401, passFail(headers));
    if (await limited("pt:" + ipHash(ip), 1, 86400000)) return out(429, { error: "trial_used" });      // dùng thử: 1 lượt mỗi ngày
    trial = true;
    await db.query("insert into paywall_daily(day, key, n) values ((now() at time zone $1)::date, 'endless:trial', 1) on conflict (day, key) do update set n = paywall_daily.n + 1", [TZ]);
  }
  return out(200, require("./pro/dap-deadline").source({ trial }), "application/javascript; charset=utf-8");
});
/* Chim Bay Học Vui (Pop Play): loại trả phí (Bay đếm sao, Tàu bay phép tính) chỉ giao cho người có Night Pass; dùng thử: chỉ Bay đếm sao, 1 ván/ngày */
route("GET", /^\/api\/pro\/pop-fly\.js$/, async ({ headers, query, ip }) => {
  const pass = await authPass(headers); let trial = false;
  if (!pass && authHelper(headers)) return out(200, require("./pro/pop-fly").source({ helper: true }), "application/javascript; charset=utf-8");   // vé tạm của người chơi hộ
  if (!pass) {
    if (query.get("trial") !== "1") return out(401, passFail(headers));
    if (await limited("pft:" + ipHash(ip), 1, 86400000)) return out(429, { error: "trial_used" });
    trial = true;
    await db.query("insert into paywall_daily(day, key, n) values ((now() at time zone $1)::date, 'fly_stars:trial', 1) on conflict (day, key) do update set n = paywall_daily.n + 1", [TZ]);
  }
  return out(200, require("./pro/pop-fly").source({ trial }), "application/javascript; charset=utf-8");
});
/* Bé Đấu Bố Mẹ (Pop Play): 4 giao diện Night Pass mỗi loại câu hỏi (20 giao diện); dùng thử 1 ván/ngày */
route("GET", /^\/api\/pro\/be-dau-bo-me\.js$/, async ({ headers, query, ip }) => {
  const pass = await authPass(headers); let trial = false;
  if (!pass && authHelper(headers)) return out(200, require("./pro/be-dau-bo-me").source({ helper: true }) + require("./pro/_premium").code, "application/javascript; charset=utf-8");
  if (!pass) {
    if (query.get("trial") !== "1") return out(401, passFail(headers));
    if (await limited("bdt:" + ipHash(ip), 1, 86400000)) return out(429, { error: "trial_used" });
    trial = true;
    await db.query("insert into paywall_daily(day, key, n) values ((now() at time zone $1)::date, 'duel_skin:trial', 1) on conflict (day, key) do update set n = paywall_daily.n + 1", [TZ]);
  }
  return out(200, require("./pro/be-dau-bo-me").source({ trial }) + require("./pro/_premium").code, "application/javascript; charset=utf-8");
});
/* Làng Của Bé (Pop Play): 4 giao diện Night Pass mỗi khu (12 giao diện); dùng thử 1 bài/ngày; vé tạm cho người chơi hộ */
route("GET", /^\/api\/pro\/lang-cua-be\.js$/, async ({ headers, query, ip }) => {
  const pass = await authPass(headers); let trial = false;
  if (!pass && authHelper(headers)) return out(200, require("./pro/lang-cua-be").source({ helper: true }) + require("./pro/_premium").code, "application/javascript; charset=utf-8");
  if (!pass) {
    if (query.get("trial") !== "1") return out(401, passFail(headers));
    if (await limited("lbt:" + ipHash(ip), 1, 86400000)) return out(429, { error: "trial_used" });
    trial = true;
    await db.query("insert into paywall_daily(day, key, n) values ((now() at time zone $1)::date, 'village_skin:trial', 1) on conflict (day, key) do update set n = paywall_daily.n + 1", [TZ]);
  }
  return out(200, require("./pro/lang-cua-be").source({ trial }) + require("./pro/_premium").code, "application/javascript; charset=utf-8");
});
/* Hai game lớn của Pop Play (Nhà Của Bi, Quán Cáo Cam): 2 giao diện Night Pass mỗi game (shared/worldkit/world-pass.js); dùng thử 1 lần/ngày, vé tạm cho người chơi hộ */
for (const wid of ["nuoi-thu-tieng-viet", "tiem-nuoc-ep-tieng-anh"]) route("GET", new RegExp("^/api/pro/" + wid + "\\.js$"), async ({ headers, query, ip }) => {
  const pass = await authPass(headers); let trial = false, js = "application/javascript; charset=utf-8";
  if (!pass && authHelper(headers)) return out(200, require("./pro/" + wid).source({ helper: true }), js);
  if (!pass) {
    if (query.get("trial") !== "1") return out(401, passFail(headers));
    if (await limited("wp:" + wid + ":" + ipHash(ip), 1, 86400000)) return out(429, { error: "trial_used" });
    trial = true;
    await db.query("insert into paywall_daily(day, key, n) values ((now() at time zone $1)::date, $2, 1) on conflict (day, key) do update set n = paywall_daily.n + 1", [TZ, wid + "_theme:trial"]);
  }
  return out(200, require("./pro/" + wid).source({ trial }), js);
});
/* Cánh Nhỏ Phiêu Lưu (Cozy Play): 4 giao diện đẹp mỗi chuyến bay chỉ giao cho người có Night Pass; dùng thử: 1 ván/ngày */
route("GET", /^\/api\/pro\/cozy-wings\.js$/, async ({ headers, query, ip }) => {
  const pass = await authPass(headers); let trial = false;
  if (!pass && authHelper(headers)) return out(200, require("./pro/cozy-wings").source({ helper: true }), "application/javascript; charset=utf-8");   // vé tạm của người thách đấu / chơi hộ
  if (!pass) {
    if (query.get("trial") !== "1") return out(401, passFail(headers));
    if (await limited("cwt:" + ipHash(ip), 1, 86400000)) return out(429, { error: "trial_used" });
    trial = true;
    await db.query("insert into paywall_daily(day, key, n) values ((now() at time zone $1)::date, 'wing_skin:trial', 1) on conflict (day, key) do update set n = paywall_daily.n + 1", [TZ]);
  }
  return out(200, require("./pro/cozy-wings").source({ trial }), "application/javascript; charset=utf-8");
});
/* Link thách đấu / thử thách ngày của các game: trả trang có thẻ xem trước (Open Graph) để Zalo, Messenger, Facebook hiện hình + điểm,
   rồi người thật được chuyển ngay vào game. Mọi giá trị đều được kiểm tra và escape (không tin dữ liệu trên link). */
const escHtml = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const b64json = v => { try { return JSON.parse(Buffer.from(String(v || ""), "base64url").toString("utf8")); } catch (e) { return null; } };
const reqOrigin = headers => { const host = headers["x-forwarded-host"] || headers.host || "", proto = headers["x-forwarded-proto"] || (/^localhost|^127\./.test(host) ? "http" : "https"); return proto + "://" + host; };
function ogPage({ en, title, desc, image, target, site }) {
  return '<!doctype html><html lang="' + (en ? "en" : "vi") + '"><head><meta charset="utf-8"><title>' + escHtml(title) + '</title><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="' + escHtml(site) + '"><meta property="og:title" content="' + escHtml(title) + '"><meta property="og:description" content="' + escHtml(desc) + '">' +
    '<meta property="og:image" content="' + escHtml(image) + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">' +
    '<meta name="twitter:title" content="' + escHtml(title) + '"><meta name="twitter:description" content="' + escHtml(desc) + '"><meta name="twitter:image" content="' + escHtml(image) + '">' +
    '<meta http-equiv="refresh" content="0;url=' + escHtml(target) + '"></head><body><script>location.replace(' + JSON.stringify(target).replace(/</g, "\\u003c") + ')</script><a href="' + escHtml(target) + '">' + escHtml(title) + '</a></body></html>';
}
const CW_TYPES = { bee: ["Ong Mật Về Tổ", "Honey Bee Home"], fish: ["Cá Chuồn Vượt Sóng", "Flying Fish"], lantern: ["Đèn Lồng Trung Thu", "Mid-Autumn Lantern"], kite: ["Diều Giấy", "Paper Kite"], bug: ["Bọ Rùa Phiêu Lưu", "Ladybug Adventure"], dep: ["Né Dép", "Slipper Dash"] };
const CW_DIFFS = { easy: ["Dễ", "Easy"], mid: ["Vừa", "Medium"], hard: ["Khó", "Hard"] };
route("GET", /^\/api\/share\/cozy-wings$/, async ({ query, headers }) => {
  const en = query.get("l") === "en", L = en ? 1 : 0, o = b64json(query.get("ch"));
  const okCh = o && Number.isInteger(o.s) && o.s >= 0 && o.s < 1e5 && CW_TYPES[o.t] && CW_DIFFS[o.d];
  const daily = query.get("d") === "1", dn = /^\d{1,4}$/.test(query.get("n") || "") ? query.get("n") : "", ds = /^\d{1,5}$/.test(query.get("s") || "") ? query.get("s") : "";
  const origin = reqOrigin(headers); let title, desc, img, go;
  if (daily) {
    title = en ? "📅 Daily flight #" + dn + (ds ? " — " + ds + " points, can you beat it?" : " — how far can you fly?") : "📅 Thử thách hôm nay #" + dn + (ds ? " — " + ds + " điểm, bạn vượt được không?" : " — bạn bay được bao xa?");
    desc = en ? "Everyone flies the same course today. Tap to fly!" : "Hôm nay ai cũng bay cùng một chặng. Chạm là bay, thử ngay!"; img = "daily"; go = "#daily";
  } else if (okCh) {
    title = en ? "⚔ You're challenged to beat " + o.s + " points!" : "⚔ Bạn bị thách vượt " + o.s + " điểm!";
    desc = CW_TYPES[o.t][L] + " · " + CW_DIFFS[o.d][L] + (en ? ". Little Wings: tap to fly, try it now!" : ". Cánh Nhỏ Phiêu Lưu: chạm là bay, thử ngay!"); img = o.t; go = "#ch=" + String(query.get("ch")).replace(/[^\w-]/g, "");
  } else { title = en ? "Little Wings" : "Cánh Nhỏ Phiêu Lưu"; desc = en ? "Five little flights, one tap each. Try it!" : "Năm chuyến bay nhỏ, mỗi chuyến một cách chơi. Chạm là bay!"; img = "bee"; go = ""; }
  return out(200, ogPage({ en, title, desc, image: origin + "/cozyplay/games/cozy-wings/og/" + img + ".png", target: "/cozyplay/games/cozy-wings/index.html" + go, site: "Cozy Play" }), "text/html; charset=utf-8");
});
const DD_PACKS = { deadline: ["Đập Deadline", "Smash the Deadline"], animals: ["Đập Thú quậy", "Smash the Critters"], lover: ["Đập Chuyện giận", "Smash the Grudges"] };
route("GET", /^\/api\/share\/dap-deadline$/, async ({ query, headers }) => {
  const en = query.get("l") === "en", L = en ? 1 : 0, o = b64json(query.get("ch")), origin = reqOrigin(headers);
  const ok = o && Number.isInteger(o.s) && o.s >= 0 && o.s < 1e5 && DD_PACKS[o.p || "deadline"]; let title, desc, img = "deadline", go = "";
  if (ok) { const p = o.p || "deadline", c = Number.isInteger(o.c) && o.c >= 0 && o.c < 1e4 ? o.c : 0; img = p;
    title = en ? "⚔ You're challenged to beat " + o.s + " points!" : "⚔ Bạn bị thách vượt " + o.s + " điểm!";
    desc = DD_PACKS[p][L] + (c ? (en ? " · best combo ×" : " · combo cao nhất ×") + c : "") + (en ? ". 45 seconds, how fast can you smash?" : ". 45 giây, bạn đập nhanh cỡ nào?"); go = "#ch=" + String(query.get("ch")).replace(/[^\w-]/g, ""); }
  else { title = en ? "Smash the Deadline" : "Đập Deadline"; desc = en ? "Smash every deadline in 45 seconds!" : "Đập hết deadline trong 45 giây!"; }
  return out(200, ogPage({ en, title, desc, image: origin + "/cozyplay/games/dap-deadline/og/" + img + ".png", target: "/cozyplay/games/dap-deadline/index.html" + go, site: "Cozy Play" }), "text/html; charset=utf-8");
});
route("GET", /^\/api\/share\/pop-fly$/, async ({ query, headers }) => {
  const en = query.get("l") === "en", origin = reqOrigin(headers), dn = /^\d{1,4}$/.test(query.get("n") || "") ? query.get("n") : "", ds = /^\d{1,5}$/.test(query.get("s") || "") ? query.get("s") : "", daily = query.get("d") === "1";
  const title = daily ? (en ? "📚 Today's lesson #" + dn + (ds ? " — " + ds + " points" : "") : "📚 Bài học hôm nay #" + dn + (ds ? " — " + ds + " điểm" : "")) : (en ? "Fly & Learn" : "Chim Bay Học Vui");
  const desc = en ? "Fly through the right letter, count the stars, solve quick sums. A gentle learning game for kids." : "Bay qua đúng chữ, đếm sao, tính nhanh. Trò chơi học vui nhẹ nhàng cho bé.";
  return out(200, ogPage({ en, title, desc, image: origin + "/popplay/games/pop-fly/og/" + (daily ? "daily" : "home") + ".png", target: "/popplay/games/pop-fly/index.html" + (daily ? "#daily" : ""), site: "Pop Play" }), "text/html; charset=utf-8");
});
/* Bé Đấu Bố Mẹ + Làng Của Bé (Pop Play): link xem trước (Open Graph) khi gửi thách đấu / bài hôm nay cho nhà khác */
const BD_TYPES = [["Tính nhanh", "Quick Math"], ["Tìm chữ", "Find the Letter"], ["Đếm đếm", "Count It"], ["Số to số nhỏ", "Big or Small"], ["Dãy số bí ẩn", "Number Pattern"]];
const BD_OPP = [["Bố", "Dad"], ["Mẹ", "Mom"], ["Ông", "Grandpa"], ["Bà", "Grandma"], ["Anh chị", "Sibling"]];
const LC_ZONES = [["Bưu Điện Chữ Cái", "Letter Post Office"], ["Nông Trại Số", "Number Farm"], ["Chợ Phép Tính", "Math Market"]];
const intIn = (v, a, z) => Number.isInteger(v) && v >= a && v <= z;
route("GET", /^\/api\/share\/be-dau-bo-me$/, async ({ query, headers }) => {
  const en = query.get("l") === "en", L = en ? 1 : 0, o = b64json(query.get("ch")), origin = reqOrigin(headers);
  const okCh = o && intIn(o.t, 0, 4) && intIn(o.lv, 1, 4) && intIn(o.s, 0, 4294967295) && intIn(o.k, 0, 10) && intIn(o.p, 0, 10) && intIn(o.o, 0, 4);
  const daily = query.get("d") === "1", dn = /^\d{1,4}$/.test(query.get("n") || "") ? query.get("n") : "", ds = /^\d{1,3}$/.test(query.get("s") || "") ? query.get("s") : "";
  let title, desc, img = "home", go = "";
  if (daily) { title = en ? "📅 Today's match #" + dn + (ds ? " — kid scored " + ds : "") : "📅 Trận hôm nay #" + dn + (ds ? " — bé được " + ds + " điểm" : ""); desc = en ? "Same questions for every family today. Can your kid beat the grown-up?" : "Hôm nay mọi nhà cùng bộ câu hỏi. Bé nhà bạn có thắng được bố mẹ không?"; img = "daily"; go = "#daily"; }
  else if (okCh) { const opp = BD_OPP[o.o][L];
    title = en ? "⚔ Kid " + o.k + " – " + o.p + " " + opp + "! Dare to play?" : "⚔ Bé " + o.k + " – " + o.p + " " + opp + "! Nhà bạn dám đấu không?";
    desc = BD_TYPES[o.t][L] + (en ? ". Same questions, two players on one phone." : ". Cùng bộ câu hỏi, hai người chơi chung một điện thoại."); img = "ch"; go = "#ch=" + String(query.get("ch")).replace(/[^\w-]/g, ""); }
  else { title = en ? "Kid vs Parent" : "Bé Đấu Bố Mẹ"; desc = en ? "Two players, one phone. First to tap the right answer wins. Kids often win!" : "Hai người chơi chung một điện thoại. Ai chạm đúng trước thì thắng. Bé hay thắng lắm!"; }
  return out(200, ogPage({ en, title, desc, image: origin + "/popplay/games/be-dau-bo-me/og/" + img + ".png", target: "/popplay/games/be-dau-bo-me/index.html" + go, site: "Pop Play" }), "text/html; charset=utf-8");
});
route("GET", /^\/api\/share\/lang-cua-be$/, async ({ query, headers }) => {
  const en = query.get("l") === "en", L = en ? 1 : 0, o = b64json(query.get("ch")), origin = reqOrigin(headers);
  const okCh = o && intIn(o.z, 0, 2) && intIn(o.lv, 1, 3) && intIn(o.s, 0, 4294967295) && intIn(o.sc, 0, 60) && intIn(o.st, 1, 3);
  const daily = query.get("d") === "1", dn = /^\d{1,4}$/.test(query.get("n") || "") ? query.get("n") : "", ds = /^\d{1,3}$/.test(query.get("s") || "") ? query.get("s") : "";
  let title, desc, img = "home", go = "";
  if (daily) { title = en ? "📅 Today's lesson #" + dn + (ds ? " — " + ds + " points" : "") : "📅 Bài học hôm nay #" + dn + (ds ? " — " + ds + " điểm" : ""); desc = en ? "Same lesson for every family today. Build your village!" : "Hôm nay mọi nhà cùng một bài. Cùng xây làng nào!"; img = "daily"; go = "#daily"; }
  else if (okCh) { title = en ? "⚔ " + "⭐".repeat(o.st) + " — can your kid beat " + o.sc + " points?" : "⚔ " + "⭐".repeat(o.st) + " — bé nhà bạn vượt được " + o.sc + " điểm không?";
    desc = LC_ZONES[o.z][L] + (en ? ". Baby's Village: learn letters, numbers and math by building a village." : ". Làng Của Bé: học chữ, số, phép tính bằng cách xây làng."); img = "ch"; go = "#ch=" + String(query.get("ch")).replace(/[^\w-]/g, ""); }
  else { title = en ? "Baby's Village" : "Làng Của Bé"; desc = en ? "Every lesson opens a new house, animal or shop. Build your own village!" : "Mỗi bài học mở thêm một ngôi nhà, con vật hay cửa hàng. Bé tự xây làng của mình!"; }
  return out(200, ogPage({ en, title, desc, image: origin + "/popplay/games/lang-cua-be/og/" + img + ".png", target: "/popplay/games/lang-cua-be/index.html" + go, site: "Pop Play" }), "text/html; charset=utf-8");
});
/* 7 game mới của Pop Play: route Night Pass (giao diện trả phí) + link xem trước thách đấu / hôm nay — dùng chung một khuôn */
const PRO_MODS = {   // require LITERAL (esbuild của Netlify không gộp được require động: require("./pro/" + id) sẽ thiếu file trên production)
  "ten-lua-cua-be": () => require("./pro/ten-lua-cua-be"),
  "be-noi-dung-khong": () => require("./pro/be-noi-dung-khong"),
  "doan-tuoi-nao": () => require("./pro/doan-tuoi-nao"),
  "bo-me-5-giay": () => require("./pro/bo-me-5-giay"),
  "con-vat-an-so": () => require("./pro/con-vat-an-so"),
  "ve-chu-quai-vat": () => require("./pro/ve-chu-quai-vat"),
  "nhay-theo-so": () => require("./pro/nhay-theo-so"),
  "qua-song": () => require("./pro/qua-song"),
  "thap-vong-mau": () => require("./pro/thap-vong-mau"),
  "me-cung-toan": () => require("./pro/me-cung-toan"),
  "doan-quoc-gia": () => require("./pro/doan-quoc-gia"),
  "dau-tu-danh-quai": () => require("./pro/dau-tu-danh-quai"),
  "kham-pha-vu-tru": () => require("./pro/kham-pha-vu-tru"),
  "dau-toan-danh-quai": () => require("./pro/dau-toan-danh-quai"),
  "sudoku-con-vat": () => require("./pro/sudoku-con-vat"),
  "gia-cho-viet": () => require("./pro/gia-cho-viet"),
  "xin-nghi": () => require("./pro/xin-nghi"),
  "doi-doi-2048": () => require("./pro/doi-doi-2048"),
  "ga-me-ban-trung": () => require("./pro/ga-me-ban-trung"),
  "me-cung-truyen-tay": () => require("./pro/me-cung-truyen-tay"),
  "cho-hang-kieu-viet": () => require("./pro/cho-hang-kieu-viet"),
  "xe-ca-phe": () => require("./pro/xe-ca-phe"),
  "duong-ray": () => require("./pro/duong-ray"),
  "ban-bi-khe-hep": () => require("./pro/ban-bi-khe-hep"),
  "bi-phu-het-me-cung": () => require("./pro/bi-phu-het-me-cung"),
  "cham-nguoc": () => require("./pro/cham-nguoc"),
  "giu-cham": () => require("./pro/giu-cham"),
  "cat-doi-lien-hoan": () => require("./pro/cat-doi-lien-hoan"),
  "tha-bong": () => require("./pro/tha-bong"),
  "thoi-bong": () => require("./pro/thoi-bong"),
  "xep-chong": () => require("./pro/xep-chong"),
  "bi-duong-hep": () => require("./pro/bi-duong-hep"),
  "bi-me-cung": () => require("./pro/bi-me-cung"),
  "sep-di-ngang": () => require("./pro/sep-di-ngang"),
  "chia-ruong": () => require("./pro/chia-ruong"),
  "sudoku-chu-so": () => require("./pro/sudoku-chu-so"),
  "san-chu-an": () => require("./pro/san-chu-an"),
  "truot-so-nam-cham": () => require("./pro/truot-so-nam-cham"),
  "tim-doi-the": () => require("./pro/tim-doi-the"),
  "bat-ke-noi-doi": () => require("./pro/bat-ke-noi-doi"),
  "hoi-xoay-dap-xoay": () => require("./pro/hoi-xoay-dap-xoay"),
  "chua-hoc-ba": () => require("./pro/chua-hoc-ba"),
  "noi-doi": () => require("./pro/noi-doi"),
  "ghep-ba-the": () => require("./pro/ghep-ba-the"),
  "xay-cau-tre": () => require("./pro/xay-cau-tre"),
  "song-sot-cuoi-thang": () => require("./pro/song-sot-cuoi-thang"),
  "shipper-sieu-toc": () => require("./pro/shipper-sieu-toc"),
  "ne-o-ga": () => require("./pro/ne-o-ga"),
  "noi-mot-net": () => require("./pro/noi-mot-net"),
  "mat-tinh-khong": () => require("./pro/mat-tinh-khong"),
  "cat-banh-chung": () => require("./pro/cat-banh-chung"),
  "ve-mot-net": () => require("./pro/ve-mot-net"),
  "bao-nhieu-giay": () => require("./pro/bao-nhieu-giay"),
  "ban-co-hieu-toi": () => require("./pro/ban-co-hieu-toi"),
};
const NG_IDS = Object.keys(NEW_GAMES).join("|");
route("GET", new RegExp("^/api/pro/(" + NG_IDS + ")\\.js$"), async ({ m, headers, query, ip }) => {
  const id = m[1], js = "application/javascript; charset=utf-8", mod = () => PRO_MODS[id]();
  const pass = await authPass(headers); let trial = false;
  if (!pass && authHelper(headers)) return out(200, mod().source({ helper: true }) + require("./pro/_premium").code, js);   // vé tạm của người chơi hộ
  if (!pass) {
    if (query.get("trial") !== "1") return out(401, passFail(headers));
    if (await limited("gt:" + id + ":" + ipHash(ip), 1, 86400000)) return out(429, { error: "trial_used" });   // dùng thử: 1 lượt mỗi ngày
    trial = true;
    await db.query("insert into paywall_daily(day, key, n) values ((now() at time zone $1)::date, $2, 1) on conflict (day, key) do update set n = paywall_daily.n + 1", [TZ, id + "_skin:trial"]);
  }
  return out(200, mod().source({ trial }) + require("./pro/_premium").code, js);
});
route("GET", new RegExp("^/api/share/(" + NG_IDS + ")$"), async ({ m, query, headers }) => {
  const id = m[1], g = NEW_GAMES[id], en = query.get("l") === "en", L = en ? 1 : 0, o = b64json(query.get("ch")), origin = reqOrigin(headers), name = g[en ? "en" : "vi"];
  const okCh = o && intIn(o.t, 0, 3) && intIn(o.lv, 1, 8) && intIn(o.s, 0, 4294967295) && intIn(o.sc, 0, g.maxSc || 300);
  const daily = query.get("d") === "1", dn = /^\d{1,4}$/.test(query.get("n") || "") ? query.get("n") : "", ds = /^\d{1,3}$/.test(query.get("s") || "") ? query.get("s") : "";
  let title = name, desc = en ? g.den : g.dvi, img = "home", go = "";
  if (daily) { title = en ? "📅 " + name + " — today #" + dn + (ds ? ": " + ds + " points" : "") : "📅 " + name + " — hôm nay #" + dn + (ds ? ": " + ds + " điểm" : ""); desc = en ? "Same challenge for every family today. Can you beat it?" : "Hôm nay mọi nhà cùng một thử thách. Nhà bạn làm được không?"; img = "daily"; go = "#daily"; }
  else if (okCh) { title = en ? "⚔ " + name + ": " + o.sc + " points! Can you beat it?" : "⚔ " + name + ": " + o.sc + " điểm! Nhà bạn vượt được không?"; desc = g.types[o.t][L] + (en ? ". Same questions, same challenge — try it now!" : ". Cùng một thử thách, thử ngay nào!"); img = "ch"; go = "#ch=" + String(query.get("ch")).replace(/[^\w-]/g, ""); }
  return out(200, ogPage({ en, title, desc, image: origin + "/popplay/games/" + id + "/og/" + img + ".png", target: "/popplay/games/" + id + "/index.html" + go, site: "Pop Play" }), "text/html; charset=utf-8");
});
/* Game mới của Cozy Play: mã Night Pass + trang xem trước chung (thách đấu ?ch=, hôm nay ?d=1) */
const CZ_IDS = Object.keys(COZY_NEW).join("|");
const CZ_PRO_IDS = Object.keys(COZY_NEW).filter(k => !COZY_NEW[k].free).join("|");   // game miễn phí hoàn toàn: không có mã Night Pass
route("GET", new RegExp("^/api/pro/(" + CZ_PRO_IDS + ")\\.js$"), async ({ m, headers, query, ip }) => {
  const id = m[1], js = "application/javascript; charset=utf-8", mod = () => PRO_MODS[id](), pre = () => require("./pro/_premium").code;
  const pass = await authPass(headers); let trial = false;
  if (!pass && authHelper(headers)) return out(200, mod().source({ helper: true }) + pre(), js);
  if (!pass) {
    if (query.get("trial") !== "1") return out(401, passFail(headers));
    if (await limited("gt:" + id + ":" + ipHash(ip), 1, 86400000)) return out(429, { error: "trial_used" });
    trial = true;
    await db.query("insert into paywall_daily(day, key, n) values ((now() at time zone $1)::date, $2, 1) on conflict (day, key) do update set n = paywall_daily.n + 1", [TZ, id + "_skin:trial"]);
  }
  return out(200, mod().source({ trial }) + pre(), js);
});
route("GET", new RegExp("^/api/share/(" + CZ_IDS + ")$"), async ({ m, query, headers }) => {
  const id = m[1], g = COZY_NEW[id], en = query.get("l") === "en", o = b64json(query.get("ch")), origin = reqOrigin(headers), name = g[en ? "en" : "vi"];
  const okCh = o && intIn(o.s, 0, 4294967295) && intIn(o.sc, 0, g.max);
  const daily = query.get("d") === "1", dn = /^\d{1,4}$/.test(query.get("n") || "") ? query.get("n") : "", ds = /^\d{1,3}$/.test(query.get("s") || "") ? query.get("s") : "";
  let title = name, desc = en ? g.den : g.dvi, img = "home", go = "";
  if (daily) { title = en ? "📅 " + name + " — today #" + dn + (ds ? ": " + ds : "") : "📅 " + name + " — hôm nay #" + dn + (ds ? ": " + ds + " điểm" : ""); desc = en ? "Same challenge for everyone today. Can you beat it?" : "Hôm nay ai cũng chơi cùng một đề. Bạn được bao nhiêu?"; img = "daily"; go = "#daily"; }
  else if (okCh && g.quiz) {
    const nm = String(o.n || "").replace(/[^\p{L}\p{N} ._-]/gu, "").trim().slice(0, 14) || "…";
    if (o.r === 1) { title = en ? "🏆 " + nm + " guessed " + o.sc + "/10 about you!" : "🏆 " + nm + " đoán đúng " + o.sc + "/10 câu về bạn!"; desc = en ? "Open the link to add it to your board." : "Mở link để thêm vào bảng xếp hạng của bạn."; }
    else { title = en ? "💬 " + nm + " asks: do you really know me?" : "💬 " + nm + " hỏi: bạn có hiểu mình không?"; desc = en ? "Guess my 10 answers — who knows me best?" : "Đoán 10 câu mình đã chọn — ai hiểu mình nhất nào?"; }
    img = "ch"; go = "#ch=" + String(query.get("ch")).replace(/[^\w-]/g, "");
  }
  else if (okCh) { title = en ? "⚔ " + name + ": " + o.sc + "! Can you beat it?" : "⚔ " + name + ": " + o.sc + " điểm! Bạn vượt được không?"; desc = en ? "Same round, same challenge — try it now!" : "Cùng một đề, thử ngay nào!"; img = "ch"; go = "#ch=" + String(query.get("ch")).replace(/[^\w-]/g, ""); }
  return out(200, ogPage({ en, title, desc, image: origin + "/cozyplay/games/" + id + "/og/" + img + ".png", target: "/cozyplay/games/" + id + "/index.html" + go, site: "Cozy Play" }), "text/html; charset=utf-8");
});
/* Thử thách ngày: hạt giống + mục tiêu do máy chủ quyết định (giờ Việt Nam), chỉ cho người có Night Pass */
route("GET", /^\/api\/pro\/daily$/, async ({ headers }) => {
  if (!(await authPass(headers)) && !authHelper(headers)) return out(401, passFail(headers));
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
  const h = crypto.createHmac("sha256", CFG.tokenSecret).update("daily|dap-deadline|" + day).digest();
  return out(200, { day, seed: h.readUInt32BE(0), goal: [300, 350, 400, 450, 500][h[4] % 5] });
});
/* Đếm lượt xem / bấm vào tính năng bị khóa (ẩn danh, chỉ số tổng hợp theo ngày) */
const PAYWALL_KEYS = new Set(["endless", "daily", "boss", "diff", "skin", "grid", "pack", "stats", "fly_stars", "fly_math", "fly_skin", "wing_skin", "village_skin", "duel_skin", ...Object.keys(NEW_GAMES).map(id => id + "_skin"), ...Object.keys(COZY_NEW).map(id => id + "_skin")]);
require("./temple")({ route, out, db, limited, ipHash, TZ });   // Chùa Học Bá Online: bộ đếm cầu + bảng thi đua lớp/trường/tỉnh
route("POST", /^\/api\/paywall$/, async ({ body, ip }) => {
  const f = String(body.f || ""), k = String(body.k || "");
  if (!PAYWALL_KEYS.has(f) || !["view", "click", "trial"].includes(k)) return out(400, { error: "bad_event" });
  if (await limited("pw:" + ipHash(ip), 60, 3600000)) return out(429, { error: "slow_down" });
  await db.query("insert into paywall_daily(day, key, n) values ((now() at time zone $1)::date, $2, 1) on conflict (day, key) do update set n = paywall_daily.n + 1", [TZ, f + ":" + k]);
  return out(200, { ok: true });
});

route("GET", /^\/api\/health$/, async () => {
  await db.query("select 1");
  return out(200, { ok: true });
});

/* ===== ĐIỂM VÀO ===== */
/* Mã sự kiện 6 số (server/events.js): người chơi nhập mã → dùng các giao diện admin đã tích trong khoảng ngày của sự kiện */
const learn = require("./learn")({ route, out, limited, noTable, db, readToken, deviceVerdict, ctxOf, bearerOf, issueToken, userIdForEmail: (c, e, create) => userIdForEmail(c, e, create), normEmail, validEmail, env });
const ngai = require("./ngai")({ route, out, noTable, db, readToken, deviceVerdict, ctxOf, bearerOf, env });   // gói AI Ngoại Ngữ (NGAI=on mới bán)
const ngMem = require("./ng-memory")({ route, out, noTable, db, readToken, deviceVerdict, bearerOf, ngai });   // bộ nhớ học tập của AI nhập vai (chỉ tóm tắt, gói AI còn hạn; docs/PLAN-NGOAINGU-AI-TRI-NHO-CAM-XUC.md)
const ngFree = require("./ng-free")({ route, out, limited, db, hmac, env, ipHash, normEmail, validEmail, sendMail, userIdForEmail, signToken, readToken, bearerOf, safeEq, noTable });   // tài khoản miễn phí Ngoại Ngữ (email + OTP): phút free tính theo tài khoản, NG_FREE=on mới bật
require("./ng-sync")({ route, out, limited, db, ipHash, noTable, ngFree });   // đồng bộ tiến độ Ngoại Ngữ theo tài khoản email (≤200 KB/người; docs/CHECKLIST-NGOAINGU-GIU-CHAN.md mục C)
require("./admin-sites")({ route, out, adminGuard, db, noTable });   // admin: lượt truy cập theo site + lượt AI mỗi ngày
require("./feedback")({ route, out, limited, adminGuard, db, noTable, sendMail, ipHash, env });   // hộp phản hồi: lưu DB (migration 020) + email báo FEEDBACK_TO
const aiCtrl = require("./ng-ai-ctrl")({ route, out, limited, adminGuard, db, noTable });   // admin kiểm soát AI theo tài khoản (migration 019)
require("./roleplay")({ route, out, limited, env, ipHash, hmac }, { aiCtrl, minutesOf: ngai.minutesOf, userOf: ngai.userOf, accountOf: async (h) => (await ngai.userOf(h)) || ngFree.freeAccount(h), freeLogin: ngFree.on, memory: ngMem, faq: require("./rp-faq").create({ db, noTable }) });   // AI nhập vai luyện nói (Học thử ngay của Ngoại Ngữ); khoá ANTHROPIC_API_KEY; thiếu khoá hoặc ROLEPLAY_ENABLED=off thì báo fallback
require("./ng-course")({ route, out, limited, db, ipHash, noTable, env, ngai, ready: () => !!env("ANTHROPIC_API_KEY", ""), accountOf: async (h) => (await ngai.userOf(h)) || ngFree.freeAccount(h), llm: (a) => require("./roleplay-llm").callClaude({ key: env("ANTHROPIC_API_KEY", ""), ...a }) });   // khoá học: tiến độ, thi cuối cấp, chứng chỉ (docs/API-NG-EXAM.md); thiếu ANTHROPIC_API_KEY thì chấm viết/nói bằng heuristic
require("./ng-lt")({ route, out, limited, env });   // kiểm lỗi ngữ pháp bằng LanguageTool tự chạy trên Mac (docs/PLAN-NGOAINGU-CONG-CU.md C2)
require("./ng-translate")({ route, out, limited, env });   // dịch đoạn văn (Từ điển) bằng LibreTranslate tự chạy trên Mac, không LLM
require("./ng-ocr")({ route, out, limited, env });   // đọc chữ trong ảnh (PaddleOCR tự chạy trên Mac) cho Chụp ảnh → dịch
require("./ng-ielts-writing")({ route, out, limited, peek, env, ready: () => !!env("ANTHROPIC_API_KEY", ""), accountOf: async (h) => (await ngai.userOf(h)) || ngFree.freeAccount(h), llm: (a) => require("./roleplay-llm").callClaude({ key: env("ANTHROPIC_API_KEY", ""), ...a }) });   // chấm bài viết IELTS bằng AI (docs/CHECKLIST-NGOAINGU-LUYEN-THI-MO-RONG.md làn A)
require("./ng-remind")({ route, out, limited, db, hmac, safeEq, env, sendMail, noTable, accountOf: async (h) => (await ngai.userOf(h)) || ngFree.freeAccount(h) });   // nhắc học qua email (NG_REMIND=on; cron gọi /api/ngai/remind/cron kèm NG_REMIND_CRON_SECRET)
require("./parent-pw")({ route, out, db, limited, ipHash, sendMail, hmac, safeEq, normEmail, validEmail });   // đặt lại mật khẩu phụ huynh bằng mã email
require("./ng-codes")({ route, out, limited, hmac, ipHash, adminGuard, noTable, db, readToken, bearerOf, deviceVerdict, issueToken, parsePub, jwkKid, ngai });   // mã sự kiện cấp phút AI Ngoại Ngữ (admin tạo, người học nhập ở khung chat)
const events = require("./events")({ route, out, limited, hmac, safeEq, ipHash, adminGuard, noTable, b64u, db });
async function handle({ method, pathname, query = new URLSearchParams(), headers = {}, bodyText = "", ip = "" }) {
  const blocked = guard.check({ method, pathname, headers });   // chắn công cụ cào / gọi chéo site (server/guard.js)
  if (blocked) return out(403, { error: "forbidden" });
  headers = { ...headers, "x-np-method": method, "x-np-path": pathname };   // ghi đè sau khi sao chép: client không giả được
  if (method === "GET" && query.get("event")) {   // /api/pro/<game>.js?event=<token>: giao mã giao diện đã lọc, không qua đường Night Pass
    const em = /^\/api\/pro\/([a-z0-9-]+)\.js$/.exec(pathname);
    if (em) { try { return await events.serve(em[1], query.get("event")); } catch (e) { console.error(String(e && e.stack || e).replace(/npg_\w+/g, "<ẩn>")); return out(500, { error: "server" }); } }
  }
  for (const r of routes) {
    const m = pathname.match(r.re);
    if (!m || r.method !== method) continue;
    try {
      let body = {};
      if (r.method === "POST") {
        if (Buffer.byteLength(bodyText) > (pathname === "/api/roleplay/stt" ? 160000 : pathname === "/api/ngai/sync" ? 210000 : pathname === "/api/ng/course/progress" ? 60000 : pathname === "/api/ng/ielts/writing" ? 400000 : pathname === "/api/ng/lt/check" ? 20000 : pathname === "/api/ng/ocr" ? 2900000 : 10240)) return out(413, { error: "too_large" });   // stt: đoạn âm thanh base64 ≤ ~120 KB
        try { body = bodyText ? JSON.parse(bodyText) : {}; } catch { return out(400, { error: "bad_json" }); }
      }
      return await r.fn({ m, query, headers, body: body && typeof body === "object" ? body : {}, ip });
    } catch (e) {
      console.error(String(e && e.stack || e).replace(/npg_\w+/g, "<ẩn>"));
      return out(500, { error: "server", code: e && /^[0-9A-Z]{5}$|^E[A-Z]+$/.test(String(e.code || "")) ? e.code : undefined });   // chỉ mã lỗi (vd. 42P01 = chưa có bảng), không kèm chi tiết
    }
  }
  return out(404, { error: "not_found" });
}

module.exports = { handle, CFG, PLANS };
