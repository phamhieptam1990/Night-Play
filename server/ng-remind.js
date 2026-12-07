"use strict";
/* NHẮC HỌC qua email của Ngoại Ngữ. Kế hoạch: docs/CHECKLIST-NGOAINGU-GIU-CHAN.md mục D. Bật bằng NG_REMIND=on (mặc định TẮT: các route trả 404 {error:"remind_off"}).
   Người dùng ĐÃ ĐĂNG NHẬP (tài khoản free hoặc gói AI) tự bật; mặc định không ai bị nhắc. Dưới 13 tuổi (client không khai "teen") không bao giờ được bật.
   - GET  /api/ngai/remind            → cài đặt hiện tại
   - POST /api/ngai/remind            {enabled?, hour?, tz?, lang?, adult?, due?, streak?, studied?}  (studied:true = vừa học)
   - POST /api/ngai/remind/activity   {due, streak, lang?}  client báo mỗi khi học: ghi "lần học cuối" + số từ đến hạn + chuỗi (chỉ khi đã có hàng cài đặt)
   - GET  /api/ngai/remind/unsub?t=…  link huỷ một chạm trong mail (token HMAC), trả trang HTML nhỏ
   - POST /api/ngai/remind/cron       header X-Cron-Secret (hoặc Bearer) = NG_REMIND_CRON_SECRET; bộ lập lịch ngoài gọi mỗi ~15-30 phút. Gửi ≤ 1 mail/người/ngày.
   Môi trường: NG_REMIND=on, NG_REMIND_CRON_SECRET (≥16 ký tự), NG_SITE_URL (mặc định https://nightplay.vn), cấu hình mail như sendMail (GAS_MAIL_* hoặc MAIL_FROM+BREVO/RESEND). */
const core = require("./ng-remind-core");
const text = require("./ng-remind-text");

const BATCH = 300;
module.exports = function install(d) {
  const { route, out, limited, db, hmac, safeEq, env, sendMail, noTable, accountOf } = d;
  const on = () => String(env("NG_REMIND", "off")).toLowerCase() === "on";
  const off = () => out(404, { error: "remind_off" });
  const site = () => String(env("NG_SITE_URL", "https://nightplay.vn")).replace(/\/+$/, "");
  const SEL = "enabled, adult, hour, tz, lang, due, streak, last_study";
  const mig = (e) => { if (noTable(e)) return out(503, { error: "migration_required" }); throw e; };
  const view = (r) => (r ? { enabled: !!r.enabled && !!r.adult, hour: r.hour, tz: r.tz, lang: r.lang } : { enabled: false, hour: 19, tz: core.DEF_TZ, lang: "vi" });

  /* áp một bản cài đặt đã ép hình vào DB (upsert). studied → last_study = now. Trả hàng mới. */
  async function apply(uid, s, studied) {
    const cols = ["enabled", "adult", "hour", "tz", "lang", "due", "streak"].filter((k) => k in s);
    const sets = cols.map((k, i) => `${k} = $${i + 2}`).concat(studied ? ["last_study = now()"] : [], ["updated_at = now()"]);
    const ins = ["user_id"].concat(cols), vals = [uid].concat(cols.map((k) => s[k]));
    const { rows: [r] } = await db.query(
      `insert into ng_remind(${ins.join(",")}${studied ? ",last_study" : ""}) values (${ins.map((_, i) => "$" + (i + 1)).join(",")}${studied ? ",now()" : ""})
       on conflict (user_id) do update set ${sets.join(", ")} returning ${SEL}`, vals);
    return r;
  }

  route("GET", /^\/api\/ngai\/remind$/, async ({ headers }) => {
    if (!on()) return off();
    const uid = await accountOf(headers);
    if (!uid) return out(401, { error: "login" });
    try { const { rows: [r] } = await db.query(`select ${SEL} from ng_remind where user_id = $1`, [uid]); return out(200, view(r)); } catch (e) { return mig(e); }
  });

  route("POST", /^\/api\/ngai\/remind$/, async ({ headers, body }) => {
    if (!on()) return off();
    const uid = await accountOf(headers);
    if (!uid) return out(401, { error: "login" });
    if (await limited("nrm:" + uid, 60, 3600000)) return out(429, { error: "rate_limited" });
    const s = core.cleanSettings(body);
    if (s.enabled && s.adult !== true) return out(403, { error: "under13" });   // chỉ bật được khi client khai đủ 13 tuổi
    if (s.adult === false) s.enabled = false;
    try { return out(200, view(await apply(uid, s, body && body.studied === true))); } catch (e) { return mig(e); }
  });

  route("POST", /^\/api\/ngai\/remind\/activity$/, async ({ headers, body }) => {
    if (!on()) return off();
    const uid = await accountOf(headers);
    if (!uid) return out(401, { error: "login" });
    if (await limited("nra:" + uid, 120, 3600000)) return out(429, { error: "rate_limited" });
    const s = core.cleanSettings({ due: body && body.due, streak: body && body.streak, lang: body && body.lang });
    const cols = Object.keys(s), sets = cols.map((k, i) => `${k} = $${i + 2}`).concat(["last_study = now()", "updated_at = now()"]);
    try { await db.query(`update ng_remind set ${sets.join(", ")} where user_id = $1`, [uid].concat(cols.map((k) => s[k]))); } catch (e) { return mig(e); }
    return out(200, { ok: true });
  });

  route("GET", /^\/api\/ngai\/remind\/unsub$/, async ({ query }) => {
    if (!on()) return off();
    const uid = core.readUnsub(hmac, safeEq, query.get("t"));
    if (!uid) return out(400, page(false), "text/html; charset=utf-8");
    try { await db.query("update ng_remind set enabled = false, updated_at = now() where user_id = $1", [uid]); } catch (e) { if (!noTable(e)) throw e; }
    return out(200, page(true), "text/html; charset=utf-8");
  });
  const page = (ok) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Học Vui Ngoại Ngữ</title>
<body style="font:16px/1.5 system-ui,sans-serif;max-width:28rem;margin:15vh auto;padding:0 16px;text-align:center"><p>${ok ? "Đã tắt nhắc học qua email. Bạn bật lại bất cứ lúc nào trong trang Ngoại Ngữ.<br>Reminders are off. You can turn them back on anytime." : "Liên kết không hợp lệ hoặc đã hết hạn.<br>This link is invalid."}</p><p><a href="${site()}/ngoaingu/">Ngoại Ngữ</a></p></body>`;

  /* một lượt gửi: quét người bật nhắc, chọn ai tới giờ & chưa học, gửi tối đa BATCH mail. Trả {checked, sent, failed}. */
  async function tick(now = Date.now()) {
    const { rows } = await db.query(
      `select r.user_id, r.enabled, r.adult, r.hour, r.tz, r.lang, r.due, r.streak, r.last_study, r.last_sent_day, m.profile,
         (select i.email from identities i where i.user_id = r.user_id and i.email is not null order by i.email_verified desc, i.id limit 1) as email
       from ng_remind r left join ng_memory m on m.user_id = r.user_id where r.enabled and r.adult limit 5000`).catch((e) => { if (noTable(e)) return { rows: [] }; throw e; });
    let sent = 0, failed = 0;
    for (const r of rows) {
      if (sent + failed >= BATCH) break;
      const prof = r.profile && typeof r.profile === "object" ? r.profile : null;
      const hit = core.pick({ ...r, hasMemory: !!(prof && ((prof.mistakes || []).length || (prof.topics || []).length)) }, now);
      if (!hit) continue;
      const { rows: [claim] } = await db.query("update ng_remind set last_sent_day = $2 where user_id = $1 and last_sent_day is distinct from $2 returning user_id", [r.user_id, hit.day]);
      if (!claim) continue;   // tiến trình khác vừa gửi: giữ 1 mail/ngày
      const path = hit.kind === "due" ? "/ngoaingu/tu-vung/" : hit.kind === "streak" ? "/ngoaingu/" : "/ngoaingu/lo-trinh/";
      const NM = require("./ng-memory").pure, mail = text.compose({ kind: hit.kind, lang: r.lang, streak: r.streak, due: r.due, profile: prof && NM.sanitize(prof), seed: text.seedOf(hit.day), url: site() + path + "?from=remind", unsub: site() + "/api/ngai/remind/unsub?t=" + encodeURIComponent(core.unsubToken(hmac, r.user_id)) });
      let ok = false;
      try { ok = await sendMail(r.email, mail.subject, mail.text); } catch (e) { ok = false; }
      if (ok) sent++;
      else { failed++; await db.query("update ng_remind set last_sent_day = $2 where user_id = $1 and last_sent_day = $3", [r.user_id, r.last_sent_day || null, hit.day]); }   // gửi hỏng: trả lại để lượt sau thử lại
    }
    return { checked: rows.length, sent, failed };
  }

  route("POST", /^\/api\/ngai\/remind\/cron$/, async ({ headers }) => {
    if (!on()) return off();
    const want = String(env("NG_REMIND_CRON_SECRET", ""));
    const got = String(headers["x-cron-secret"] || String(headers.authorization || "").replace(/^Bearer /, ""));
    if (want.length < 16 || !safeEq(got, want)) return out(401, { error: "unauthorized" });
    return out(200, await tick());
  });
  return { on, tick };
};
