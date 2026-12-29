/* Kiểm webhook SePay (server/bank-webhook.js) qua app.handle thật, CSDL GIẢ trong bộ nhớ. Không mạng, không Postgres, không khoá thật.
   Chạy: node scripts/check-bank-webhook.js */
"use strict";
let bad = 0, total = 0; const ok = (c, m) => { total++; if (!c) { bad++; console.log("✗", m); } };

/* ===== CSDL giả: ghi lại MỌI câu lệnh và transaction ===== */
const S = { orders: {}, txs: {}, grants: [] }, log = [];
const query = async (text, p = []) => {
  const t = text.replace(/\s+/g, " ").trim().toLowerCase(); log.push(t);
  if (t.startsWith("select * from orders where code")) return { rows: Object.values(S.orders).filter(o => o.code === p[0]).map(o => ({ ...o })) };
  if (t.startsWith("insert into txs")) {
    if (S.txs[p[0]]) return { rows: [], rowCount: 0 };
    S.txs[p[0]] = { amount: p[1], orderId: p[4], result: p[5] }; return { rows: [{ id: p[0] }], rowCount: 1 };
  }
  const g = /^insert into (passes|learn_passes|ng_passes)\(/.exec(t);
  if (g) { S.grants.push({ table: g[1], user: p[0], days: p[1], plan: p[2] }); return { rows: [{ exp: new Date(Date.now() + p[1] * 86400000) }] }; }
  if (t.startsWith("update orders set status = 'paid'")) { Object.assign(S.orders[p[0]], { status: "paid", tx_id: p[2] }); return { rows: [] }; }
  throw new Error("fake db: câu lệnh chưa hỗ trợ: " + t.slice(0, 80));
};
const fdb = { query, tx: async fn => { log.push("begin"); return fn({ query }); }, getPool() { throw new Error("no pool"); } };
const dbPath = require.resolve("../server/db.js");
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: fdb };

const KEY = "k".repeat(16), ACC = "0000000000";
Object.assign(process.env, { DEV_RELOAD: "1", DATABASE_URL: "postgres://fake", TOKEN_SECRET: "x".repeat(40), SEPAY_API_KEY: KEY, BANK_BIN: "970436", BANK_ACCOUNT: ACC });
delete process.env.LEARN_TEST_PRICE;
const app = require("../server/app.js");

const order = (code, plan, amount, status = "pending") => { const id = "o_" + code; S.orders[id] = { id, code, plan, amount, status, user_id: "u_" + code }; return id; };
const hook = (body, auth = "Apikey " + KEY) => app.handle({ method: "POST", pathname: "/api/webhook/sepay", headers: { authorization: auth }, ip: "1.2.3.4",
  bodyText: JSON.stringify({ transferType: "in", accountNumber: ACC, content: "", ...body }) });
const is200 = r => r.status === 200 && r.body.success === true;
const printed = [];

(async () => {
  for (const k of ["log", "error", "warn", "info"]) { const f = console[k]; console[k] = (...a) => (String(a[0]).startsWith("✗") || String(a[0]).startsWith("✓") ? f(...a) : printed.push(a.join(" "))); }

  let r = await hook({ id: "a1", transferAmount: 9000 }, "Apikey sai"); ok(r.status === 401 && !log.length, "sai Apikey phải 401, không đụng DB");
  r = await hook({ id: "a2", transferAmount: 9000, transferType: "out" }); ok(is200(r) && !log.length, "tiền ra: bỏ qua");

  /* khoản không liên quan: không một câu lệnh DB nào */
  for (const [id, amount, extra] of [["p1", 500000, {}], ["p2", 62036680, { content: "luong thang 12" }], ["p3", 500000, { accountNumber: "999" }]]) {
    r = await hook({ id, transferAmount: amount, ...extra }); ok(is200(r) && !log.length && !S.txs[id], id + " (" + amount + " không mã): không được chạy DB/không lưu");
  }
  ok(!printed.length, "khoản không liên quan: không được ghi log");

  /* mã đúng, đủ tiền → cấp đúng một lần cho từng loại */
  for (const [kind, code, plan, amount, table] of [["game", "NPAAAAAAA2", "month", 36000, "passes"], ["learn", "NPBBBBBBB3", "learn_month", 99000, "learn_passes"], ["ngai", "NPCCCCCCC4", "ngai30_month", 79000, "ng_passes"]]) {
    const oid = order(code, plan, amount), n = S.grants.length, id = "g_" + kind;
    r = await hook({ id, transferAmount: amount, content: "CK " + code.toLowerCase() + " cam on" });
    ok(is200(r) && S.txs[id] && S.txs[id].result === "granted" && S.txs[id].orderId === oid, kind + ": granted");
    ok(S.grants.length === n + 1 && S.grants[n].table === table && S.orders[oid].status === "paid", kind + ": cấp đúng bảng " + table);
    r = await hook({ id, transferAmount: amount, content: code }); ok(is200(r) && S.grants.length === n + 1 && S.txs[id].result === "granted", kind + ": gọi lại cùng id không cấp lần 2");
  }

  const g0 = S.grants.length;
  order("NPDDDDDDD5", "week", 18000);
  r = await hook({ id: "u1", transferAmount: 10000, content: "NPDDDDDDD5" }); ok(is200(r) && S.txs.u1.result === "underpaid", "thiếu tiền: underpaid");
  r = await hook({ id: "d1", transferAmount: 36000, content: "NPAAAAAAA2" }); ok(is200(r) && S.txs.d1.result === "duplicate", "đơn đã trả: duplicate");
  r = await hook({ id: "n1", transferAmount: 500000, content: "NPEEEEEEE6" }); ok(is200(r) && S.txs.n1 && S.txs.n1.result === "unmatched", "có mã không thấy đơn: unmatched có lưu");

  /* không mã nhưng đúng giá một gói (mỗi bảng giá một mẫu) */
  for (const [id, amount] of [["q1", 9000], ["q2", 249000], ["q3", 1990000]]) { r = await hook({ id, transferAmount: amount }); ok(is200(r) && S.txs[id] && S.txs[id].result === "unmatched", amount + " không mã: unmatched có lưu"); }
  r = await hook({ id: "t0", transferAmount: 1000 }); ok(is200(r) && !S.txs.t0, "1000 khi tắt LEARN_TEST_PRICE: không lưu");
  process.env.LEARN_TEST_PRICE = "on";
  r = await hook({ id: "t1", transferAmount: 1000 }); ok(is200(r) && S.txs.t1 && S.txs.t1.result === "unmatched", "1000 khi bật LEARN_TEST_PRICE: có lưu");
  delete process.env.LEARN_TEST_PRICE;

  order("NPFFFFFFF7", "month", 36000);
  r = await hook({ id: "w1", transferAmount: 36000, content: "NPFFFFFFF7", accountNumber: "999" });
  ok(is200(r) && S.txs.w1.result === "wrong_account" && S.txs.w1.orderId === null && S.orders.o_NPFFFFFFF7.status === "pending", "sai tài khoản có mã: wrong_account, không cấp");
  r = await hook({ id: "w2", transferAmount: 12345, accountNumber: "999" }); ok(is200(r) && !S.txs.w2, "sai tài khoản, không mã, tiền lạ: không lưu");
  ok(S.grants.length === g0, "các ca lỗi không được cấp gói");

  for (const [id, amount] of [["e1", "abc"], ["e2", 0], ["e3", -5], ["e4", undefined]]) { const n = log.length; r = await hook({ id, transferAmount: amount }); ok(r.status === 400 && log.length === n, "số tiền lỗi " + amount + ": 400"); }

  if (bad) { console.log("✗ " + bad + "/" + total + " ca lỗi"); process.exit(1); }
  console.log("✓ webhook SePay: " + total + " kiểm tra đạt"); process.exit(0);
})().catch(e => { process.stdout.write("✗ " + (e && e.stack || e) + "\n"); process.exit(1); });
