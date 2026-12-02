/* Cá nhân hoá: THẺ "Hôm nay em nên học" trên trang Chương trình học (lop/index.html): gợi ý bài kế tiếp (next.js), nút "Ôn lại hôm nay" (review.js),
   lời mời "Kiểm tra trình độ" lần đầu vào môn (placement.js; bé bỏ qua được). Mọi đường dẫn tương đối với learn/lop/. Không có chữ điểm xấu. */
(function (root) {
  "use strict";
  var NS = root.LearnPersonal, D = document;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function qs(o) { return new URLSearchParams(o).toString(); }
  function noProgress(E, P, subj, grade) {
    var m = E.load(subj), any = Object.keys(m).some(function (k) { return k.charAt(0) !== "_" && m[k] && m[k].n > 0; });
    return !any && !P.summary(subj, grade).done;
  }
  /* đường dẫn cho một gợi ý (từ learn/lop/) */
  function href(sg, subj, grade, lang) {
    var P = root.LearnPath, t = sg.topic, base = { subj: subj, lang: lang };
    if (sg.act === "hard") return "../index.html?" + qs({ grade: grade, subj: subj, lang: lang, focus: "hard" });
    if (t && P.unlocked(subj, t.grade, t.id)) {
      if (sg.act === "lesson" && P.hasLesson(t.id)) return "bai.html?" + qs({ grade: t.grade, subj: subj, topic: t.id, lang: lang });
      if (P.hasTest(subj, t.grade, t.id)) return "../index.html?" + qs({ grade: t.grade, subj: subj, topic: t.id, lang: lang });
    }
    return "../index.html?" + qs({ grade: grade, subj: subj, lang: lang, focus: "weak" });
  }
  function mount(host, ctx) {
    var E = root.LearnEngine, P = root.LearnPath, Pl = NS.Placement, Rv = NS.Review, Nx = NS.Next, G = ctx.G, S = ctx.S, vi = ctx.vi, lang = ctx.lang;
    if (!E || !P || !Pl || !Nx) return;
    var old = host.querySelector(".pz"); if (old) old.remove();
    var sec = D.createElement("section"); sec.className = "pz"; sec.setAttribute("aria-label", vi ? "Gợi ý hôm nay" : "Today's suggestion");
    var due = Rv.count(S), ptest = "xep-lop.html?" + qs({ grade: G, subj: S, lang: lang }), h = "";
    if (!Pl.done(S, G) && noProgress(E, P, S, G)) {
      h = '<p class="pz-h">🎯 ' + (vi ? "Mình thử vài câu nhé?" : "Shall we try a few questions?") + '</p>'
        + '<p class="pz-r">' + (vi ? "Làm khoảng 12 câu (3 phút) để biết nên bắt đầu từ đâu. Không phải thi đâu, và em bỏ qua được!"
          : "About 12 questions (3 min) to find the best place to start. Not a test, and you can skip!") + '</p>'
        + '<div class="pz-a"><a class="pz-go" href="' + esc(ptest) + '">🎯 ' + (vi ? "Thử ngay" : "Try it") + '</a><button type="button" class="pz-2" data-skip="1">'
          + (vi ? "Để sau" : "Later") + '</button></div>';
    } else {
      var sg = Nx.suggest(S, G, lang);
      if (sg) {
        var name = sg.topic ? sg.topic.name + (sg.topic.grade !== G ? " (" + (vi ? "lớp " : "grade ") + sg.topic.grade + ")" : "") : (vi ? "Thử thách câu khó" : "Hard challenge");
        h = '<p class="pz-h">⭐ ' + (vi ? "Hôm nay em nên học" : "Today you could learn") + '</p><p class="pz-t">' + esc(name) + '</p><p class="pz-r">' + esc(sg.kid) + '</p>'
          + '<div class="pz-a"><a class="pz-go" href="' + esc(href(sg, S, G, lang)) + '">' + (vi ? "Học ngay" : "Start") + ' ›</a>';
        if (due) h += '<a class="pz-2" href="../index.html?' + esc(qs({ grade: G, subj: S, lang: lang, focus: "review" })) + '">🔁 ' + (vi ? "Ôn lại hôm nay (" + due
          + ")" : "Review today (" + due + ")") + '</a>';
        if (!Pl.done(S, G)) h += '<a class="pz-2" href="' + esc(ptest) + '">🎯 ' + (vi ? "Kiểm tra trình độ" : "Skill check") + '</a>';
        h += '</div><p class="pz-p">' + (vi ? "Gợi ý cho phụ huynh: " : "For parents: ") + esc(sg.parent) + '</p>';
      }
    }
    if (!h) return; sec.innerHTML = h;
    var b = sec.querySelector("[data-skip]"); if (b) b.onclick = function () { Pl.skip(S, G); mount(host, ctx); };
    var after = host.querySelector(".sum"); host.insertBefore(sec, after ? after.nextSibling : host.firstChild);
  }
  NS.UI = { mount: mount, href: href };
  root.LearnPersonalUI = NS.UI;
})(window);
