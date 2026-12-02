"use strict";
/* Đặt lại MẬT KHẨU PHỤ HUYNH bằng mã gửi qua email (Học Vui, learn/parent/). Mật khẩu nằm trên máy của phụ huynh; máy chủ CHỈ gửi mã và xác nhận mã đúng.
   KHÔNG lưu email lâu dài: mã (băm HMAC) lưu tạm ở bảng otps với khoá "pp:<email>" 10 phút rồi xoá; chỉ còn bộ đếm giới hạn lượt gửi (rate_limits, tự xoá).
   POST /api/parent/reset/send   {email, lang}  -> 200 {ok:true} · 503 {error:"mail_unavailable"} nếu chưa cấu hình gửi thư · 429 nếu gửi quá nhiều
   POST /api/parent/reset/verify {email, otp}   -> 200 {ok:true} · 400 {error:"invalid"} (sai/hết hạn/quá 5 lần) */
const crypto = require("crypto");
module.exports = function register({ route, out, db, limited, ipHash, sendMail, hmac, safeEq, normEmail, validEmail }) {
  const KEY = e => "pp:" + e;
  route("POST", /^\/api\/parent\/reset\/send$/, async ({ body, ip }) => {
    const email = normEmail(body && body.email), en = body && body.lang === "en";
    if (!validEmail(email)) return out(400, { error: "bad_email" });
    if ((await limited("pps:" + ipHash(ip), 6, 600000)) || (await limited("ppe:" + email, 3, 600000)) || (await limited("ppd:" + email, 8, 86400000))) return out(429, { error: "rate_limited" });
    const otp = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    await db.query(`insert into otps(email, hash, exp, tries) values ($1, $2, now() + interval '10 minutes', 0)
      on conflict (email) do update set hash = $2, exp = now() + interval '10 minutes', tries = 0`, [KEY(email), hmac(KEY(email) + otp)]);
    const sent = await sendMail(email, en ? `Hoc Vui parent password code: ${otp}` : `Mã đặt lại mật khẩu phụ huynh Học Vui: ${otp}`, en
      ? `Your Hoc Vui parent password reset code is ${otp}.\nIt is valid for 10 minutes. Enter it on the parent page to choose a new password.\n\nIf you did not ask for this, ignore this email; nothing will change.`
      : `Mã đặt lại mật khẩu phụ huynh Học Vui của bạn là ${otp}.\nMã có hiệu lực trong 10 phút. Nhập mã này vào trang phụ huynh để đặt mật khẩu mới.\n\nNếu bạn không yêu cầu, hãy bỏ qua thư này, không có gì thay đổi.`);
    return sent ? out(200, { ok: true }) : out(503, { error: "mail_unavailable" });
  });
  route("POST", /^\/api\/parent\/reset\/verify$/, async ({ body, ip }) => {
    const email = normEmail(body && body.email), otp = String((body && body.otp) || "");
    if (!validEmail(email) || !/^\d{6}$/.test(otp)) return out(400, { error: "invalid" });
    if (await limited("ppv:" + ipHash(ip), 12, 600000)) return out(429, { error: "rate_limited" });
    const { rows: [r] } = await db.query("update otps set tries = tries + 1 where email = $1 and exp > now() and tries < 5 returning hash", [KEY(email)]);
    if (!r || !safeEq(r.hash, hmac(KEY(email) + otp))) return out(400, { error: "invalid" });
    const del = await db.query("delete from otps where email = $1 and hash = $2", [KEY(email), r.hash]);
    return del.rowCount === 1 ? out(200, { ok: true }) : out(400, { error: "invalid" });
  });
};
