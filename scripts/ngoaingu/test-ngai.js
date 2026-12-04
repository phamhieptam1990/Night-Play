"use strict";
/* Bộ thử gói AI Ngoại Ngữ (server/ngai.js): bảng giá, số phút theo gói, minutesOf (tắt/không token/hết hạn/còn hạn), công tắc NGAI. Không cần DB thật. Chạy: node scripts/ngoaingu/test-ngai.js */
const assert = require("assert");
const N = require("../../server/ngai.js");
let n = 0;
const t = (name, ok) => (assert.ok(ok, name), n++, console.log("  ✓ " + name));
const FUT = Date.now() + 86400000;
function make(envv, row, tokOk = true, verdict = "ok") {
  const routes = [];
  const d = {
    route: (m, re, fn) => routes.push({ m, re, fn }), out: (status, body) => ({ status, body }), noTable: () => false,
    db: { query: async () => ({ rows: row ? [row] : [] }) },
    readToken: () => (tokOk ? { u: "u1" } : null), deviceVerdict: async () => verdict, ctxOf: () => ({}), bearerOf: () => "tok",
    env: (k, dflt) => (k in envv ? envv[k] : dflt)
  };
  return { api: N(d), routes };
}
const P = N.PLANS_NGAI;
t("6 mã gói: 3 bậc × (tháng, năm)", Object.keys(P).length === 6 && [30, 60, 120].every(m => P["ngai" + m + "_month"] && P["ngai" + m + "_year"]));
t("tháng 30 ngày, năm 365 ngày", Object.keys(P).every(k => P[k].days === (k.endsWith("_month") ? 30 : 365)));
t("năm rẻ hơn 12 tháng", [30, 60, 120].every(m => P["ngai" + m + "_year"].amount < 12 * P["ngai" + m + "_month"].amount));
t("số phút theo gói", N.minutesOfPlan("ngai60_year") === 60 && N.minutesOfPlan("ngai120_month") === 120 && N.minutesOfPlan("zzz") === 0);
(async () => {
  let m = make({ NGAI: "off" }, { exp: new Date(FUT), plan: "ngai60_month" });
  t("NGAI tắt → 0 phút (miễn phí)", (await m.api.minutesOf({})) === 0);
  m = make({ NGAI: "on" }, { exp: new Date(FUT), plan: "ngai60_month" });
  t("còn hạn gói 60 → 60 phút", (await m.api.minutesOf({})) === 60);
  m = make({ NGAI: "on" }, { exp: new Date(Date.now() - 1000), plan: "ngai60_month" });
  t("hết hạn → 0", (await m.api.minutesOf({})) === 0);
  m = make({ NGAI: "on" }, null);
  t("chưa có gói → 0", (await m.api.minutesOf({})) === 0);
  m = make({ NGAI: "on" }, { exp: new Date(FUT), plan: "ngai120_year" }, false);
  t("không có token → 0", (await m.api.minutesOf({})) === 0);
  m = make({ NGAI: "on" }, { exp: new Date(FUT), plan: "ngai120_year" }, true, "revoked");
  t("thiết bị bị thu hồi → 0", (await m.api.minutesOf({})) === 0);
  m = make({ NGAI: "off" }, null);
  const r = await m.routes.find(x => x.re.test("/api/ngai/plans")).fn({});
  t("/api/ngai/plans tắt → 404 ngai_off", r.status === 404 && r.body.error === "ngai_off");
  m = make({ NGAI: "on" }, null);
  const r2 = await m.routes.find(x => x.re.test("/api/ngai/plans")).fn({});
  t("/api/ngai/plans bật → 6 gói", r2.status === 200 && r2.body.plans.length === 6);
  console.log("✓ tất cả đạt (" + n + " kiểm)");
})();
