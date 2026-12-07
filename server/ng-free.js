"use strict";
/* TÀI KHOẢN MIỄN PHÍ của Ngoại Ngữ (Học thử AI): đăng nhập bằng email + mã 6 số (OTP), KHÔNG mật khẩu. Kế hoạch: docs/CHECKLIST-NGOAINGU-FREE-DANG-NHAP.md.
   Mục đích: phút miễn phí mỗi ngày gắn với TÀI KHOẢN (không phải IP, không phải mã thiết bị) nên xoá dữ liệu trình duyệt không lấy lại được phút.
   - Bật bằng NG_FREE=on (mặc định TẮT: tắt thì không ai bị đòi đăng nhập và hai đường dưới trả 404 {error:"free_off"}).
   - POST /api/ngai/free/start  {email}        → gửi OTP; luôn trả {ok:true} (không lộ email nào đã có).
   - POST /api/ngai/free/verify {email, otp}   → {token, exp, minutes}; token a:"ngfree", sống 90 ngày, KHÔNG khoá thiết bị.
   - freeAccount(headers) → mã người dùng nếu header Authorization mang token ngfree còn hạn, "" nếu không. Chỉ lưu email (qua users/identities có sẵn), không tên/tuổi.
   OTP dùng bảng otps với khoá "free:<email>" (không đè mã khôi phục Night Pass). Chống lạm dụng: 3 mã/10 phút/email, trần theo IP rất rộng, chặn vài tên miền email dùng một lần. */
const crypto = require("crypto");

const DAYS = 90, OTP_MIN = 10, MAX_TRIES = 5;
const DISPOSABLE = new Set(["mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com", "temp-mail.org", "yopmail.com", "trashmail.com", "sharklasers.com", "getnada.com", "throwawaymail.com", "dispostable.com", "maildrop.cc"]);

module.exports = function install(d) {
  const { route, out, limited, db, hmac, env, ipHash, normEmail, validEmail, sendMail, userIdForEmail, signToken, readToken, bearerOf, safeEq, noTable } = d;
  const on = () => String(env("NG_FREE", "off")).toLowerCase() === "on";
  const off = () => out(404, { error: "free_off" });
  const minutes = () => Math.max(1, +env("ROLEPLAY_FREE_MINUTES", "10") || 10);
  const bad = (email) => DISPOSABLE.has(email.split("@")[1]);

  /* mã người dùng của tài khoản miễn phí đang đăng nhập; "" nếu không có / hết hạn / tắt tính năng. Không ném lỗi. */
  function freeAccount(headers) {
    if (!on()) return "";
    try { const t = readToken(bearerOf(headers || {}), "ngfree"); return t && t.x > Date.now() ? String(t.u) : ""; } catch (e) { return ""; }
  }

  route("POST", /^\/api\/ngai\/free\/start$/, async ({ body, ip }) => {
    if (!on()) return off();
    const email = normEmail(body && body.email);
    if (await limited("frs:" + ipHash(ip), 200, 3600000)) return out(429, { error: "rate_limited" });   // trần theo IP RẤT rộng: chỉ chặn công cụ gửi hàng loạt, không chặn mạng chung
    if (!validEmail(email)) return out(400, { error: "bad_email" });
    if (bad(email)) return out(400, { error: "bad_email" });
    if (await limited("fre:" + email, 3, OTP_MIN * 60000)) return out(429, { error: "rate_limited" });   // 3 mã / 10 phút / email
    const otp = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    try {
      await db.query(
        `insert into otps(email, hash, exp, tries) values ($1, $2, now() + make_interval(mins => $3), 0)
         on conflict (email) do update set hash = $2, exp = now() + make_interval(mins => $3), tries = 0`, ["free:" + email, hmac("free:" + email + otp), OTP_MIN]);
    } catch (e) { if (noTable(e)) return out(503, { error: "migration_required" }); throw e; }
    await sendMail(email, `Mã xác nhận Học Vui Ngoại Ngữ: ${otp}`,
      `Mã xác nhận của bạn là ${otp}.\nMã có hiệu lực trong ${OTP_MIN} phút. Nhập mã này vào khung trò chuyện để dùng ${minutes()} phút luyện nói với AI mỗi ngày.\n\nNếu bạn không yêu cầu, hãy bỏ qua thư này.`);
    return out(200, { ok: true });   // luôn 200 dù gửi được hay không: không lộ email nào đã đăng ký
  });

  route("POST", /^\/api\/ngai\/free\/verify$/, async ({ body, ip }) => {
    if (!on()) return off();
    const email = normEmail(body && body.email), otp = String((body && body.otp) || "");
    if (await limited("frv:" + ipHash(ip), 200, 3600000)) return out(429, { error: "rate_limited" });
    if (!validEmail(email)) return out(400, { error: "invalid" });
    const key = "free:" + email;
    const { rows: [r] } = await db.query("update otps set tries = tries + 1 where email = $1 and exp > now() and tries < $2 returning hash", [key, MAX_TRIES]);   // tăng số lần thử nguyên tử
    if (!r || !/^\d{6}$/.test(otp) || !safeEq(r.hash, hmac(key + otp))) return out(400, { error: "invalid" });
    const userId = await db.tx(async (c) => {
      const del = await c.query("delete from otps where email = $1 and hash = $2", [key, r.hash]);
      if (del.rowCount !== 1) return null;   // mã đã dùng ở request khác
      const id = await userIdForEmail(c, email, true);
      if (id) await c.query("update identities set email_verified = true where provider = 'email' and provider_uid = $1", [email]);   // OTP chứng minh quyền sở hữu email
      return id;
    });
    if (!userId) return out(400, { error: "invalid" });
    const exp = Date.now() + DAYS * 86400000;
    return out(200, { token: signToken(userId, exp, "free", undefined, "ngfree"), exp, minutes: minutes() });
  });

  return { on, freeAccount };
};
