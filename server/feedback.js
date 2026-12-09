"use strict";
/* HỘP PHẢN HỒI. POST /api/feedback {kind, message, contact?, page?, lang?, hp?} → lưu bảng feedback (migration 020) + gửi email báo tới FEEDBACK_TO, không đặt thì dùng MAIL_REPLY_TO (hộp hỗ trợ hiện tại, vd support@nightplay.vn) — dùng sendMail có sẵn.
   - Chống spam: giới hạn 5 góp ý/giờ/IP + 20/giờ toàn hệ thống theo ngày băm, ô bẫy "hp" (người thật để trống), message 5–2000 ký tự.
   - Lưu DB và gửi mail độc lập: cái nào được thì coi là nhận được; cả hai hỏng mới trả lỗi. Thiếu bảng → chỉ gửi mail.
   - Admin (Bearer ADMIN_KEY): GET /api/admin/feedback?status=&page=, POST /api/admin/feedback/status {id, status}. */
const KINDS = ["idea", "bug", "praise", "other"], STATUS = ["new", "read", "done"];
const clip = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);

module.exports = function install({ route, out, limited, adminGuard, db, noTable, sendMail, ipHash, env }) {
  route("POST", /^\/api\/feedback$/, async ({ headers, body, ip }) => {
    if (body.hp) return out(200, { ok: true });   // bot điền ô bẫy: giả vờ nhận
    const message = clip(body.message, 2000), kind = KINDS.includes(body.kind) ? body.kind : "other";
    if (message.length < 5) return out(400, { error: "too_short" });
    if ((await limited("fb:" + ip, 5, 3600000)) || (await limited("fb:all", 200, 3600000))) return out(429, { error: "rate_limited" });
    const contact = clip(body.contact, 120), page = clip(body.page, 200), lang = clip(body.lang, 8), ua = clip(headers["user-agent"], 160);
    let saved = false, id = null;
    try {
      const { rows: [r] } = await db.query("insert into feedback(kind, message, contact, page, lang, ua, ip_hash) values ($1,$2,$3,$4,$5,$6,$7) returning id",
        [kind, message, contact || null, page || null, lang || null, ua || null, ipHash(ip)]);
      saved = true; id = r.id;
    } catch (e) { if (!noTable(e)) console.error("feedback db:", String(e && e.message || e).slice(0, 120)); }
    const to = env("FEEDBACK_TO", "") || env("MAIL_REPLY_TO", "");
    let mailed = false;
    if (to) {
      const text = `Loại: ${kind}\nTrang: ${page || "-"} (${lang || "-"})\nLiên hệ: ${contact || "(không để lại)"}\n\n${message}\n\n— ${ua || ""}${id ? "\nMã: #" + id : ""}`;
      mailed = await sendMail(to, `[Góp ý ${kind}] ${message.slice(0, 50).replace(/\s+/g, " ")}`, text).catch(() => false);
      if (mailed && id) db.query("update feedback set mailed = true where id = $1", [id]).catch(() => {});
    }
    if (!saved && !mailed) return out(503, { error: "unavailable" });
    return out(200, { ok: true });
  });

  route("GET", /^\/api\/admin\/feedback$/, async ({ headers, ip, query }) => {
    const g = await adminGuard(headers, ip); if (g) return g;
    const st = STATUS.includes(query.get("status")) ? query.get("status") : null;
    const size = Math.min(100, Math.max(1, parseInt(query.get("size"), 10) || 30)), page = Math.max(1, parseInt(query.get("page"), 10) || 1);
    try {
      const { rows } = await db.query(`select id, created_at, kind, message, contact, page, lang, status, mailed from feedback
        where ($1::text is null or status = $1) order by id desc limit $2 offset $3`, [st, size, (page - 1) * size]);
      const { rows: [c] } = await db.query("select count(*) filter (where status = 'new')::int as n, count(*)::int as total from feedback");
      return out(200, { items: rows, new: c.n, total: c.total });
    } catch (e) { if (noTable(e)) return out(200, { items: [], new: 0, total: 0, error: "migration_required" }); throw e; }
  });
  route("POST", /^\/api\/admin\/feedback\/status$/, async ({ headers, ip, body }) => {
    const g = await adminGuard(headers, ip); if (g) return g;
    if (!STATUS.includes(body.status) || !Number.isInteger(body.id)) return out(400, { error: "bad_request" });
    await db.query("update feedback set status = $2 where id = $1", [body.id, body.status]);
    return out(200, { ok: true });
  });
};
