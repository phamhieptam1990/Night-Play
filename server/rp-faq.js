"use strict";
/* Kho câu hỏi hay gặp DÙNG CHUNG cho AI nhập vai (migration 015_rp_faq.sql). Chỉ câu hỏi ĐỘC LẬP (hiểu được không cần các lượt trước), không thông tin riêng.
   Câu trả lời đã qua bộ lọc đầu ra của roleplay.js trước khi lưu; nhóm 13+ (bộ lọc nhẹ) và dưới 13 tách khoá riêng để không lẫn. Lỗi/thiếu bảng: bỏ qua. TTL 30 ngày.
   Phần thuần (keyOf) test trong scripts/ngoaingu/test-roleplay.js. */
const crypto = require("crypto");
const norm = (t) => String(t || "").toLowerCase().normalize("NFC").replace(/[’‘]/g, "'").replace(/["“”?!.,;]/g, " ").replace(/\s+/g, " ").trim();
const ASKING = /^(?:what|where|who|which|when|how|why|do you|are you|can you|could you|did you|have you|is it|tell me)\b/;
const CONTEXT = /\b(?:it|that|this|these|those|they|them|he|she|him|her|one|ones|there|then|also|too|more|again|other|another|why|because|my|me|mine|myself|i am|i'm)\b/;
/* khoá cho một lượt, hoặc null nếu không đủ điều kiện (ngắn/dài quá, không phải câu hỏi, phụ thuộc ngữ cảnh, có số/tên riêng) */
function keyOf({ text, scene, tl, level, ui, adult }) {
  const raw = String(text || ""), s = norm(raw), n = s.split(" ").length;
  if (n < 3 || n > 12 || !(ASKING.test(s) || /\?\s*$/.test(raw))) return null;
  if (CONTEXT.test(s) || /\d|@|https?:/.test(s) || /name is|called/.test(s)) return null;
  return crypto.createHash("sha256").update([scene, tl, level, ui, adult ? "a" : "k", s].join("|")).digest("hex");
}
/* db, noTable: như ng-memory.js. Trả { get(k), put(k, {r, m}) }; mọi lỗi nuốt. rnd: nguồn ngẫu nhiên (test). */
function create({ db, noTable, rnd = Math.random }) {
  let off = false;   // thiếu bảng: tắt hẳn cho đến khi khởi động lại
  const safe = async (f) => { if (off) return null; try { return await f(); } catch (e) { if (noTable && noTable(e)) off = true; return null; } };
  return {
    get: (k) => safe(async () => {
      const { rows: [r] } = await db.query("update rp_faq set hits = hits + 1 where k = $1 and updated_at > now() - interval '30 days' returning replies", [k]);
      const a = r && Array.isArray(r.replies) ? r.replies : [];
      return a.length ? a[Math.floor(rnd() * a.length)] : null;
    }),
    put: (k, v) => safe(async () => {
      const { rows: [r] } = await db.query("select replies from rp_faq where k = $1", [k]);
      const a = r && Array.isArray(r.replies) ? r.replies : [];
      if (a.some((x) => x.r === v.r)) { await db.query("update rp_faq set updated_at = now() where k = $1", [k]); return; }
      const next = a.concat([{ r: v.r, m: v.m }]).slice(-3);
      await db.query("insert into rp_faq(k, replies) values ($1, $2::jsonb) on conflict (k) do update set replies = $2::jsonb, updated_at = now()", [k, JSON.stringify(next)]);
      if (rnd() < 0.01) await db.query("delete from rp_faq where updated_at < now() - interval '30 days'");   // dọn dần, không cần cron
    }),
  };
}
module.exports = { keyOf, create, norm };
