"use strict";
/* KIỂM SOÁT AI NGOẠI NGỮ THEO TÀI KHOẢN (admin). Bảng ng_ai_usage (lượt dùng/ngày) + ng_ai_ctrl (chặn / đè số phút) — migration 019.
   - roleplay.js gọi check(uid) ở cổng hạn mức (chặn hoặc đè phút/ngày) và record(uid, kind) khi lượt qua cổng; roleplay-stt.js tương tự.
   - Chỉ có tài khoản (gói trả phí hoặc email+OTP) mới có uid; người chưa đăng nhập vẫn chỉ bị giới hạn theo thiết bị/IP như cũ.
   - Thiếu bảng (chưa chạy migration) hoặc lỗi DB → check trả {} (không chặn ai), record im lặng: AI không bao giờ hỏng vì phần kiểm soát này.
   - Admin (Bearer ADMIN_KEY): GET /api/admin/ng-ai (tổng quan + danh sách), POST /api/admin/ng-ai/user (chặn / bỏ chặn / đè phút / ghi chú theo email hoặc mã). */
const TZ = "Asia/Ho_Chi_Minh";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CACHE_MS = 20000;   // trạng thái chặn có hiệu lực sau tối đa ~20 giây (mỗi tiến trình nhớ riêng; đỡ một vòng DB mỗi lượt)
const iso = (v) => (v ? new Date(v).toISOString() : null);

module.exports = function install({ route, out, limited, adminGuard, db, noTable }) {
  const cache = new Map();   // uid → {at, v}
  const mig = { error: "migration_required" };

  /* {blocked, minutes?} của một tài khoản; {} nếu không có gì đặc biệt hoặc lỗi */
  async function check(uid) {
    if (!uid) return {};
    const c = cache.get(uid);
    if (c && Date.now() - c.at < CACHE_MS) return c.v;
    let v = {};
    try {
      const { rows: [r] } = await db.query("select blocked, minutes from ng_ai_ctrl where user_id = $1", [uid]);
      if (r) v = { blocked: !!r.blocked, minutes: r.minutes || 0 };
    } catch (e) { return {}; }
    if (cache.size > 5000) cache.clear();
    cache.set(uid, { at: Date.now(), v });
    return v;
  }
  /* ghi một lượt dùng; kind: turns | stt | blocked. Không chờ, không ném lỗi. */
  function record(uid, kind) {
    if (!uid || !["turns", "stt", "blocked"].includes(kind)) return;
    db.query(`insert into ng_ai_usage(user_id, day, ${kind}) values ($1, (now() at time zone $2)::date, 1)
      on conflict (user_id, day) do update set ${kind} = ng_ai_usage.${kind} + 1`, [uid, TZ]).catch(() => {});
  }

  const EMAIL = "(select i.email from identities i where i.user_id = u.id and i.email is not null order by (i.provider = 'email') desc, i.id limit 1)";
  const rowOut = (r) => ({
    id: r.id, email: r.email || null, plan: r.plan || null, planActive: !!(r.exp && +new Date(r.exp) > Date.now()),
    blocked: !!r.blocked, minutes: r.cminutes || null, note: r.note || "",
    today: { turns: r.t_turns || 0, stt: r.t_stt || 0, blocked: r.t_blocked || 0 },
    period: { turns: r.p_turns || 0, stt: r.p_stt || 0, blocked: r.p_blocked || 0 },
    lastDay: r.last_day ? String(r.last_day).slice(0, 10) : null,
  });

  route("GET", /^\/api\/admin\/ng-ai$/, async ({ headers, ip, query }) => {
    const denied = await adminGuard(headers, ip); if (denied) return denied;
    const days = Math.min(90, Math.max(1, parseInt(query.get("days"), 10) || 7));
    const q = String(query.get("q") || "").trim().slice(0, 80);
    const only = query.get("only") === "blocked" ? "blocked" : "";
    const sort = query.get("sort") === "recent" ? "recent" : query.get("sort") === "stt" ? "stt" : "turns";
    const params = [TZ, days], where = [];
    if (q) { params.push("%" + q.replace(/[\\%_]/g, "\\$&") + "%", q.toLowerCase()); where.push(`(${EMAIL} ilike $${params.length - 1} or u.id::text = $${params.length})`); }
    if (only) where.push("c.blocked");
    try {
      const [sum, list] = await Promise.all([
        db.query(`select
            count(distinct user_id) filter (where day = (now() at time zone $1)::date)::int users_today,
            coalesce(sum(turns) filter (where day = (now() at time zone $1)::date), 0)::int turns_today,
            coalesce(sum(stt) filter (where day = (now() at time zone $1)::date), 0)::int stt_today,
            coalesce(sum(blocked) filter (where day = (now() at time zone $1)::date), 0)::int blocked_today,
            count(distinct user_id)::int users_period, coalesce(sum(turns), 0)::int turns_period, coalesce(sum(stt), 0)::int stt_period
          from ng_ai_usage where day > (now() at time zone $1)::date - $2::int`, [TZ, days]),
        db.query(`select u.id, ${EMAIL} as email, p.plan, p.exp, c.blocked, c.minutes as cminutes, c.note,
            coalesce(sum(a.turns) filter (where a.day = (now() at time zone $1)::date), 0)::int t_turns,
            coalesce(sum(a.stt) filter (where a.day = (now() at time zone $1)::date), 0)::int t_stt,
            coalesce(sum(a.blocked) filter (where a.day = (now() at time zone $1)::date), 0)::int t_blocked,
            coalesce(sum(a.turns), 0)::int p_turns, coalesce(sum(a.stt), 0)::int p_stt, coalesce(sum(a.blocked), 0)::int p_blocked,
            to_char(max(a.day), 'YYYY-MM-DD') as last_day
          from users u
          left join ng_ai_usage a on a.user_id = u.id and a.day > (now() at time zone $1)::date - $2::int
          left join ng_ai_ctrl c on c.user_id = u.id
          left join ng_passes p on p.user_id = u.id
          where (a.user_id is not null or c.user_id is not null)${where.length ? " and " + where.join(" and ") : ""}
          group by u.id, p.plan, p.exp, c.blocked, c.minutes, c.note
          order by ${sort === "recent" ? "max(a.day) desc nulls last, p_turns desc" : sort === "stt" ? "p_stt desc, p_turns desc" : "p_turns desc, p_stt desc"}
          limit 100`, params),
      ]);
      const { rows: [bl] } = await db.query("select count(*)::int n from ng_ai_ctrl where blocked");
      const s = sum.rows[0];
      return out(200, { days, summary: { usersToday: s.users_today, turnsToday: s.turns_today, sttToday: s.stt_today, blockedToday: s.blocked_today, usersPeriod: s.users_period, turnsPeriod: s.turns_period, sttPeriod: s.stt_period, blockedAccounts: bl.n }, users: list.rows.map(rowOut) });
    } catch (e) { if (noTable(e)) return out(200, { days, migration: true, summary: {}, users: [] }); throw e; }
  });

  /* body: {email | id, blocked?: bool, minutes?: 1..480 | null, note?: string}. Chỉ trường có trong body mới đổi. */
  route("POST", /^\/api\/admin\/ng-ai\/user$/, async ({ body, headers, ip }) => {
    const denied = await adminGuard(headers, ip); if (denied) return denied;
    if (await limited("ngaictl:" + ip, 120, 3600000)) return out(429, { error: "rate_limited" });
    const b = body || {};
    const has = (k) => Object.prototype.hasOwnProperty.call(b, k);
    if (has("blocked") && typeof b.blocked !== "boolean") return out(400, { error: "bad_blocked" });
    let minutes = null;
    if (has("minutes") && b.minutes !== null) { minutes = Number(b.minutes); if (!Number.isInteger(minutes) || minutes < 1 || minutes > 480) return out(400, { error: "bad_minutes" }); }
    const note = has("note") ? String(b.note || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 200) : null;
    try {
      let id = String(b.id || "");
      if (!UUID.test(id)) {
        const email = String(b.email || "").trim().toLowerCase();
        if (!email || email.length > 254) return out(400, { error: "need_user" });
        const { rows: [r] } = await db.query("select user_id from identities where lower(email) = $1 order by (provider = 'email') desc limit 1", [email]);
        if (!r) return out(404, { error: "user_not_found" });
        id = r.user_id;
      } else if (!(await db.query("select 1 from users where id = $1", [id])).rowCount) return out(404, { error: "user_not_found" });
      const { rows: [prev] } = await db.query("select blocked, minutes, note from ng_ai_ctrl where user_id = $1", [id]);
      const next = {
        blocked: has("blocked") ? b.blocked : prev ? prev.blocked : false,
        minutes: has("minutes") ? minutes : prev ? prev.minutes : null,
        note: note !== null ? note : prev ? prev.note : "",
      };
      await db.query(`insert into ng_ai_ctrl(user_id, blocked, minutes, note) values ($1, $2, $3, $4)
        on conflict (user_id) do update set blocked = $2, minutes = $3, note = $4, updated_at = now()`, [id, next.blocked, next.minutes, next.note]);
      cache.delete(id);
      return out(200, { ok: true, id, ...next });
    } catch (e) { if (noTable(e)) return out(503, mig); throw e; }
  });

  return { check, record };
};
