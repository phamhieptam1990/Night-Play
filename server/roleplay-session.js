"use strict";
/* Token PHIÊN cho AI nhập vai (chống gọi API trực tiếp / spam bằng script). Vào khung chat thì trình duyệt xin một token có chữ ký + hết hạn, gửi kèm mỗi lượt
   (header x-rp-session). Không có token hợp lệ → 401 {fallback:true,error:"session"}.
   Cách xin token (GET challenge → POST nghiệm): (1) chỉ nhận yêu cầu từ trình duyệt đúng trang (Sec-Fetch-Site same-origin hoặc Origin trùng Host; curl trần bị từ chối);
   (2) thử thách tính toán nhỏ (hash có 14 bit 0 ở đầu, ~0,3 s trên trình duyệt) làm mỗi phiên tốn công; (3) giới hạn số token cấp theo IP;
   (4) tuỳ chọn Cloudflare Turnstile (TURNSTILE_SITEKEY + TURNSTILE_SECRET) để chặn bot thật; (5) mỗi token chỉ dùng được số lượt nhất định và hết hạn sau ít phút. LƯU Ý: không chặn tuyệt đối kẻ cố tình giả trình duyệt (cần Turnstile/captcha), chỉ nâng giá và giới hạn mức lạm dụng.
   Token: v1.<hết hạn ms>.<ngẫu nhiên>.<chữ ký hmac>. Không lưu gì ở server ngoài bộ đếm giới hạn có sẵn. */
const crypto = require("crypto");

const BITS = 14;   // độ khó thử thách
const CH_TTL = 2 * 60 * 1000;   // thử thách sống 2 phút
const TOKEN_TTL = 45 * 60 * 1000;
const rnd = () => crypto.randomBytes(8).toString("base64url");
const lead0 = (buf, bits) => { let n = 0; for (const b of buf) { if (b === 0) { n += 8; continue; } n += Math.clz32(b) - 24; break; } return n >= bits; };

module.exports = function createSession({ hmac, limited, env, hash, num, tsVerify }) {
  const sign = (s) => hmac("rps|" + s).slice(0, 22);
  const safeEq = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
  /* Cloudflare Turnstile (chặn bot thật): bật khi có TURNSTILE_SECRET (khoá bí mật, Secret của Worker) + TURNSTILE_SITEKEY (khoá công khai).
     Khi bật, xin token phiên phải kèm mã Turnstile do trình duyệt thật lấy, server xác minh với Cloudflare (mỗi mã dùng một lần). Chưa đặt khoá thì chỉ còn thử thách tính toán + giới hạn. */
  const tsOn = () => !!(env("TURNSTILE_SECRET", "") && env("TURNSTILE_SITEKEY", ""));
  const verifyTs = tsVerify || (async (secret, resp, ip) => {
    try {
      const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: new URLSearchParams({ secret, response: resp, remoteip: ip || "" }) });
      const j = await r.json();
      return !!(j && j.success);
    } catch (e) { return false; }   // không hỏi được Cloudflare: từ chối (an toàn), trình duyệt tự lui về chế độ cơ bản
  });
  const on = () => typeof hmac === "function" && env("ROLEPLAY_SESSION", "on") !== "off";

  /* chỉ trình duyệt đứng trên đúng trang mới qua được (curl không có các header này). Giả được bằng script cố tình - xem ghi chú đầu tệp. */
  function fromOurPage(h) {
    const site = String(h["sec-fetch-site"] || "");
    if (site) return site === "same-origin";
    const o = String(h.origin || "");
    if (!o) return false;
    try { return new URL(o).host === String(h.host || ""); } catch (e) { return false; }
  }

  function challenge() {
    const body = "c1." + (Date.now() + CH_TTL) + "." + rnd();
    return { challenge: body + "." + sign(body), bits: BITS };
  }
  function solved(ch, nonce) {
    const p = String(ch || "").split(".");
    if (p.length !== 4 || p[0] !== "c1") return false;
    const body = p.slice(0, 3).join(".");
    if (!safeEq(sign(body), p[3]) || +p[1] < Date.now()) return false;
    const n = String(nonce == null ? "" : nonce);
    if (!/^\d{1,9}$/.test(n)) return false;
    return lead0(crypto.createHash("sha256").update(ch + ":" + n).digest(), BITS);
  }
  const issue = () => {
    const body = "v1." + (Date.now() + TOKEN_TTL) + "." + rnd();
    return { sid: body + "." + sign(body), ttl: TOKEN_TTL };
  };
  /* trả { ok, id } nếu token đúng chữ ký + chưa hết hạn */
  function verify(tok) {
    const p = String(tok || "").split(".");
    if (p.length !== 4 || p[0] !== "v1") return { ok: false };
    const body = p.slice(0, 3).join(".");
    if (!safeEq(sign(body), p[3]) || +p[1] < Date.now()) return { ok: false };
    return { ok: true, id: p[2] };
  }
  /* kiểm một lần gọi AI: có token đúng + chưa quá số lượt của token. Trả null nếu được, hoặc mã lỗi. */
  async function guard(headers, kind) {   // kind="tts": bộ đếm RIÊNG (mỗi câu đọc là một lần gọi, không được ăn vào 30 lượt trò chuyện của token)
    if (!on()) return null;
    const v = verify(headers && headers["x-rp-session"]);
    if (!v.ok) return "session";
    if (kind === "tts" ? await limited("rp:st:" + v.id, num("ROLEPLAY_SESSION_TTS_CALLS", 400), TOKEN_TTL) : await limited("rp:s:" + v.id, num("ROLEPLAY_SESSION_CALLS", 200), TOKEN_TTL)) return "session_limit";
    return null;
  }
  function install(route, out) {
    route("GET", /^\/api\/roleplay\/session$/, async ({ headers }) => (on() ? (fromOurPage(headers) ? out(200, { ...challenge(), ...(tsOn() ? { ts: env("TURNSTILE_SITEKEY", "") } : {}) }) : out(403, { fallback: true, error: "origin" })) : out(200, { off: true })));
    route("POST", /^\/api\/roleplay\/session$/, async ({ body, ip, headers }) => {
      if (!on()) return out(200, { off: true });
      if (!fromOurPage(headers)) return out(403, { fallback: true, error: "origin" });
      if (await limited("rp:i:" + hash(ip), num("ROLEPLAY_SESSIONS_PER_HOUR", 1000), 3600000)) return out(429, { fallback: true, error: "rate_limited" });
      if (!solved(body.challenge, body.nonce)) return out(400, { fallback: true, error: "challenge" });
      if (tsOn()) {   // Turnstile: chưa có mã / mã sai / đã dùng → từ chối
        const cf = typeof body.cf === "string" ? body.cf.slice(0, 2048) : "";
        if (!cf || !(await verifyTs(env("TURNSTILE_SECRET", ""), cf, ip))) return out(403, { fallback: true, error: "bot" });
      }
      if (await limited("rp:c:" + String(body.challenge).split(".")[2], 1, CH_TTL)) return out(400, { fallback: true, error: "challenge_used" });   // mỗi thử thách chỉ đổi được MỘT token
      return out(200, issue());
    });
  }
  return { on, install, guard, verify, challenge, solved, issue, fromOurPage, BITS };
};
