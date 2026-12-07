"use strict";
/* Nhắc học Ngoại Ngữ (server/ng-remind*.js): chọn ai cần nhắc, mẫu mail, token huỷ, route + tick với DB giả và sendMail GIẢ (không gửi mail thật). Chạy: node scripts/ngoaingu/test-ng-remind.js */
const core = require("../../server/ng-remind-core");
const text = require("../../server/ng-remind-text");
const install = require("../../server/ng-remind");
let ok = 0, bad = 0;
const t = (n, c, x) => (c ? (ok++, console.log("  ✓ " + n)) : (bad++, console.log("  ✗ " + n + (x ? " → " + x : ""))));
const hmac = (s) => "h" + Buffer.from(s).toString("base64url");
const safeEq = (a, b) => a === b;
const UID = "11111111-2222-3333-4444-555555555555";
const base = { enabled: true, adult: true, email: "a@b.vn", hour: 19, tz: "Asia/Ho_Chi_Minh", due: 0, streak: 0, last_study: null, last_sent_day: null };
const at = (iso) => Date.parse(iso);   // 19:30 VN = 12:30Z

(async () => {
  console.log("core.pick");
  const now = at("2026-12-07T12:30:00Z");   // 19:30 ngày 07 theo VN
  t("tới giờ, chưa học → plain", core.pick(base, now) && core.pick(base, now).kind === "plain");
  t("chưa tới giờ → null", core.pick(base, at("2026-12-07T10:30:00Z")) === null);
  t("quá khung giờ (23:30) → null", core.pick(base, at("2026-12-07T16:30:00Z")) === null);
  t("tắt → null", core.pick({ ...base, enabled: false }, now) === null);
  t("dưới 13 (adult=false) → null", core.pick({ ...base, adult: false }, now) === null);
  t("không có email → null", core.pick({ ...base, email: "" }, now) === null);
  t("đã gửi hôm nay → null", core.pick({ ...base, last_sent_day: "2026-12-07" }, now) === null);
  t("đã học hôm nay (theo múi giờ) → null", core.pick({ ...base, last_study: "2026-12-07T05:00:00Z" }, now) === null);
  t("học 23:30 VN hôm qua + chuỗi → streak", (core.pick({ ...base, streak: 5, last_study: "2026-12-06T16:30:00Z" }, now) || {}).kind === "streak");
  t("có từ đến hạn → due", (core.pick({ ...base, due: 4, last_study: "2026-12-04T05:00:00Z" }, now) || {}).kind === "due");
  t("học từ lâu (3 ngày) chuỗi đã mất → không streak", (core.pick({ ...base, streak: 9, due: 0, last_study: "2026-12-04T05:00:00Z" }, now) || {}).kind !== "streak");
  t("bỏ >14 ngày → ngừng nhắc", core.pick({ ...base, last_study: "2026-11-01T05:00:00Z" }, now) === null);
  t("có bộ nhớ → memory", (core.pick({ ...base, hasMemory: true }, now) || {}).kind === "memory");
  t("múi giờ khác: 19:30 New York = 00:30Z", core.pick({ ...base, tz: "America/New_York" }, at("2026-12-08T00:30:00Z")) !== null);
  t("tz rác rơi về mặc định", core.cleanTz("Không/Có") === core.DEF_TZ);
  console.log("cleanSettings");
  const s = core.cleanSettings({ enabled: "yes", hour: 99, tz: "x", lang: "fr", due: -3, streak: "7", adult: true });
  t("ép hình", s.enabled === false && s.hour === 23 && s.tz === core.DEF_TZ && s.lang === "vi" && s.due === 0 && s.streak === 7 && s.adult === true);
  console.log("token huỷ");
  const tok = core.unsubToken(hmac, UID);
  t("đọc lại đúng", core.readUnsub(hmac, safeEq, tok) === UID);
  t("sửa token → từ chối", core.readUnsub(hmac, safeEq, tok + "x") === "" && core.readUnsub(hmac, safeEq, "evil." + tok) === "");
  console.log("mẫu mail");
  const prof = { mistakes: [{ said: "I go yesterday", better: "I went yesterday", count: 3 }], topics: [{ id: "cafe", title: "Gọi cà phê", count: 2, last: 1 }] };
  const m1 = text.compose({ kind: "streak", lang: "vi", streak: 6, due: 3, profile: prof, seed: 2, url: "U", unsub: "X" });
  t("streak vi: có số chuỗi, từ đến hạn, link học + huỷ", /6 ngày/.test(m1.subject) && /3 từ/.test(m1.text) && /U/.test(m1.text) && /X/.test(m1.text) && !/\{/.test(m1.text));
  const m2 = text.compose({ kind: "memory", lang: "vi", profile: prof, seed: 2, url: "U", unsub: "X" });
  t("memory: nhắc lỗi hay gặp", /I went yesterday/.test(m2.text));
  const m3 = text.compose({ kind: "memory", lang: "en", profile: prof, seed: 3, url: "U", unsub: "X" });
  t("memory en: nhắc chủ đề", /Gọi cà phê/.test(m3.text) && /Bubi/.test(m3.text));
  const m4 = text.compose({ kind: "plain", lang: "en", profile: null, seed: 0, url: "U", unsub: "X" });
  t("plain không hồ sơ vẫn đủ nội dung", m4.subject && /U/.test(m4.text) && !/undefined|\{/.test(m4.text));
  t("mail ngắn (< 600 ký tự)", m1.text.length < 600 && m2.text.length < 600);

  console.log("route + tick (DB giả, sendMail giả)");
  const rows = new Map(), mails = [], routes = [];
  const db = { async query(sql, p) {
    if (/^insert into ng_remind/.test(sql)) { const r = rows.get(p[0]) || { user_id: p[0], enabled: false, adult: false, hour: 19, tz: core.DEF_TZ, lang: "vi", due: 0, streak: 0, last_study: null, last_sent_day: null };
      const cols = /\(([^)]*)\) values/.exec(sql)[1].split(",").slice(1).filter((c) => c !== "last_study"); cols.forEach((c, i) => (r[c] = p[i + 1])); if (/last_study = now|,now\(\)/.test(sql)) r.last_study = new Date(now).toISOString(); rows.set(p[0], r); return { rows: [r] }; }
    if (/^update ng_remind set last_sent_day = \$2 where user_id = \$1 and last_sent_day is distinct/.test(sql)) { const r = rows.get(p[0]); if (r.last_sent_day === p[1]) return { rows: [] }; r.last_sent_day = p[1]; return { rows: [{ user_id: p[0] }] }; }
    if (/^update ng_remind set last_sent_day = \$2 where user_id = \$1 and last_sent_day = \$3/.test(sql)) { const r = rows.get(p[0]); if (r.last_sent_day === p[2]) r.last_sent_day = p[1]; return { rows: [] }; }
    if (/^update ng_remind set enabled = false/.test(sql)) { rows.get(p[0]).enabled = false; return { rows: [] }; }
    if (/from ng_remind r left join/.test(sql)) return { rows: [...rows.values()].filter((r) => r.enabled && r.adult).map((r) => ({ ...r, email: r.user_id === UID ? "a@b.vn" : "c@d.vn", profile: prof })) };
    if (/^select .* from ng_remind where/.test(sql)) return { rows: [rows.get(p[0])].filter(Boolean) };
    return { rows: [] }; } };
  let sendOk = true;
  const api = install({ route: (m, re, fn) => routes.push({ m, re, fn }), out: (status, body, type) => ({ status, body, type }), limited: async () => false, db, hmac, safeEq,
    env: (k, d) => ({ NG_REMIND: "on", NG_REMIND_CRON_SECRET: "0123456789abcdef-secret" }[k] || d), sendMail: async (to, s, x) => (sendOk ? (mails.push({ to, s, x }), true) : false), noTable: () => false, accountOf: async (h) => h.uid || "" });
  const call = (m, path, o = {}) => { for (const r of routes) { const mm = path.match(r.re); if (mm && r.m === m) return r.fn({ headers: o.headers || {}, body: o.body || {}, query: new URLSearchParams(o.q || "") }); } };
  t("chưa đăng nhập → 401", (await call("POST", "/api/ngai/remind", { body: { enabled: true, adult: true } })).status === 401);
  t("chưa khai đủ 13 tuổi → 403", (await call("POST", "/api/ngai/remind", { headers: { uid: UID }, body: { enabled: true } })).status === 403);
  const on1 = await call("POST", "/api/ngai/remind", { headers: { uid: UID }, body: { enabled: true, adult: true, hour: 19, tz: "Asia/Ho_Chi_Minh", lang: "vi", due: 2, streak: 0, studied: false } });
  t("bật được khi adult", on1.status === 200 && on1.body.enabled === true && on1.body.hour === 19);
  const bad1 = await call("POST", "/api/ngai/remind/cron", { headers: { "x-cron-secret": "sai" } });
  t("cron sai bí mật → 401", bad1.status === 401);
  const r1 = await call("POST", "/api/ngai/remind/cron", { headers: { "x-cron-secret": "0123456789abcdef-secret" } });
  const nowReal = Date.now(), hourNow = core.localParts(nowReal, core.DEF_TZ).hour;
  const tickAt = (ms) => api.tick(ms);
  const res = await tickAt(now);
  t("tick 19:30 gửi đúng 1 mail", res.sent === 1 && mails.length === 1 && mails[0].to === "a@b.vn", JSON.stringify(res));
  t("mail có link học + link huỷ", /tu-vung/.test(mails[0].x) && /remind\/unsub\?t=/.test(mails[0].x));
  const res2 = await tickAt(now + 600000);
  t("tick lần 2 cùng ngày không gửi lại", res2.sent === 0 && mails.length === 1);
  await call("POST", "/api/ngai/remind/activity", { headers: { uid: UID }, body: { due: 0, streak: 3 } });
  const res3 = await tickAt(at("2026-12-08T12:30:00Z") - 0);
  t("hôm sau vẫn nhắc nếu chưa học", res3.sent === 1 && mails.length === 2);
  sendOk = false; rows.get(UID).last_sent_day = null; rows.get(UID).last_study = null;
  const res4 = await tickAt(now);
  t("gửi hỏng → trả lại để thử lại, không mất lượt", res4.failed === 1 && rows.get(UID).last_sent_day === null);
  sendOk = true;
  const un = await call("GET", "/api/ngai/remind/unsub", { q: "t=" + encodeURIComponent(core.unsubToken(hmac, UID)) });
  t("huỷ một chạm tắt nhắc", un.status === 200 && rows.get(UID).enabled === false);
  t("token huỷ sai → 400", (await call("GET", "/api/ngai/remind/unsub", { q: "t=bad" })).status === 400);
  void r1; void nowReal; void hourNow;
  console.log(`\n${ok} đạt, ${bad} lỗi`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
