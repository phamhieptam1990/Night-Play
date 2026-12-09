"use strict";
/* ĐỒNG BỘ TIẾN ĐỘ Ngoại Ngữ theo tài khoản email (token ngfree từ server/ng-free.js). Kế hoạch: docs/CHECKLIST-NGOAINGU-GIU-CHAN.md mục C.
   - GET  /api/ngai/sync        → {data:{khoá:chuỗi JSON}, v, t}   (chưa có gì: data {}, v 0)
   - POST /api/ngai/sync {data, base} → ghi bản đã GỘP ở trình duyệt. base = v mà client đã đọc; nếu server đã sang v khác (máy khác vừa ghi)
     trả 409 {error:"conflict", data, v} để client gộp lại rồi gửi lần nữa; không bao giờ ghi đè mù.
   (dùng POST thay PUT vì adapter app.js/server.js/worker chỉ đọc body của POST)
   Chỉ nhận khoá "ng-*" trong danh sách trắng, mỗi giá trị là CHUỖI JSON hợp lệ; tổng ≤ 200 KB. Chỉ tài khoản đăng nhập (NG_FREE=on). */
const MAX = 200 * 1024;
const KEYS = /^ng-(notebook|notebook-del|progress|sit|plan|activity|streak|goal|badges|stats|decks)$/;   // thêm khoá mới ở đây + SYNC_KEYS trong js/retention/sync-merge.js

function clean(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const o = {};
  let size = 0;
  for (const k of Object.keys(data)) {
    if (!KEYS.test(k)) continue;
    const s = data[k];
    if (typeof s !== "string") return null;
    try { JSON.parse(s); } catch (e) { return null; }
    size += s.length + k.length;
    if (size > MAX) return null;
    o[k] = s;
  }
  return o;
}

module.exports = function install(d) {
  const { route, out, limited, db, ipHash, noTable, ngFree } = d;
  const who = (headers) => ngFree.freeAccount(headers);

  route("GET", /^\/api\/ngai\/sync$/, async ({ headers, ip }) => {
    const u = who(headers);
    if (!u) return out(401, { error: "login" });
    if (await limited("sy:" + u, 60, 3600000)) return out(429, { error: "rate_limited" });
    try {
      const { rows: [r] } = await db.query("select data, v, updated_at from ng_sync where user_id = $1", [u]);
      return out(200, r ? { data: r.data, v: r.v, t: +new Date(r.updated_at) } : { data: {}, v: 0, t: 0 });
    } catch (e) { if (noTable(e)) return out(503, { error: "migration_required" }); throw e; }
  });

  route("POST", /^\/api\/ngai\/sync$/, async ({ headers, body, ip }) => {
    const u = who(headers);
    if (!u) return out(401, { error: "login" });
    if (await limited("sy:" + u, 60, 3600000)) return out(429, { error: "rate_limited" });
    const data = clean(body && body.data), base = Number.isInteger(body && body.base) ? body.base : -1;
    if (!data || base < 0) return out(400, { error: "bad_input" });
    try {
      const up = await db.tx(async (c) => {
        const { rows: [cur] } = await c.query("select data, v from ng_sync where user_id = $1 for update", [u]);
        if (!cur) {
          if (base !== 0) return { conflict: { data: {}, v: 0 } };
          await c.query("insert into ng_sync(user_id, data, v) values ($1, $2::jsonb, 1) on conflict do nothing", [u, JSON.stringify(data)]);
          return { v: 1 };
        }
        if (cur.v !== base) return { conflict: cur };
        await c.query("update ng_sync set data = $2::jsonb, v = v + 1, updated_at = now() where user_id = $1", [u, JSON.stringify(data)]);
        return { v: cur.v + 1 };
      });
      if (up.conflict) return out(409, { error: "conflict", data: up.conflict.data, v: up.conflict.v });
      return out(200, { ok: true, v: up.v, t: Date.now() });
    } catch (e) { if (noTable(e)) return out(503, { error: "migration_required" }); throw e; }
  });
  return { clean };
};
module.exports.pure = { clean, MAX };
