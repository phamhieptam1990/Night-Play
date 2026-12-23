"use strict";
/* ADMIN: lượt truy cập theo từng site (Học Vui = learn, Học Vui Ngoại Ngữ = ngoaingu, và các site khác để so sánh) + lượt AI mỗi ngày.
   GET /api/admin/sites?days=14 → {days, sites:[{site, total, today, avg, series:[{day, views}]}], ai:[{day, turns, stt, users}]}.
   Nguồn: stats_daily (ẩn danh, chỉ đếm lượt mở trang qua shared/track.js) + ng_ai_usage (migration 019; thiếu bảng thì ai = []). */
const TZ = "Asia/Ho_Chi_Minh";
const SITES = ["learn", "ngoaingu", "home", "popplay", "cozyplay", "subscribe", "vutru", "titanic", "rubik"];
const SEO_SITES = ["vutru", "titanic", "rubik"];

module.exports = function install({ route, out, adminGuard, db, noTable }) {
  route("GET", /^\/api\/admin\/sites$/, async ({ headers, ip, query }) => {
    const denied = await adminGuard(headers, ip); if (denied) return denied;
    const days = Math.min(90, Math.max(1, parseInt(query.get("days"), 10) || 14));
    const { rows } = await db.query(`select to_char(d, 'YYYY-MM-DD') as day, s.site, coalesce(sum(t.views), 0)::int views
      from generate_series((now() at time zone $1)::date - ($2::int - 1), (now() at time zone $1)::date, interval '1 day') d
      cross join unnest($3::text[]) as s(site)
      left join stats_daily t on t.day = d::date and t.site = s.site and t.game = ''
      group by d, s.site order by d`, [TZ, days, SITES]);
    const sites = SITES.map((site) => {
      const series = rows.filter((r) => r.site === site).map((r) => ({ day: r.day, views: r.views }));
      const total = series.reduce((a, r) => a + r.views, 0);
      return { site, total, today: series.length ? series[series.length - 1].views : 0, avg: Math.round((total / days) * 10) / 10, series };
    });
    /* top trang hướng dẫn SEO của 3 mảng (game = "seo-<slug>"), 7 và 30 ngày */
    const { rows: seoRows } = await db.query(`select site, substr(game, 5) as page,
        coalesce(sum(views) filter (where day >= (now() at time zone $1)::date - 6), 0)::int d7, coalesce(sum(views), 0)::int d30
      from stats_daily where site = any($2::text[]) and game like 'seo-%' and day >= (now() at time zone $1)::date - 29
      group by site, game order by d30 desc`, [TZ, SEO_SITES]);
    const seo = {}; for (const s of SEO_SITES) seo[s] = seoRows.filter((r) => r.site === s).slice(0, 15).map((r) => ({ page: r.page, d7: r.d7, d30: r.d30 }));
    let ai = [];
    try {
      ({ rows: ai } = await db.query(`select to_char(d, 'YYYY-MM-DD') as day, coalesce(sum(a.turns), 0)::int turns, coalesce(sum(a.stt), 0)::int stt, count(distinct a.user_id)::int users
        from generate_series((now() at time zone $1)::date - ($2::int - 1), (now() at time zone $1)::date, interval '1 day') d
        left join ng_ai_usage a on a.day = d::date group by d order by d`, [TZ, days]));
    } catch (e) { if (!noTable(e)) throw e; }
    return out(200, { days, sites, ai, seo });
  });
};
