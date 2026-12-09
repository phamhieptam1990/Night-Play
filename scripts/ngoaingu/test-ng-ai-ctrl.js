"use strict";
/* Kiểm soát AI theo tài khoản (server/ng-ai-ctrl.js) + cổng ở server/roleplay.js: chặn, đè phút, sổ lượt, API admin. DB giả trong bộ nhớ. Chạy: node scripts/ngoaingu/test-ng-ai-ctrl.js */
const installCtrl = require("../../server/ng-ai-ctrl");
const installRp = require("../../server/roleplay");
let ok = 0, bad = 0;
const t = (n, c, x) => (c ? (ok++, console.log("  ✓ " + n)) : (bad++, console.log("  ✗ " + n + (x ? " → " + x : ""))));
const out = (status, body) => ({ status, body });
const UID = "11111111-1111-1111-1111-111111111111", UID2 = "22222222-2222-2222-2222-222222222222";

(async () => {
  const ctrl = new Map(), usage = new Map(), counts = new Map();
  const db = {
    async query(sql, p) {
      if (sql.includes("from ng_ai_ctrl where user_id")) { const r = ctrl.get(p[0]); return { rows: r ? [{ blocked: r.blocked, minutes: r.minutes, note: r.note }] : [] }; }
      if (sql.startsWith("insert into ng_ai_ctrl")) { ctrl.set(p[0], { blocked: p[1], minutes: p[2], note: p[3] }); return { rows: [] }; }
      if (sql.includes("insert into ng_ai_usage")) { const k = p[0]; const u = usage.get(k) || { turns: 0, stt: 0, blocked: 0 }; const col = /\(user_id, day, (\w+)\)/.exec(sql)[1]; u[col]++; usage.set(k, u); return { rows: [] }; }
      if (sql.startsWith("select 1 from users")) return { rows: [{}], rowCount: UID === p[0] || UID2 === p[0] ? 1 : 0 };
      if (sql.includes("from identities")) return { rows: p[0] === "an@x.vn" ? [{ user_id: UID }] : [] };
      return { rows: [], rowCount: 0 };
    },
  };
  const limited = async (key, max) => { const n = (counts.get(key) || 0) + 1; counts.set(key, n); return n > max; };
  const rts = [];
  const route = (m, re, fn) => rts.push({ m, re, fn });
  const guard = async (h) => (h.authorization === "Bearer ok" ? null : out(401, { error: "unauthorized" }));
  const ctl = installCtrl({ route, out, limited, adminGuard: (h) => guard(h), db, noTable: () => false });
  const admin = (m, path, body) => rts.find((r) => r.m === m && r.re.test(path)).fn({ body, headers: { authorization: "Bearer ok" }, ip: "1", query: new URL("http://x" + path).searchParams });

  t("admin: không có khoá → 401", (await rts.find((r) => r.m === "POST" && r.re.test("/api/admin/ng-ai/user")).fn({ body: {}, headers: {}, ip: "1", query: new URLSearchParams() })).status === 401);
  t("check: tài khoản chưa có cờ → {}", JSON.stringify(await ctl.check(UID)) === "{}" && JSON.stringify(await ctl.check("")) === "{}");
  let r = await admin("POST", "/api/admin/ng-ai/user", { email: "an@x.vn", blocked: true, note: "thử <b>" });
  t("chặn theo email → ok, ghi chú được làm sạch", r.status === 200 && r.body.blocked === true && r.body.note === "thử b", JSON.stringify(r.body));
  t("email lạ → 404; thiếu người → 400; phút sai → 400; blocked không phải bool → 400",
    (await admin("POST", "/api/admin/ng-ai/user", { email: "la@x.vn", blocked: true })).status === 404 && (await admin("POST", "/api/admin/ng-ai/user", {})).status === 400 &&
    (await admin("POST", "/api/admin/ng-ai/user", { id: UID, minutes: 999 })).status === 400 && (await admin("POST", "/api/admin/ng-ai/user", { id: UID, blocked: "yes" })).status === 400);
  t("check sau chặn → blocked (cache đã xoá khi admin đổi)", (await ctl.check(UID)).blocked === true);
  r = await admin("POST", "/api/admin/ng-ai/user", { id: UID, blocked: false, minutes: 90 });
  t("bỏ chặn + đè 90 phút; ghi chú cũ được giữ", r.body.blocked === false && r.body.minutes === 90 && r.body.note === "thử b");
  const c = await ctl.check(UID);
  t("check → {blocked:false, minutes:90}", c.blocked === false && c.minutes === 90);
  r = await admin("POST", "/api/admin/ng-ai/user", { id: UID, minutes: null });
  t("minutes:null → bỏ đè", r.body.minutes === null);

  /* cổng roleplay: chặn / ghi sổ lượt */
  const accounts = { "Bearer a": UID, "Bearer b": UID2 };
  const rp = [];
  installRp({ route: (m, re, fn) => rp.push({ re, fn }), out, limited, env: (k, d) => (k === "ANTHROPIC_API_KEY" ? "x" : d), ipHash: (x) => x },
    { aiCtrl: ctl, llm: async () => ({ obj: { mood: "neutral", reply: "Hi there!", tip_better: "", tip_why_vi: "", done: false, switch: "", heard_fix: "" }, usage: {} }),
      accountOf: async (h) => accounts[h.authorization] || "", minutesOf: async () => 30, log: () => {} });
  const turn = (auth) => rp.find((x) => x.re.test("/api/roleplay/turn")).fn({ body: { scenarioId: "coffee", lang: "en", level: "A2", userText: "I want a latte", history: [] }, ip: "5.5.5.5", headers: { authorization: auth } });
  const flush = () => new Promise((res) => setTimeout(res, 10));
  t("tài khoản không bị chặn: lượt chạy bình thường và vào sổ", (await turn("Bearer b")).status === 200 && (await flush(), (usage.get(UID2) || {}).turns === 1), JSON.stringify(usage.get(UID2)));
  await admin("POST", "/api/admin/ng-ai/user", { id: UID, blocked: true });
  const x = await turn("Bearer a");
  t("tài khoản bị chặn: 403 {error:'blocked', fallback:true}, không gọi AI", x.status === 403 && x.body.error === "blocked" && x.body.fallback === true, x.status + " " + JSON.stringify(x.body));
  await flush();
  t("lượt bị chặn vào sổ 'blocked', không tính 'turns'", (usage.get(UID) || {}).blocked === 1 && !(usage.get(UID) || {}).turns, JSON.stringify(usage.get(UID)));
  t("tài khoản khác không bị ảnh hưởng", (await turn("Bearer b")).status === 200);
  await admin("POST", "/api/admin/ng-ai/user", { id: UID, blocked: false, minutes: 1 });
  counts.clear();
  const first = await turn("Bearer a"); let last = first, n = 1;
  while (last.status === 200 && n < 20) { last = await turn("Bearer a"); n++; }
  t("đè phút = 1 → trần ngày thấp hơn gói 30 phút (bị 429 time_limit sau vài lượt)", first.status === 200 && last.status === 429 && last.body.error === "time_limit" && last.body.minutes === 1 && n <= 8, "n=" + n + " " + JSON.stringify(last.body));
  t("không có aiCtrl (chưa nối) → roleplay chạy như cũ", await (async () => {
    const rp2 = [];
    installRp({ route: (m, re, fn) => rp2.push({ re, fn }), out, limited, env: (k, d) => (k === "ANTHROPIC_API_KEY" ? "x" : d), ipHash: (y) => y }, { llm: async () => ({ obj: { mood: "neutral", reply: "Hi!", tip_better: "", tip_why_vi: "", done: false, switch: "", heard_fix: "" }, usage: {} }), accountOf: async () => UID, log: () => {} });
    return (await rp2.find((y) => y.re.test("/api/roleplay/turn")).fn({ body: { scenarioId: "coffee", lang: "en", level: "A2", userText: "hi", history: [] }, ip: "6.6.6.6", headers: {} })).status === 200;
  })());
  console.log(bad ? "✗ " + bad + " lỗi, " + ok + " đạt" : "✓ " + ok + " ca đạt");
  process.exit(bad ? 1 : 0);
})();
