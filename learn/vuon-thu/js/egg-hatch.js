/* ẤP TRỨNG: bé trả lời 3 câu của chủ đề đã học (lấy từ bài học "tryit"), mỗi câu đúng trứng ấm thêm một nấc; đủ 3 nấc thì trứng nở. Đúng hết không sai = thú HIẾM; chủ đề 5 sao = HUYỀN THOẠI. */
(function (V) {
  "use strict";
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function say(t) { try { if (window.Voice) Voice.say(t, "def", "vi", {}); else if (window.NPTTS) NPTTS.speak(t, { lang: "vi" }); } catch (e) {} }
  function pool(lesson) {
    var q = (lesson && lesson.tryit || []).filter(function (x) { return x && x.opts && x.opts.length > 1; });
    if (q.length < 3 && lesson) (lesson.screens || []).forEach(function (s) { if (s.k === "choose" && s.opts) q.push({ q: s.t, opts: s.opts, ok: s.ok, art: s.art }); });
    return q.slice(0, 6);   /* giữ tới 6 câu (kho cho các hoạt động), trứng chỉ hỏi 3 câu đầu */
  }
  /* nạp bài học của chủ đề (tệp lẻ), xong gọi cb(mảng câu hỏi) — thiếu bài thì mảng rỗng = chỉ cần chạm ủ trứng */
  V.loadQs = function (id, cb) {
    var done = false; function fin(l) { if (done) return; done = true; cb(pool(l)); }
    window.LearnLessons = window.LearnLessons || {}; window.LearnLessons.reg = function (o) { fin(o); };
    var s = document.createElement("script"); s.src = "../content/lessons/" + encodeURIComponent(id) + ".js"; s.onerror = function () { fin(null); }; document.head.appendChild(s); setTimeout(function () { fin(null); }, 4000);
  };
  V.hatch = function (it, g, onEnd, idx) {
    idx = idx || 1; var sfx = idx > 1 ? "#" + idx : "", rec = V.eggGet(g, it.id, idx), ov = el("div", "hx"), card = el("div", "hx-card"), egg = el("div", "hx-egg"), warm = el("div", "hx-warm"), body = el("div", "hx-q"), qs = [], n = 0;
    ov.appendChild(card); card.appendChild(el("h2", "", it.name + (idx > 1 ? " · trứng " + (idx === 3 ? "5 sao" : "thưởng") : ""))); card.appendChild(egg); card.appendChild(warm); card.appendChild(body); document.body.appendChild(ov);
    function close() { ov.remove(); if (onEnd) onEnd(); }
    var x = el("button", "hx-x", '<svg viewBox="0 0 24 24" style="width:54%;height:54%;display:block;margin:auto;pointer-events:none" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'); x.type = "button"; x.setAttribute("aria-label", "Đóng"); x.onclick = close; card.appendChild(x);
    function paint() { egg.innerHTML = V.eggSvg(it.id + sfx, rec.w); warm.innerHTML = [0, 1, 2].map(function (i) { return '<i class="' + (i < rec.w ? "on" : "") + '">🔥</i>'; }).join(""); }
    function finish() {
      var tone = idx === 3 ? 2 : idx === 2 ? Math.max(1, rec.e === 0 ? 1 : 0) : (it.status === "star" ? 2 : rec.e === 0 ? 1 : 0), art = V.penArt(it), word = (qs.length ? qs[0].opts[qs[0].ok | 0] : it.name);
      rec.qs = qs.slice(0, 6).map(function (q) { return { q: q.q, opts: q.opts, ok: q.ok | 0, art: q.art || "" }; }); rec.h = { art: art, tone: tone, name: V.nameOf(it.id + sfx, art), word: word }; V.eggPut(g, it.id, rec, idx); egg.classList.add("pop"); say(word);
      setTimeout(function () {
        egg.innerHTML = V.toneDeco(tone) + '<img class="hx-baby" alt="" src="' + V.NB + art + '.svg" style="filter:' + V.TONE[tone].f + '">'; egg.classList.remove("pop"); egg.classList.add("born");
        body.innerHTML = '<p class="hx-name">' + rec.h.name + ' · ' + V.KIND[art] + ' · ' + V.persOf(it.id + sfx).n + '</p><p class="hx-tone" style="background:' + V.TONE[tone].c + '">' + V.TONE[tone].n + '</p><p class="hx-bub">“' + word + '”</p>';
        var ok = el("button", "hx-ok", "Tuyệt!"); ok.type = "button"; ok.onclick = close; body.appendChild(ok);
      }, 650);
    }
    function ask() {
      body.innerHTML = ""; if (rec.w >= 3) return finish();
      var q = qs[n % Math.max(1, Math.min(3, qs.length))];
      if (!q) { var tap = el("button", "hx-ok", "Chạm để ủ ấm"); tap.type = "button"; tap.onclick = function () { rec.w++; egg.classList.add("wig"); setTimeout(function () { egg.classList.remove("wig"); paint(); ask(); }, 350); }; body.appendChild(tap); return; }
      var h = el("p", "hx-ask", (q.art ? '<span class="hx-art">' + q.art.replace(/\n/g, "<br>") + "</span>" : "") + q.q); h.appendChild(V.spk(function () { return window.Qbank ? Qbank.plain(q.q) : q.q; }, say)); body.appendChild(h); say(window.Qbank ? Qbank.plain(q.q) : q.q);
      var row = el("div", "hx-opts"); body.appendChild(row);
      q.opts.forEach(function (o, i) {
        var b = el("button", "hx-o", o); b.type = "button";
        b.onclick = function () {
          if (i === (q.ok | 0)) { say(o); rec.w++; n++; V.eggPut(g, it.id, rec, idx); egg.classList.add("wig"); setTimeout(function () { egg.classList.remove("wig"); paint(); ask(); }, 450); }
          else { rec.e++; V.eggPut(g, it.id, rec, idx); b.disabled = true; b.classList.add("bad"); egg.classList.add("shk"); setTimeout(function () { egg.classList.remove("shk"); }, 400); }
        };
        row.appendChild(b);
      });
    }
    paint(); body.innerHTML = '<p class="hx-ask">Đang chuẩn bị…</p>';
    var go = function (list) { qs = list; ask(); };
    if (idx > 1 && window.Qbank) Qbank.ready(function () { var l = Qbank.make("tviet", g, it.id, 6); if (l.length >= 3) go(l); else V.loadQs(it.id, go); });   /* trứng thưởng: câu SINH từ bộ kiểm tra (mới mỗi lần) */
    else V.loadQs(it.id, go);
  };
})(window.VT);
