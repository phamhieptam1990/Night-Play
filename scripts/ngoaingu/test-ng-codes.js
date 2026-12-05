"use strict";
/* Thử toàn bộ luồng mã sự kiện AI Ngoại Ngữ trên server dev ĐANG CHẠY (cần DB dev đã có migration 014 + NGAI=on, ADMIN_KEY dev):
     (ENV_FILE=server/.env.development NGAI=on PORT=3100 node server/server.js &) ; node scripts/ngoaingu/test-ng-codes.js
   Tạo mã → nhập mã (đúng/sai/hết lượt/chưa tới ngày/hết hạn/thu hồi) → token dùng được ở /api/pass?product=ngai. Dọn dữ liệu thử ở cuối. */
const assert = require("assert"), crypto = require("crypto");
const BASE = process.env.BASE || "http://localhost:3100", ADMIN = process.env.ADMIN_KEY || "dev-admin-key";
let n = 0;
const ok = (name, c) => (assert.ok(c, name), n++, console.log("  ✓ " + name));
const j = async (path, { method = "GET", body, headers = {} } = {}) => {
  const r = await fetch(BASE + path, { method, headers: { "Content-Type": "application/json", ...headers }, body: body ? JSON.stringify(body) : undefined });
  let d = {}; try { d = await r.json(); } catch (e) {}
  return { s: r.status, d };
};
const adm = (p, body) => j("/api/admin/" + p, { method: body ? "POST" : "GET", body, headers: { Authorization: "Bearer " + ADMIN } });
const device = () => { const { publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" }); const k = publicKey.export({ format: "jwk" }); return Buffer.from(JSON.stringify({ kty: k.kty, crv: k.crv, x: k.x, y: k.y })).toString("base64url"); };
const redeem = (code, pub, tok) => j("/api/ngai/redeem", { method: "POST", body: { code }, headers: { "X-Device-Pub": pub, ...(tok ? { Authorization: "Bearer " + tok } : {}) } });
const day = 86400000, iso = ms => new Date(Date.now() + ms).toISOString();
const mk = (o) => adm("ng-codes", { name: "Thử " + Math.random().toString(36).slice(2, 6), minutes: 60, days: 7, starts: iso(-day), ends: iso(day), max: 5, ...o });

(async () => {
  const list0 = await adm("ng-codes");
  ok("admin xem danh sách (200, có migration)", list0.s === 200 && !list0.d.migration && Array.isArray(list0.d.codes));
  ok("không có khoá admin → 401", (await j("/api/admin/ng-codes")).s === 401);
  ok("phút sai → 400", (await mk({ minutes: 45 })).s === 400 && (await mk({ days: 0 })).s === 400 && (await mk({ max: 0 })).s === 400 && (await mk({ name: "  " })).s === 400);
  ok("ngày kết thúc trước bắt đầu → 400", (await mk({ ends: iso(-2 * day) })).s === 400);
  ok("mã tự đặt sai định dạng → 400", (await mk({ code: "a!" })).s === 400);
  const a = await mk({ minutes: 60, days: 7, max: 2 });
  ok("tạo mã tự sinh (6 ký tự)", a.s === 200 && /^[A-HJ-NP-Z2-9]{6}$/.test(a.d.code));
  const custom = "TEST" + String(Date.now()).slice(-5);
  ok("tạo mã tự đặt", (await mk({ code: custom.toLowerCase() })).d.code === custom);
  ok("trùng mã → 409", (await mk({ code: custom })).s === 409);

  const p1 = device(), p2 = device(), p3 = device();
  ok("thiếu khoá thiết bị → 400 need_device", (await j("/api/ngai/redeem", { method: "POST", body: { code: a.d.code } })).d.error === "need_device");
  ok("mã sai → 404", (await redeem("ZZZZZZ", p1)).s === 404);
  ok("mã định dạng sai → 400", (await redeem("!", p1)).s === 400);
  const r1 = await redeem(a.d.code.toLowerCase().replace(/(...)(...)/, "$1 $2"), p1);   // gõ thường + có dấu cách vẫn nhận
  ok("nhập mã đúng → token, 60 phút, 7 ngày", r1.s === 200 && r1.d.token && r1.d.minutes === 60 && /^ngai60_event$/.test(r1.d.plan) && Math.abs(r1.d.exp - (Date.now() + 7 * day)) < 60000);
  const body = JSON.parse(Buffer.from(r1.d.token.split(".")[0], "base64url").toString());   // chữ ký thiết bị cần khoá riêng: thử chạy thật ở trình duyệt (tệp thử puppeteer), ở đây kiểm nội dung token
  ok("token gói AI: a=ngai, gắn khoá thiết bị, đúng gói", body.a === "ngai" && body.k && body.p === "ngai60_event");
  const r1b = await redeem(a.d.code, p1);
  ok("cùng thiết bị nhập lại → cấp lại token, không cộng lượt, không gia hạn", r1b.s === 200 && r1b.d.again === true && Math.abs(r1b.d.exp - r1.d.exp) < 1000);
  const r2 = await redeem(a.d.code, p2);
  ok("thiết bị 2 nhập → được (lượt 2/2)", r2.s === 200 && r2.d.token && r2.d.token !== r1.d.token);
  const r3 = await redeem(a.d.code, p3);
  ok("hết lượt → 400 full", r3.s === 400 && r3.d.error === "full");
  const list = (await adm("ng-codes")).d.codes.find((c) => c.code === a.d.code);
  ok("danh sách: uses=2, status full", list && list.uses === 2 && list.status === "full");

  const future = await mk({ starts: iso(day), ends: iso(2 * day) });
  ok("chưa tới ngày → 400 not_started", (await redeem(future.d.code, device())).d.error === "not_started");
  const past = await mk({ starts: iso(-3 * day), ends: iso(-day) });
  ok("hết hạn nhập → 400 expired", (await redeem(past.d.code, device())).d.error === "expired");

  const rv = await mk({ minutes: 30, days: 3 });
  const pr = device();
  ok("mã mới nhập được", (await redeem(rv.d.code, pr)).s === 200);
  await adm("ng-codes/" + rv.d.id + "/revoke", { revoked: true });
  ok("thu hồi → thiết bị mới nhận 404 (giống mã sai)", (await redeem(rv.d.code, device())).s === 404);
  await adm("ng-codes/" + rv.d.id + "/revoke", { revoked: false });
  ok("khôi phục → nhập lại được", (await redeem(rv.d.code, device())).s === 200);

  // đã có gói: mã bậc thấp hơn chỉ cộng hạn (giữ bậc cao), mã bậc cao hơn nâng bậc
  const hi = await mk({ minutes: 120, days: 10 }), lo = await mk({ minutes: 30, days: 5 });
  const pu = device(), u1 = await redeem(hi.d.code, pu);
  const u2 = await redeem(lo.d.code, pu, u1.d.token);
  ok("có 120 phút, nhập mã 30 → vẫn 120, hạn cộng dồn (~15 ngày)", u2.d.minutes === 120 && u2.d.exp - u1.d.exp > 4.9 * day && u2.d.exp - u1.d.exp < 5.1 * day);
  const mid = await mk({ minutes: 60, days: 2 }), pv = device(), v1 = await redeem(lo.d.code, pv);
  const v2 = await redeem(mid.d.code, pv, v1.d.token);
  ok("có 30 phút, nhập mã 60 → nâng 60, hạn cộng dồn", v1.d.minutes === 30 && v2.d.minutes === 60 && v2.d.exp > v1.d.exp);

  // giới hạn thử: > 10 lần/10 phút theo thiết bị → 429
  const pb = device(); let last;
  for (let i = 0; i < 12; i++) last = await redeem("AAAAAA", pb);
  ok("thử mã liên tục → 429", last.s === 429);

  // dọn: xoá mã + tài khoản ẩn danh thử
  await new Promise((r) => setTimeout(r, 10));
  console.log("\n" + n + " kiểm tra đạt. (Mã thử còn trong DB dev, tên bắt đầu 'Thử'; dọn bằng cách thu hồi nếu cần.)");
})().catch((e) => { console.error("✗", e.message); process.exit(1); });
