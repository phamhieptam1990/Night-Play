"use strict";
/* GÓI AI NGOẠI NGỮ: luyện nói với AI theo số phút mỗi ngày (30 / 60 / 120), mua theo THÁNG hoặc NĂM. Tách khỏi Night Pass game và Học Vui Plus:
   bảng riêng ng_passes (migration 012), token riêng (a:"ngai"). TẮT mặc định: chỉ chạy khi NGAI=on; tắt thì mọi đường /api/ngai/* trả 404 {error:"ngai_off"}.
   Server/roleplay.js nhận minutesOf(headers) để biết người gọi được bao nhiêu phút/ngày (không có gói → miễn phí). Thiết kế: docs/PLAN-NGOAINGU-AI-GOI-THOI-GIAN.md. */
/* Giá MẶC ĐỊNH (chủ site chọn mức "trung bình" 2026-12-04): tháng 79k/129k/199k, năm 790k/1.290k/1.990k (năm = 10 tháng). Muốn đổi: sửa đúng bảng này. */
const PLANS_NGAI = {
  ngai30_month:  { amount: 79000,   days: 30,  min: 30 },
  ngai30_year:   { amount: 790000,  days: 365, min: 30 },
  ngai60_month:  { amount: 129000,  days: 30,  min: 60 },
  ngai60_year:   { amount: 1290000, days: 365, min: 60 },
  ngai120_month: { amount: 199000,  days: 30,  min: 120 },
  ngai120_year:  { amount: 1990000, days: 365, min: 120 }
};
const isNgaiPlan = p => String(p).startsWith("ngai");
/* gói mua: tra bảng; gói cấp bằng mã sự kiện (server/ng-codes.js) tên "ngai<phút>_event" → đọc phút từ tên; "admin" = 120 */
const minutesOfPlan = p => { const m = /^ngai(30|60|120)_event$/.exec(String(p)); return PLANS_NGAI[p] ? PLANS_NGAI[p].min : m ? +m[1] : p === "admin" ? 120 : 0; };
const ms = x => (x ? new Date(x).getTime() : 0);

module.exports = function install(d) {
  const { route, out, noTable, db, readToken, deviceVerdict, ctxOf, bearerOf, env } = d;
  const on = () => String(env("NGAI", "off")).toLowerCase() === "on";
  const off = () => out(404, { error: "ngai_off" });

  async function stateOf(userId, q = db) {
    const { rows: [p] } = await q.query("select exp, plan from ng_passes where user_id = $1", [userId]);
    if (!p) return { active: false, exp: 0, plan: null, minutes: 0 };
    const active = ms(p.exp) > Date.now();
    return { active, exp: ms(p.exp), plan: p.plan, minutes: active ? minutesOfPlan(p.plan) : 0 };
  }
  /* cấp quyền: gọi trong transaction của webhook (đơn đã khoá). Mua thêm = cộng dồn hạn; bậc mới thay bậc cũ. */
  async function grant(c, order, txId) {
    const plan = PLANS_NGAI[order.plan];
    const { rows: [p] } = await c.query(
      `insert into ng_passes(user_id, exp, plan) values ($1, now() + make_interval(days => $2), $3)
       on conflict (user_id) do update set exp = greatest(now(), ng_passes.exp) + make_interval(days => $2), plan = $3, updated_at = now() returning exp`, [order.user_id, plan.days, order.plan]);
    await c.query("update orders set status = 'paid', paid_at = now(), exp = $2, tx_id = $3 where id = $1", [order.id, p.exp, txId]);
  }
  /* số phút/ngày của người gọi (0 = không có gói → roleplay dùng mức miễn phí). Không bao giờ ném lỗi: lỗi/thiếu bảng = miễn phí. */
  async function minutesOf(headers) {
    if (!on()) return 0;
    try {
      const t = readToken(bearerOf(headers), "ngai");
      if (!t || (await deviceVerdict(t, null)) !== "ok") return 0;
      return (await stateOf(t.u)).minutes;
    } catch (e) { return 0; }
  }
  async function passRoute(headers) {   // GET /api/pass?product=ngai
    if (!on()) return off();
    const t = readToken(bearerOf(headers), "ngai");
    if (!t) return out(401, { active: false, reason: "token" });
    const v = await deviceVerdict(t, ctxOf(headers));
    if (v !== "ok") return out(401, { active: false, reason: v, now: Date.now() });
    try { return out(200, { ...(await stateOf(t.u)), product: "ngai", now: Date.now() }); }
    catch (e) { if (noTable(e)) return out(503, { error: "migration_required" }); throw e; }
  }
  route("GET", /^\/api\/ngai\/plans$/, async () => {   // công khai, không dữ liệu cá nhân: trang mua gói AI
    if (!on()) return off();
    return out(200, { on: true, plans: Object.keys(PLANS_NGAI).map(id => ({ id, ...PLANS_NGAI[id] })) });
  });
  /* mã người dùng của gói AI (để đếm hạn mức theo TÀI KHOẢN, vd. STT đa ngôn ngữ); "" nếu không có gói hợp lệ. Không ném lỗi. */
  async function userOf(headers) {
    if (!on()) return "";
    try { const t = readToken(bearerOf(headers), "ngai"); return t && (await deviceVerdict(t, null)) === "ok" && (await stateOf(t.u)).minutes > 0 ? String(t.u) : ""; } catch (e) { return ""; }
  }
  return { PLANS_NGAI, isNgaiPlan, minutesOfPlan, plans: () => PLANS_NGAI, grant, stateOf, passRoute, minutesOf, userOf, on };
};
module.exports.PLANS_NGAI = PLANS_NGAI;
module.exports.minutesOfPlan = minutesOfPlan;
