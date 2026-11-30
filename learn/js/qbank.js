/* KHO CÂU HỎI cho game phụ (Vườn Thú, Khu Chợ): nạp LƯỜI bộ sinh câu hỏi của bài kiểm tra (engine + lang, cùng bộ với learn/lop/bai.html) rồi sinh câu theo CHỦ ĐỀ.
   Qbank.ready(cb) · Qbank.make(subj, grade, topicId, n) → [{ q (HTML), opts: [chữ], ok: số thứ tự đúng, skill }] (không trùng câu) · Qbank.plain(q) bỏ thẻ HTML để đọc to. Không dùng AI, không mạng. */
(function (root) {
  "use strict";
  var base = (document.currentScript && document.currentScript.src || "").replace(/js\/qbank\.js.*$/, ""), loaded = false, loading = false, waiting = [];
  var FILES = ["content/bank.js", "content/hint-texts.js", "lang/data-vi.js", "lang/data-vi-read.js", "lang/data-en.js", "lang/rules.js", "lang/gen-base.js", "lang/gen-vi.js", "lang/gen-listen.js", "lang/gen-en.js", "lang/register.js", "lang-skills.js",
    "engine/core.js", "engine/gen-arith.js", "engine/gen-geo.js", "engine/gen-measure.js", "engine/gen-fraction.js", "engine/gen-g5.js", "engine/topics.js", "engine/progress.js", "engine/round.js", "engine/report.js", "engine.js"];
  function load(i) {
    if (i >= FILES.length) { loaded = true; loading = false; waiting.splice(0).forEach(function (f) { try { f(); } catch (e) {} }); return; }
    var s = document.createElement("script"); s.src = base + FILES[i]; s.onload = s.onerror = function () { load(i + 1); }; document.head.appendChild(s);   /* tệp thiếu không chặn cả chuỗi */
  }
  function plain(h) { return String(h).replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }
  root.Qbank = {
    plain: plain,
    ready: function (cb) { if (loaded) return cb(); waiting.push(cb); if (!loading) { loading = true; load(0); } },
    make: function (subj, grade, topic, n) {
      var E = root.LearnEngine, out = [], seen = {}, ids, tries = 0; if (!E) return out;
      try { ids = E.topicSkills(subj, grade, topic); } catch (e) { ids = []; } if (!ids.length) return out;
      while (out.length < n && tries++ < n * 8) {
        var id = ids[tries % ids.length], q; try { q = E.make(id, { grade: grade, lang: subj === "tanh" ? "en" : "vi" }); } catch (e) { continue; }
        if (!q || !q.o || q.o.length < 2 || q.audio || q.listen || q.say) continue;
        var key = plain(q.q); if (seen[key]) continue; seen[key] = 1;
        var ok = 0; q.o.forEach(function (x, i) { if (x.ok) ok = i; });
        out.push({ q: q.q, opts: q.o.map(function (x) { return x.v; }), ok: ok, skill: id });
      }
      return out;
    }
  };
})(window);
