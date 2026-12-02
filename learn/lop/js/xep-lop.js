/* Bài xếp lớp: giao diện từng câu một (learn/personal/placement.js lo logic). ?grade&subj&lang. Một màn, không cuộn; kết quả thân thiện; bỏ qua được. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, P = window.LearnPath, Pl = LearnPersonal.Placement;
  var q = new URLSearchParams(location.search), grade = +q.get("grade"), subj = q.get("subj"), lang = q.get("lang") === "en" ? "en" : "vi", vi = lang === "vi";
  var MAS = { toan: ["math", "Mochi", "#34D399", "#0EA5E9", "Toán", "Math"], tviet: ["vietnamese", "Mầm", "#FFB020", "#FB5A7A", "Tiếng Việt", "Vietnamese"], tanh: ["english", "Bibi",
    "#60A5FA", "#A78BFA", "Tiếng Anh", "English"] };
  if (!(grade >= 1 && grade <= 5) || !MAS[subj]) { location.replace("index.html"); return; }
  var M = MAS[subj], back = "index.html?" + new URLSearchParams({ grade: grade, subj: subj, lang: lang }).toString();
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  document.documentElement.lang = lang; document.body.style.setProperty("--k1", M[2]); document.body.style.setProperty("--k2", M[3]);
  $("back").href = back; $("back").setAttribute("aria-label", vi ? "Quay lại" : "Back"); $("ttl").textContent = vi ? "Kiểm tra trình độ" : "Skill check";
  document.title = "Học Vui · " + $("ttl").textContent;
  var face = "../../shared/art/learn/" + M[0] + "/" + M[0] + "_head.svg", sess = null, locked = false, saved = false;
  var COPY = vi ? { hi: "Chào em! Mình là " + M[1] + ". Mình thử vài câu để biết nên bắt đầu học từ đâu nhé. Không phải thi đâu, câu nào chưa biết em cứ bấm “Em chưa biết”.",
      go: "Bắt đầu", later: "Để sau", dk: "Em chưa biết", q: "Câu hỏi", done: "Xong rồi, em giỏi lắm! 🎉", got: function (a, n) { return "Em trả lời đúng " + a + " trên " + n + " câu."; },
      st: "Mình gợi ý bắt đầu từ", ex: "Chỗ mình sẽ luyện thêm", 
      all: "Em làm rất tốt! Mình bắt đầu từ chủ đề tiếp theo của lớp nhé.", learn: "Bắt đầu học", map: "Về chương trình học", g: "lớp" }
    : { hi: "Hi! I'm " + M[1] + ". Let's try a few questions to find the best place to start. It's not an exam: tap “Not sure yet” anytime.",
      go: "Start", later: "Later", dk: "Not sure yet", q: "Question", done: "All done, great job! 🎉", got: function (a, n) { return "You answered " + a + " of " + n + " questions."; },
      st: "We suggest starting with", ex: "We'll practise", all: "You did really well! Let's start with the next topic in your grade.", learn: "Start learning",
        map: "Back to the curriculum", g: "grade" };
  function intro() {
    $("bar").hidden = true; $("cnt").textContent = "";
    $("m").innerHTML = '<div class="xcard"><img src="' + esc(face) + '" alt=""><p>' + esc(COPY.hi) + '</p></div><div style="flex:1"></div>'
      + '<button type="button" class="xbtn" id="go">' + esc(COPY.go) + '</button><a class="xbtn g" id="later" href="' + esc(back) + '">' + esc(COPY.later) + '</a>';
    $("go").onclick = begin; $("later").onclick = function () { Pl.skip(subj, grade); };
  }
  /* có giọng đọc (speechSynthesis + voice.js) thì cho câu NGHE; không thì placement.js tự bỏ câu nghe như cũ */
  function canSpeak() { try { return !!(window.Voice && window.speechSynthesis && window.SpeechSynthesisUtterance && window.LearnListen); } catch (e) { return false; } }
  /* ĐỌC ĐỀ: mặc định tự đọc (như bài học, learn:auto), có nút 🔊 đọc lại; chạm "Bắt đầu" là cử chỉ mở loa cho iPhone */
  var AUTO = (function () { try { return localStorage.getItem("learn:auto") !== "0"; } catch (e) { return true; } })();
  function readQ(t, force) {
    t = String(t || "").replace(/<[^>]+>/g, " ").replace(/[\u{1F000}-\u{1FFFF}☀-➿⭐️]/gu, "").replace(/\s+/g, " ").trim();
    t = t.replace(/(\s*[:·•]\s*){2,}/g, " ").replace(/\s+([?!.,])/g, "$1");   /* bỏ chấm tròn ": : :" của hình đếm */
    var now = Date.now(); if (!force && t === readQ.last && now - readQ.at < 2500) return; readQ.last = t; readQ.at = now;
    if (!t || !window.Voice || !(force || AUTO)) return;
    var mc = document.querySelector(".xmas"); if (mc) { mc.classList.add("talk"); setTimeout(function () { mc.classList.remove("talk"); }, Math.min(6000, 900 + t.length * 70)); }
    (subj === "tanh" && Voice.sayMix ? Voice.sayMix : Voice.say)(t, subj, vi ? "vi" : "en", { profile: "lesson", fail: function (why) {
      var h = $("vh"); if (h && why === "novoice") { h.hidden = false; h.textContent = vi ? "🔇 Máy chưa có giọng đọc. Nhờ ba mẹ bật giọng đọc trong Cài đặt nhé." : "🔇 No voice on this device."; } } });
  }
  var PH = ["Em thử câu này nhé!", "Nghe mình đọc nhé!", "Em làm được mà!", "Câu tiếp theo nè!", "Cố lên em ơi!"], PHE = ["Try this one!", "Listen to me!", "You can do it!", "Next one!", "Keep going!"];
  function begin() { sess = Pl.start(subj, grade, { lang: lang, listen: canSpeak() }); $("bar").hidden = false; show(); }
  function show() {
    var b = sess.next(); if (!b) return finish();
    locked = false; var n = sess.index + 1, txt = String(b.q).replace(/<[^>]+>/g, "").trim(), L = txt.length;
    $("cnt").textContent = n + "/" + sess.total; $("barf").style.width = ((n - 1) * 100 / sess.total) + "%";
    var lis = null, stem = b.q;
    if (b.listen) stem = String(b.q).replace(/<button[^>]*class="lsn"[^>]*>[\s\S]*?<\/button>/g, "").replace(/^(\s*<br\s*\/?>)+\s*/i, "");
    var long = b.o.some(function (o) { return o.v.length > 9; });
    $("m").innerHTML = '<div class="xq"><small>' + esc(b.lab || COPY.q) + '</small><div class="t' + (L > 40 ? " long" : L > 16 ? " mid" : "") + '">' + stem
      + '</div></div><div class="xa" id="xa"></div>'
      + '<button type="button" class="xs" id="dk">' + esc(COPY.dk) + '</button>';
    if (b.listen && b.speak) {   /* nghe thật: nút 🔊 + ẩn chữ đáp án, nghe lại được; không có giọng thì hiện chữ để bé vẫn làm được */
      var wl = b.speakLang === "vi" ? "vi" : "en", host = document.createElement("div"), env = { stage: host, bub: document.createElement("span"), sayEn: function (t) {
        Voice.say(t, subj, wl, { profile: "lesson", fail: function (why) { if (why === "novoice" && lis) lis.reveal(); } }); } };
      $("m").querySelector(".xq").insertBefore(host, $("m").querySelector(".xq .t")); lis = LearnListen.mount(env, b.speak);
      host.querySelector(".lsn-tx").textContent = vi ? "Nghe và chọn" : "Listen and choose"; b.lis = lis;
    }
    var mas = document.createElement("div"); mas.className = "xmas";
    mas.innerHTML = '<button type="button" class="xface" aria-label="' + esc(vi ? "Nghe lại" : "Listen again") + '"><img src="' + esc(face) + '" alt=""><i>🔊</i></button><div class="xbub">'
      + esc(b.listen ? (vi ? "Nghe và chọn đáp án đúng nhé!" : "Listen and choose!") : (vi ? PH[(n - 1) % PH.length] : PHE[(n - 1) % PHE.length])) + '</div>';
    $("m").insertBefore(mas, $("m").firstChild);
    var rd = txt; mas.querySelector(".xface").onclick = function () { if (b.listen) { var lb = $("m").querySelector(".lsn-btn"); if (lb) lb.click(); } else readQ(rd, true); };
    var vh = document.createElement("div"); vh.id = "vh"; vh.className = "xvh"; vh.hidden = true; $("m").appendChild(vh);
    if (!b.listen) readQ(txt);
    var xa = $("xa"); b.o.forEach(function (o) { var bt = document.createElement("button"); bt.type = "button"; bt.className = long ? "long"
      : ""; bt.textContent = o.v; bt.onclick = function () { pick(bt, o, b); }; xa.appendChild(bt); });
    $("dk").onclick = function () { pick(null, { ok: 0, tag: "other" }, b); };
  }
  function pick(bt, o, b) {
    if (locked) return; locked = true; var all = Array.prototype.slice.call($("xa").children), right = b.o.filter(function (x) { return x.ok; })[0];
    all.forEach(function (x) { x.disabled = true; if (x.textContent === right.v) x.classList.add("ok"); }); if (bt && !o.ok) bt.classList.add("no"); if (b.lis) b.lis.reveal();
    $("dk").disabled = true; sess.answer(!!o.ok, o.tag); setTimeout(show, o.ok ? 550 : 1100);
  }
  function finish() {
    var r = sess.result(), E = LearnEngine, names = [];
    if (!saved) { saved = true; Pl.save(subj, grade, r); }
    $("barf").style.width = "100%"; $("cnt").textContent = "";
    r.weak.forEach(function (w) { var ti = LearnPersonal.Curr.info(subj, E.topicOf(w[0], w[1])); if (ti && names.indexOf(ti.name) < 0) names.push(ti.name); });
    var s = r.start, sg = s ? { act: P.hasLesson(s.id) ? "lesson" : "test", topic: s } : null, h = '<div class="xres"><div class="xcard"><img src="' + esc(face) + '" alt=""><h2>'
      + esc(COPY.done) + '</h2></div><p>' + esc(COPY.got(r.ok, r.n)) + '</p>';
    if (s && !r.strong) h += '<p>' + esc(COPY.st) + ':</p><div class="xstart">' + esc(s.name) + (s.grade !== grade ? " (" + COPY.g + " " + s.grade + ")" : "") + '</div>';
    else h += '<p>' + esc(COPY.all) + '</p>' + (s ? '<div class="xstart">' + esc(s.name) + '</div>' : "");
    if (names.length) h += '<p>' + esc(COPY.ex) + ':</p><div class="xchips">' + names.slice(0, 4).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + '</div>';
    h += '</div>' + (sg ? '<a class="xbtn" href="' + esc(LearnPersonalUI.href(sg, subj, grade, lang)) + '">' + esc(COPY.learn) + ' ›</a>' : "") + '<a class="xbtn g" href="'
      + esc(back) + '">' + esc(COPY.map) + '</a>';
    $("m").innerHTML = h;
  }
  intro();
})();
