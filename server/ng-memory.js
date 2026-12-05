"use strict";
/* Bộ nhớ học tập của AI nhập vai Ngoại Ngữ. CHỈ tóm tắt học tập (trình độ, chủ đề, từ mới, lỗi hay gặp, tóm tắt lần trước), không nguyên văn hội thoại.
   Phần thuần (empty/merge/compact/sanitize) không I/O để test; phần DB + route ở cuối. Mọi chuỗi qua roleplay-filter trước khi lưu/đưa vào prompt.
   Thiết kế: docs/PLAN-NGOAINGU-AI-TRI-NHO-CAM-XUC.md. Trẻ dưới 13: KHÔNG lưu lên server (roleplay.js chỉ gọi learn() khi adult). */
const F = require("./roleplay-filter");

const CAP = { topics: 12, words: 60, mistakes: 12 };
const empty = () => ({ v: 1, level: null, sessions: 0, lastSeen: 0, topics: [], words: [], mistakes: [], lastSummary: "" });
/* chuỗi an toàn: bỏ link/email/số điện thoại/từ cấm/HTML; cắt n ký tự; rỗng nếu bị chặn */
const txt = (s, n) => {
  const r = F.checkAux(String(s == null ? "" : s).slice(0, n * 3));
  return r.ok ? r.text.slice(0, n).trim() : "";
};
const LEVELS = ["A1", "A2", "B1", "B2"];
const num = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));

/* dựng lại hồ sơ từ dữ liệu KHÔNG tin được (DB bị sửa tay / body của khách): ép đúng hình, cắt độ dài, lọc từng chuỗi */
function sanitize(p) {
  const o = empty();
  if (!p || typeof p !== "object") return o;
  o.level = LEVELS.includes(p.level) ? p.level : null;
  o.sessions = num(p.sessions, 100000);
  o.lastSeen = num(p.lastSeen, 8.64e15);
  o.lastSummary = txt(p.lastSummary, 160);
  const arr = (a, cap) => (Array.isArray(a) ? a.slice(0, cap) : []);
  o.topics = arr(p.topics, CAP.topics).map((t) => ({ id: txt(t && t.id, 32).replace(/[^a-z0-9_-]/gi, ""), title: txt(t && t.title, 60), count: num(t && t.count, 9999), last: num(t && t.last, 8.64e15) })).filter((t) => t.id && t.title);
  o.words = arr(p.words, CAP.words).map((w) => ({ w: txt(w && w.w, 40), vi: txt(w && w.vi, 60), seen: num(w && w.seen, 9999), ok: num(w && w.ok, 9999) })).filter((w) => w.w && w.w.split(" ").length <= 4);
  o.mistakes = arr(p.mistakes, CAP.mistakes).map((m) => ({ said: txt(m && m.said, 120), better: txt(m && m.better, 120), count: num(m && m.count, 9999) })).filter((m) => m.said && m.better);
  return o;
}

/* gộp kết quả MỘT phiên vào hồ sơ. d: { level?, scene?:{id,title}, report?:{newWords,mistakes,summary_vi,level} } */
function merge(prev, d, now = Date.now()) {
  const p = sanitize(prev), r = (d && d.report) || {};
  const lv = LEVELS.includes(r.level) ? r.level : LEVELS.includes(d && d.level) ? d.level : null;
  if (lv) p.level = lv;
  p.sessions = Math.min(100000, p.sessions + 1);
  p.lastSeen = now;
  const sum = txt(r.summary_vi || r.summary, 160);
  if (sum) p.lastSummary = sum;
  const sc = d && d.scene;
  if (sc && sc.id) {
    const id = String(sc.id).replace(/[^a-z0-9_-]/gi, "").slice(0, 32), title = txt(sc.title || sc.te || sc.t || id, 60);
    if (id && title) {
      const i = p.topics.findIndex((t) => t.id === id);
      if (i >= 0) { p.topics[i].count++; p.topics[i].last = now; p.topics[i].title = title; }
      else p.topics.push({ id, title, count: 1, last: now });
    }
  }
  for (const w of Array.isArray(r.newWords) ? r.newWords : []) {
    const word = txt(w && w.word, 40), vi = txt(w && w.vi, 60);
    if (!word || word.split(" ").length > 4) continue;
    const i = p.words.findIndex((x) => x.w.toLowerCase() === word.toLowerCase());
    if (i >= 0) p.words[i].seen++;
    else p.words.push({ w: word, vi, seen: 1, ok: 0 });
  }
  for (const m of Array.isArray(r.mistakes) ? r.mistakes : []) {
    const said = txt(m && m.said, 120), better = txt(m && m.better, 120);
    if (!said || !better) continue;
    const i = p.mistakes.findIndex((x) => x.better.toLowerCase() === better.toLowerCase());
    if (i >= 0) p.mistakes[i].count++;
    else p.mistakes.push({ said, better, count: 1 });
  }
  /* giữ gọn: chủ đề gần nhất, từ mới nhất, lỗi lặp nhiều nhất */
  p.topics = p.topics.sort((a, b) => b.last - a.last).slice(0, CAP.topics);
  p.words = p.words.slice(-CAP.words);
  p.mistakes = p.mistakes.sort((a, b) => b.count - a.count).slice(0, CAP.mistakes);
  return p;
}

/* đoạn văn tiếng Anh ngắn (≤ 600 ký tự) đưa vào system prompt; rỗng nếu chưa có gì đáng nhớ */
function compact(prof) {
  const p = sanitize(prof);
  if (!p.sessions && !p.topics.length && !p.words.length) return "";
  const parts = [];
  if (p.level) parts.push("Estimated level " + p.level + ".");
  if (p.sessions) parts.push("Practice sessions so far: " + p.sessions + ".");
  if (p.topics.length) parts.push("Recent topics: " + p.topics.slice(0, 4).map((t) => t.title).join("; ") + ".");
  if (p.words.length) parts.push("Words learned recently: " + p.words.slice(-8).map((w) => w.w).join(", ") + ".");
  const hard = p.mistakes.filter((m) => m.count > 1 || p.mistakes.length <= 3).slice(0, 3);
  if (hard.length) parts.push("Often needs help with: " + hard.map((m) => '"' + m.said + '" -> "' + m.better + '"').join("; ") + ".");
  if (p.lastSummary) parts.push("Last time (Vietnamese note): " + p.lastSummary);
  return parts.join(" ").slice(0, 600);
}

/* ---------- DB + route (chỉ gói AI còn hạn; NGAI=on) ---------- */
module.exports = function install(d) {
  const { route, out, noTable, db, readToken, deviceVerdict, bearerOf, ngai } = d;
  async function who(headers) {   // user_id của gói AI còn hạn, hoặc null (khách / hết hạn / tắt): khi đó chỉ dùng bộ nhớ trên máy
    if (!ngai.on()) return null;
    try {
      const t = readToken(bearerOf(headers), "ngai");
      if (!t || (await deviceVerdict(t, null)) !== "ok") return null;
      return (await ngai.stateOf(t.u)).active ? t.u : null;
    } catch (e) { return null; }
  }
  async function load(uid) {
    try {
      const { rows: [r] } = await db.query("select profile from ng_memory where user_id = $1", [uid]);
      return sanitize(r && r.profile);
    } catch (e) { if (noTable(e)) return empty(); throw e; }
  }
  const save = (uid, prof) => db.query("insert into ng_memory(user_id, profile) values ($1, $2::jsonb) on conflict (user_id) do update set profile = $2::jsonb, updated_at = now()", [uid, JSON.stringify(prof)]);
  /* roleplay.js dùng 2 hàm này; lỗi nào cũng nuốt (bộ nhớ hỏng không được làm hỏng cuộc trò chuyện) */
  const api = {
    of: async (headers) => { try { const u = await who(headers); return u ? await load(u) : null; } catch (e) { return null; } },
    /* gộp vào bản trong DB (bản gốc, KHÔNG tin bản client) rồi trả hồ sơ mới cho trình duyệt cập nhật cache; null nếu không có gói / lỗi */
    learn: async (headers, delta, local) => {
      try {
        const u = await who(headers);
        if (!u) return null;
        let base = await load(u);
        if (!base.sessions && !base.topics.length && local) base = sanitize(local);   // lần đầu có gói: nhận bản đã tích lũy trên máy (đã lọc), khỏi mất quá trình học trước đó
        const next = merge(base, delta);
        await save(u, next);
        return next;
      } catch (e) { return null; }
    },
  };
  route("GET", /^\/api\/ngai\/memory$/, async ({ headers }) => {   // người học xem được AI đang nhớ gì
    const u = await who(headers);
    if (!u) return out(401, { error: "no_pass" });
    return out(200, { profile: await load(u) });
  });
  route("DELETE", /^\/api\/ngai\/memory$/, async ({ headers }) => {   // "Quên tất cả": xoá thật
    const u = await who(headers);
    if (!u) return out(401, { error: "no_pass" });
    try { await db.query("delete from ng_memory where user_id = $1", [u]); } catch (e) { if (!noTable(e)) throw e; }
    return out(200, { ok: true });
  });
  return api;
};
/* bản gọn để trình duyệt gửi kèm MỖI lượt (≤ ~1.2 KB; trần body server 10 KB): chỉ phần AI cần để nhớ */
function slim(prof) {
  const p = sanitize(prof);
  return { level: p.level, sessions: p.sessions, lastSummary: p.lastSummary, topics: p.topics.slice(0, 4), words: p.words.slice(-8), mistakes: p.mistakes.slice(0, 3) };
}
module.exports.pure = { empty, sanitize, merge, compact, slim, CAP };
