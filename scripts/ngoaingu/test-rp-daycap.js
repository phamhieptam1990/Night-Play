"use strict";
/* Trần NGÀY của AI nhập vai (server/roleplay.js gate): người có gói → theo TÀI KHOẢN (userOf), đổi phiên/IP vẫn chung một bộ đếm; người miễn phí → theo khoá phiên.
   Chạy: node scripts/ngoaingu/test-rp-daycap.js */
const install = require("../../server/roleplay");
const counts = new Map();
const limited = async (key, max) => { const n = (counts.get(key) || 0) + 1; counts.set(key, n); return n > max; };
const out = (status, body, type) => ({ status, body, type });
const rts = [];
install({ route: (m, re, fn) => rts.push({ re, fn }), out, limited, env: (k, d) => (k === "ANTHROPIC_API_KEY" ? "x" : d), ipHash: (x) => x },
  { llm: async () => ({ obj: { mood: "neutral", reply: "Hi there!", tip_better: "", tip_why_vi: "", done: false, switch: "", heard_fix: "" }, usage: {} }),
    minutesOf: async () => 1,   // gói 1 phút/ngày → trần 2 lượt/ngày (ROLEPLAY_TURNS_PER_MIN = 2)
    accountOf: async (h) => h["x-test-user"] || "", log: () => {} });
const turn = (headers, ip) => rts.find((x) => x.re.test("/api/roleplay/turn")).fn({ body: { scenarioId: "coffee", lang: "en", level: "A2", userText: "I want a latte", history: [] }, ip, headers });
let ok = 0, bad = 0;
const t = (n, c, x) => (c ? (ok++, console.log("  ✓ " + n)) : (bad++, console.log("  ✗ " + n + (x ? " → " + x : ""))));
(async () => {
  const a = await turn({ "x-test-user": "42" }, "1.1.1.1"), b = await turn({ "x-test-user": "42" }, "2.2.2.2"), c = await turn({ "x-test-user": "42" }, "3.3.3.3");
  t("tài khoản gói: lượt 1 và 2 (khác IP) được phép", a.status === 200 && b.status === 200, a.status + "/" + b.status);
  t("tài khoản gói: lượt 3 từ IP/phiên khác vẫn bị trần ngày chặn (time_limit)", c.status === 429 && (c.body || {}).error === "time_limit", c.status + " " + JSON.stringify(c.body).slice(0, 60));
  const d = await turn({ "x-test-user": "99" }, "1.1.1.1");
  t("tài khoản gói khác, cùng IP: không bị chặn oan", d.status === 200, String(d.status));
  console.log(bad ? "✗ " + bad + " lỗi, " + ok + " đạt" : "✓ " + ok + " ca đạt");
  process.exit(bad ? 1 : 0);
})();
