/* Cá nhân hoá: LƯU TRÊN MÁY (localStorage; không gửi máy chủ) + tiện ích ngày + tra chương trình.
   Khoá mới (theo hồ sơ bé như learn/path.js; nằm trong nhóm "learn:*" của privacy.html):
     learn:pf:<hồ sơ>:rv:<môn> = { <kỹ năng>: [hộp 0–2, ngày đến hạn "YYYY-MM-DD"] }   lịch ôn 1–3–7 ngày (review.js)
     learn:pf:<hồ sơ>:pl:<môn> = { <lớp>: { t, n, ok, w:[[kỹ năng, lớp, mã lỗi]], s: chủ đề bắt đầu, sg: lớp của chủ đề, skip?, u? } }   bài xếp lớp (placement.js)
   Chỉ có mã kỹ năng/chủ đề và con số, không có tên hay nội dung câu hỏi. Xoá cùng "xoá toàn bộ tiến độ" (engine/progress.js resetAll). */
(function (root) {
  "use strict";
  var NS = root.LearnPersonal = root.LearnPersonal || {}, MEM = {}, now = function () { return new Date(); };
  var be = {
    get: function (k) { try { if (typeof localStorage !== "undefined") return localStorage.getItem(k); } catch (e) {} return MEM[k] == null ? null : MEM[k]; },
    set: function (k, v) { try { if (typeof localStorage !== "undefined") { localStorage.setItem(k, v); return; } } catch (e) {} MEM[k] = v; }
  };
  function z(x) { return (x < 10 ? "0" : "") + x; }
  function dk(d) { return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); }
  var S = {
    use: function (b) { be = b; }, setNow: function (f) { now = f || function () { return new Date(); }; },
    today: function () { return dk(now()); },
    addDays: function (key, n) { var p = key.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return dk(d); },
    pf: function () { var p = String(be.get("learn:pf") || "1"); return /^[A-Za-z0-9_-]{1,16}$/.test(p) ? p : "1"; },
    key: function (kind, subj) { return "learn:pf:" + S.pf() + ":" + kind + ":" + subj; },
    read: function (kind, subj) { try { var o = JSON.parse(be.get(S.key(kind, subj)) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } },
    write: function (kind, subj, o) { be.set(S.key(kind, subj), JSON.stringify(o)); },
    eng: function () { return root.LearnEngine || null; }
  };
  NS.Store = S;
  if (typeof module !== "undefined" && module.exports) module.exports = S;
})(typeof window !== "undefined" ? window : globalThis);
