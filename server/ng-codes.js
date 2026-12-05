"use strict";
/* MÃ SỰ KIỆN CHO AI NGOẠI NGỮ: admin tạo mã (số phút/ngày 30|60|120, dùng được N ngày, khoảng ngày được nhập, số lượt tối đa);
   người học nhập mã trong khung chat → server cấp ng_passes cho một tài khoản ẩn danh gắn thiết bị và trả token gói AI (giống token mua gói).
   Không cần email/thanh toán. Một thiết bị chỉ một lượt/mã (nhập lại = cấp lại token, không cộng lượt). Cần NGAI=on + migration 014.
   Có gói trả phí sẵn: giữ bậc cao hơn, cộng dồn hạn. Bảo vệ: giới hạn thử theo IP/thiết bị, mã sai và mã thu hồi trả cùng lỗi. */
const crypto = require("crypto");
const { minutesOfPlan } = require("./ngai");
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // không có O/0/I/1 cho dễ đọc
const TIERS = [30, 60, 120];
const normCode = s => String(s || "").toUpperCase().replace(/[\s-]/g, "");
const vnDate = ms => new Date(ms).toISOString();
const genCode = () => Array.from({ length: 6 }, () => ALPHA[crypto.randomInt(ALPHA.length)]).join("");

module.exports = function install(d) {
  const { route, out, limited, hmac, ipHash, adminGuard, noTable, db, readToken, bearerOf, deviceVerdict, issueToken, parsePub, jwkKid, ngai } = d;
  const mig = { error: "migration_required" };
  const status = (r, now) => r.revoked ? "revoked" : now < +new Date(r.starts_at) ? "upcoming" : now > +new Date(r.ends_at) ? "ended" : r.uses >= r.max_uses ? "full" : "active";

  /* cấp quyền trong transaction: có gói đang chạy ≥ bậc của mã → giữ gói đó, chỉ cộng hạn; ngược lại → gói "ngai<phút>_event" */
  async function grantCode(c, userId, e) {
    const { rows: [p] } = await c.query("select exp, plan from ng_passes where user_id = $1 for update", [userId]);
    const live = p && +new Date(p.exp) > Date.now(), cur = live ? minutesOfPlan(p.plan) : 0;
    const plan = live && cur >= e.minutes ? p.plan : "ngai" + e.minutes + "_event";
    const { rows: [r] } = await c.query(
      `insert into ng_passes(user_id, exp, plan) values ($1, now() + make_interval(days => $2), $3)
       on conflict (user_id) do update set exp = greatest(now(), ng_passes.exp) + make_interval(days => $2), plan = $3, updated_at = now() returning exp, plan`,
      [userId, e.pass_days, plan]);
    return { exp: +new Date(r.exp), plan: r.plan };
  }

  /* ===== NGƯỜI HỌC: nhập mã ===== */
  route("POST", /^\/api\/ngai\/redeem$/, async ({ body, headers, ip }) => {
    if (!ngai.on()) return out(404, { error: "ngai_off" });
    const code = normCode(body.code);
    if (!/^[A-Z0-9]{4,12}$/.test(code)) return out(400, { error: "bad_code" });
    const jwk = parsePub(headers["x-device-pub"]), did = jwk ? jwkKid(jwk) : "";
    if (!did) return out(400, { error: "need_device" });   // khoá thiết bị là điều kiện để cấp token (đúng như mua gói)
    if ((await limited("ngr:" + ipHash(ip), 20, 600000)) || (await limited("ngrd:" + hmac("d|" + did).slice(0, 12), 10, 600000))) return out(429, { error: "rate_limited" });
    let tok = readToken(bearerOf(headers), "ngai");   // đã có tài khoản AI (đã mua/đã nhập mã khác) → cấp vào chính tài khoản đó
    if (tok && (await deviceVerdict(tok, null)) !== "ok") tok = null;
    try {
      const r = await db.tx(async c => {
        const { rows: [e] } = await c.query("select * from ng_codes where code = $1 for update", [code]);
        if (!e || e.revoked) return { err: "not_found" };   // sai mã và mã đã thu hồi cùng một lỗi (không lộ mã nào tồn tại)
        const now = Date.now();
        if (now < +new Date(e.starts_at)) return { err: "not_started", at: vnDate(e.starts_at) };
        if (now > +new Date(e.ends_at)) return { err: "expired" };
        let { rows: [had] } = await c.query("select user_id from ng_code_redemptions where code_id = $1 and did = $2", [e.id, did]);
        if (!had && tok) ({ rows: [had] } = await c.query("select user_id from ng_code_redemptions where code_id = $1 and user_id = $2 limit 1", [e.id, tok.u]));
        if (had) {   // đã nhập mã này: cấp lại token cho đúng tài khoản, KHÔNG cộng lượt, KHÔNG gia hạn thêm
          const st = await ngai.stateOf(had.user_id, c);
          return st.active ? { e, userId: had.user_id, exp: st.exp, plan: st.plan, again: true } : { err: "pass_ended" };
        }
        if (e.uses >= e.max_uses) return { err: "full" };
        const userId = tok ? tok.u : (await c.query("insert into users default values returning id")).rows[0].id;
        await c.query("insert into ng_code_redemptions(code_id, did, user_id) values ($1, $2, $3)", [e.id, did, userId]);
        await c.query("update ng_codes set uses = uses + 1 where id = $1", [e.id]);
        return { e, userId, ...(await grantCode(c, userId, e)) };
      });
      if (r.err) return out(r.err === "not_found" ? 404 : 400, { error: r.err, at: r.at });
      const t = await issueToken(r.userId, r.exp, r.plan, headers["x-device-pub"], "ngai");
      if (!t.token) return out(400, { error: "need_device" });
      return out(200, { ok: true, token: t.token, plan: r.plan, exp: r.exp, minutes: minutesOfPlan(r.plan), name: r.e.name, again: !!r.again });
    } catch (err) { if (noTable(err)) return out(503, mig); throw err; }
  });

  /* ===== ADMIN ===== */
  route("GET", /^\/api\/admin\/ng-codes$/, async ({ headers, ip }) => {
    const denied = await adminGuard(headers, ip); if (denied) return denied;
    try {
      const { rows } = await db.query("select id, code, name, minutes, pass_days, starts_at, ends_at, max_uses, uses, revoked, created_at from ng_codes order by created_at desc limit 200");
      const now = Date.now();
      return out(200, { now, tiers: TIERS, on: ngai.on(), codes: rows.map(r => ({ id: +r.id, code: r.code, name: r.name, minutes: r.minutes, days: r.pass_days, starts: vnDate(r.starts_at), ends: vnDate(r.ends_at), max: r.max_uses, uses: r.uses, revoked: r.revoked, status: status(r, now) })) });
    } catch (err) { if (noTable(err)) return out(200, { now: Date.now(), tiers: TIERS, on: ngai.on(), codes: [], migration: true }); throw err; }
  });
  route("POST", /^\/api\/admin\/ng-codes$/, async ({ body, headers, ip }) => {
    const denied = await adminGuard(headers, ip); if (denied) return denied;
    if (await limited("ngnew:" + ip, 30, 3600000)) return out(429, { error: "rate_limited" });
    const name = String(body.name || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 80);
    const s = Date.parse(body.starts), e = Date.parse(body.ends), max = Number.isInteger(body.max) ? body.max : 100;
    const minutes = body.minutes, days = body.days;
    if (!name) return out(400, { error: "name_required" });
    if (!TIERS.includes(minutes)) return out(400, { error: "bad_minutes" });
    if (!Number.isInteger(days) || days < 1 || days > 365) return out(400, { error: "bad_days" });
    if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) return out(400, { error: "bad_dates" });
    if (e - s > 400 * 86400000) return out(400, { error: "too_long" });
    if (max < 1 || max > 1000000) return out(400, { error: "bad_max" });
    const code = normCode(body.code);
    if (code && !/^[A-Z0-9]{4,12}$/.test(code)) return out(400, { error: "bad_code" });
    try {
      for (let i = 0; i < 12; i++) {
        const c = code || genCode();
        try {
          const { rows: [r] } = await db.query("insert into ng_codes(code, name, minutes, pass_days, starts_at, ends_at, max_uses) values ($1, $2, $3, $4, $5, $6, $7) returning id, code", [c, name, minutes, days, new Date(s), new Date(e), max]);
          return out(200, { ok: true, id: +r.id, code: r.code });
        } catch (err) { if (err && err.code === "23505") { if (code) return out(409, { error: "code_taken" }); continue; } throw err; }
      }
      return out(503, { error: "code_generation_failed" });
    } catch (err) { if (noTable(err)) return out(503, mig); throw err; }
  });
  route("POST", /^\/api\/admin\/ng-codes\/(\d{1,15})\/revoke$/, async ({ m, body, headers, ip }) => {
    const denied = await adminGuard(headers, ip); if (denied) return denied;
    try {
      const { rowCount } = await db.query("update ng_codes set revoked = $2 where id = $1", [m[1], body.revoked !== false]);
      return rowCount ? out(200, { ok: true }) : out(404, { error: "not_found" });
    } catch (err) { if (noTable(err)) return out(503, mig); throw err; }
  });
  return { grantCode, genCode, normCode };
};
