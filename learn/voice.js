/* GIỌNG ĐỌC CHUNG cho Học Vui (game học, vườn, kho, ao, nhà). MỘT cửa duy nhất: Voice.say(text, nhân_vật, ngôn_ngữ).
   Thứ tự: (1) tệp giọng THU SẴN  shared/audio/voice/<en|vi>/<mã>.mp3  (giọng thật / giọng AI chất lượng cao, phát offline);
           (2) nếu chưa có tệp thì dùng giọng máy (speechSynthesis) nhưng CHỌN giọng tốt nhất của máy + chỉnh cao độ/tốc độ riêng từng nhân vật.
   Muốn đổi giọng cho một câu = thả tệp mp3 đúng tên vào thư mục, không sửa code. Danh sách câu cần thu: node scripts/learn/voice-list.js.
   Mã tệp = Voice.key(ngôn_ngữ, text), thư mục = en|vi; tệp thu sẵn phải có trong shared/audio/voice/index.json (node scripts/learn/voice-index.js). Hồ sơ giọng từng nhân vật ở PROFILE (pitch >1 = cao/trẻ con hơn). */
(function (root) {
  "use strict";
  /* mp3 thu sẵn nằm ở Cloudflare R2 (voice.nightplay.vn, bucket nightplay-voice; tải lên bằng scripts/learn/voice-r2-upload.sh), không có trong repo/dist. */
  var BASE = "https://voice.nightplay.vn/";
  /* hồ sơ: pitch/rate cho giọng máy. Nhân vật theo MÔN: toan (Mochi), tviet (Mầm), tanh (Bibi) + bạn trái cây theo môn + Sen Sen */
  var PROFILE = {
    toan:  { pitch: 1, rate: 1 }, tviet: { pitch: 1, rate: .96 }, tanh: { pitch: 1, rate: 1 },
    sen:   { pitch: 1, rate: 1 }, lesson: { pitch: 1, rate: 1 }, narr:  { pitch: 1, rate: 1 }, def: { pitch: 1, rate: 1 }
  };   /* KHÔNG đổi cao độ, tốc độ bình thường: giọng máy đổi pitch (resample) + kéo chậm (<1) nghe RÈ và CHẬM (Khu chợ báo "vừa chậm vừa rè"; trước đó 1.4–1.6 còn méo hơn). Giọng trẻ con do tệp thu sẵn / chọn giọng, không do pitch. */
  var LANG = { vi: "vi-VN", en: "en-US" };
  /* GIỌNG MÁY đọc sai từ "bé" (ra "bớ") trên mọi máy: khi đọc tiếng Việt bằng giọng máy thì thay "bé" bằng "em" (chữ hiển thị và tệp thu sẵn giữ nguyên). */
  var DG = { ch: "chờ", th: "thờ", tr: "trờ", kh: "khờ", ph: "phờ", nh: "nhờ", ng: "ngờ", ngh: "ngờ", gh: "gờ", gi: "giờ", qu: "quờ" };
  /* TÊN ÂM của phụ âm đứng riêng (lớp 1 đọc theo ÂM; k, q, y theo lời bạn chữ trong content/buddies-ext.js) */
  var AM = { b: "bờ", c: "cờ", d: "dờ", "đ": "đờ", g: "gờ", h: "hờ", k: "ca", l: "lờ", m: "mờ", n: "nờ", p: "pờ", q: "quờ", r: "rờ", s: "sờ", t: "tờ", v: "vờ", x: "xờ", y: "i dài" };
  var C1 = "[bcdđghklmnpqrstvxy]", NOL = "(?![A-Za-zÀ-ỹ0-9²³])", PRE = "(^|[^A-Za-zÀ-ỹ0-9°/])";
  function am(c) { var n = AM[c.toLowerCase()]; return !n ? c : c === c.toLowerCase() ? n : n.charAt(0).toUpperCase() + n.slice(1); }
  function amIn(s) { return s.replace(new RegExp(PRE + "(" + C1 + ")" + NOL, "gi"), function (m, a, c) { return a + am(c); }); }
  /* CHỈ đổi phụ âm khi ngữ cảnh chắc là chữ/âm: cả câu là một chữ, sau "bạn/chữ/âm", phép ghép vần "b + a = ba"… "1 m", "x × 5", "vitamin A", "lớp 1A" giữ nguyên */
  function letters(text) {
    var one = new RegExp("^([\\s.!?,…\"“”']*)(" + C1 + ")([\\s.!?,…\"“”']*)$", "i").exec(text); if (one) return one[1] + am(one[2]) + one[3];
    text = text.replace(/([A-Za-zÀ-ỹ]+)(\s*\+\s*|\s+và\s+)([A-Za-zÀ-ỹ]+)(\s*=\s*|\s+thành\s+)([A-Za-zÀ-ỹ]+)/g, function (m, x, op, y, eq, z) {
      return (x + y).toLowerCase() !== z.toLowerCase() ? m : amIn(x) + op + amIn(y) + eq + z; });
    text = text.replace(new RegExp("((?:^|[^A-Za-zÀ-ỹ])(?:[Bb]ạn|[Cc]hữ cái|[Cc]hữ|[Ââ]m|bắt đầu bằng|rồi đến|ghép với) )(" + C1 + "|" + C1.toUpperCase() + ")" + NOL, "g"), function (m, a, c) { return a + am(c); });
    text = text.replace(new RegExp(PRE + "(" + C1 + ")(?= có (?:một|hai) cổng| cộng [aăâeêioôơuư])", "gi"), function (m, a, c) { return a + am(c); });
    return text.replace(new RegExp(PRE + "((?:" + C1 + ", ){2,}" + C1 + ")" + NOL, "g"), function (m, a, list) { return a + amIn(list); });
  }
  function spoken(text, lang) {   /* giữ "bé" nghĩa là NHỎ: "số bé nhất", "bé hơn 5", "bé xíu" */
    if (lang !== "vi") return text; text = letters(String(text));
    /* ÂM GHÉP / PHỤ ÂM đứng riêng đọc theo TÊN ÂM của bài học vần: "ch" → "chờ", "th" → "thờ"... (máy đọc "ch" thành tên chữ Anh hoặc nuốt mất); dấu + tách từng từ, ngắt nghỉ ("ch, cộng, ợ, cộng, dấu nặng") */
    text = text.replace(/(^|[^A-Za-zÀ-ỹ])(ngh|ch|th|tr|kh|ph|nh|ng|gh|gi|qu)(?![A-Za-zÀ-ỹ])/gi, function (m, a, d) { return a + DG[d.toLowerCase()]; });
    text = text.replace(/\s*\+\s*/g, " cộng ").replace(/\s+cộng\s+/g, ", cộng, ");   /* dấu + còn sót cũng đọc "cộng" và ngắt nghỉ từng từ */
    /* tên chữ theo bài lớp 1: ă đọc "á", â đọc "ớ" ("ấ" đứng riêng là cách viết cũ của â trong content/buddies.js) */
    var VOW = { "ă": "á", "Ă": "Á", "â": "ớ", "Â": "Ớ", "ấ": "ớ", "Ấ": "Ớ" };
    text = text.replace(/(^|[^A-Za-zÀ-ỹ])([ĂăÂâẤấ])(?![A-Za-zÀ-ỹ])/g, function (m, a, c) { return a + VOW[c]; });
    return text.replace(/(^|[^A-Za-zÀ-ỹ])([Bb])é(?![A-Za-zÀ-ỹ])/g, function (m, a, b, off) {
      var after = text.slice(off + m.length, off + m.length + 9).trim(), before = text.slice(Math.max(0, off - 7), off + a.length);
      if (/^(xíu|nhỏ|tí|bỏng|hơn|nhất|quá|con|gái|trai|xinh|như|lắm)(?![A-Za-zÀ-ỹ])/.test(after) || /(^|[^A-Za-zÀ-ỹ])(em|số|hình|cái|chiếc|quả|to|nhỏ|con) $/.test(before)) return m;
      /* "bé" là NHỎ khi đứng cạnh từ chỉ cỡ/lớn bé: "từ bé đến lớn", "từ lớn đến bé", "to hay bé", "lớn, bé" */
      var near = text.slice(Math.max(0, off - 16), off + m.length + 16);
      if (/(lớn|to\b|nhỏ|dài|ngắn|nặng|nhẹ|cao|thấp|nhiều|ít|dần|giảm|tăng)/i.test(near.replace(m, " "))) return m;
      return a + (b === "B" ? "Em" : "em");
    });
  }
  /* chuẩn hoá để khoá KHÔNG phụ thuộc hoa/thường và dấu câu: "Hello!", "hello?" và "Hello" dùng chung một tệp */
  function norm(t) { return String(t).toLowerCase().replace(/<[^>]+>/g, " ").replace(/[^\p{L}\p{N}\s'\u2019-]/gu, " ").replace(/\s+/g, " ").trim(); }
  function key(who, text) { var s = who + "|" + norm(text), h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16); }
  var ss = root.speechSynthesis, curAudio = null;
  /* chọn giọng máy: dùng chung shared/tts.js (giọng người dùng tự chọn ở voice.html, không thì giọng tốt nhất của máy). Trang nạp voice.js PHẢI nạp shared/tts.js trước. */
  function pickVoice(lang) { return root.NPTTS ? NPTTS.pickVoice(lang) : null; }
  var stoppers = [];   /* mô-đun phụ (voice-parts.js) đăng ký hàm dừng của nó */
  function stopAudio() { if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; } stoppers.forEach(function (f) { try { f(); } catch (e) {} }); }
  function stop() { mixId++; machine.seq = (machine.seq | 0) + 1; clearTimeout(machine.t); if (machine.cur) machine.cur.started = true;   /* huỷ cả câu đang chờ/thử lại: không đọc lại câu cũ, câu mới không phải chờ */
    try { if (ss && (ss.speaking || ss.pending)) ss.cancel(); } catch (e) {} stopAudio(); }
  /* giọng máy. QUAN TRỌNG: đọc NGAY trong cú chạm (Safari/iPhone chỉ cho phát trong cú chạm); chỉ hủy giọng đang đọc dở khi THẬT SỰ đang đọc,
     rồi chờ một nhịp (Chrome bỏ speak() ngay sau cancel()). opt.fail() chạy nếu sau 2 giây máy vẫn chưa bắt đầu đọc (chưa có giọng / bị tắt tiếng). */
  function machine(text, who, lang, opt) {
    opt = opt || {}; if (!ss) { if (opt.fail) opt.fail(); return; }
    /* Chrome/Safari hay NUỐT câu nói ngay sau cancel(): chờ ~180ms rồi nói; nếu 0,9 giây mà chưa bắt đầu thì hủy và thử lại (tối đa 2 lần) trước khi báo lỗi.
       (Lỗi cũ: vừa nói xong câu khen rồi bấm Tiếp, câu của màn sau bị nuốt → bé thấy "im ru".) */
    var mySeq = machine.seq = (machine.seq | 0) + 1;   /* chỉ câu MỚI NHẤT được đọc: câu cũ đang chờ/thử lại tự bỏ */
    var go = function (attempt) {
      if (mySeq !== machine.seq) return;
      try {
        var u = new SpeechSynthesisUtterance(spoken(text, lang)), p = PROFILE[opt.profile] || PROFILE[who] || PROFILE.def, v = pickVoice(lang), started = false;
        u.lang = LANG[lang] || lang; u.pitch = p.pitch; u.rate = p.rate * (root.NPTTS ? NPTTS.rate() : 1); if (v) u.voice = v;
        var rec = { started: false, at: Date.now() }; machine.cur = rec;
        u.onstart = function () { started = true; rec.started = true; if (opt.start) { try { opt.start(); } catch (e) {} } };
        u.onboundary = function () { started = true; rec.started = true; };   /* Safari iPhone hay KHÔNG bắn onstart: có tiếng/đã đọc xong cũng tính là đã đọc, để đồng hồ canh không đọc LẠI lần nữa */
        u.onend = function () { started = true; rec.started = true; if (opt.done) opt.done(true); };
        u.onerror = function (e) { if (e && (e.error === "canceled" || e.error === "interrupted")) return; if (opt.fail) opt.fail(e && e.error === "not-allowed" ? "blocked" : (e && e.error) || "error"); };
        machine.u = u;   /* GIỮ THAM CHIẾU: Chrome có thể thu gom utterance đang đọc → câu sau im lặng */
        try { ss.resume(); } catch (e) {} ss.speak(u);
        /* đồng hồ canh: (1) bỏ qua nếu đã có câu MỚI hơn (không đọc lại câu cũ, không hủy câu mới); (2) nếu bộ đọc vẫn đang bận/đang nạp giọng thì CHỜ thêm, không hủy (hủy giết câu sắp phát); chỉ hủy + thử lại khi bộ đọc thật sự rảnh mà chưa ra tiếng */
        var check = function (n) {
          if (started || machine.u !== u || mySeq !== machine.seq) return;
          if ((ss.speaking || ss.pending) && n < 4) { setTimeout(function () { check(n + 1); }, 900); return; }
          if (attempt < 2) { try { ss.cancel(); } catch (e) {} setTimeout(function () { if (machine.u === u) go(attempt + 1); }, 160); }
          else if (opt.fail) opt.fail(v || !((ss.getVoices() || []).length) ? "blocked" : "novoice");   /* "novoice" CHỈ khi danh sách giọng đã tải mà không có giọng nào đúng ngôn ngữ */
        };
        setTimeout(function () { check(0); }, 900);
      } catch (e) { if (opt.fail) opt.fail(); }
    };
    clearTimeout(machine.t);
    /* KHÔNG hủy câu chưa kịp bắt đầu: cancel() lúc câu trước đang nạp làm bộ đọc Chrome/macOS bị KẸT CỨNG (từ đó mọi câu sau im lặng). Chờ nó bắt đầu (tối đa 3 giây) rồi mới ngắt, chỉ giữ câu mới nhất. */
    var cur = machine.cur;
    if (cur && !cur.started && Date.now() - cur.at < 3000) {
      (function wait() { if (mySeq !== machine.seq) return; if (cur.started || Date.now() - cur.at >= 3000) { launch(); } else machine.t = setTimeout(wait, 80); })();
      return;
    }
    launch();
    function launch() {
    if (ss.speaking || ss.pending || ss.paused) { try { ss.cancel(); } catch (e) {} machine.t = setTimeout(function () { try { ss.resume(); } catch (e) {} go(0); }, 200); } else go(0);
    }
  }
  /* DANH SÁCH TỆP THU SẴN: shared/audio/voice/index.json = { "<nhân_vật>/<mã>": "mp3" | "webm" | "m4a" } (tạo bằng node scripts/learn/voice-index.js).
     Chưa có tệp index.json thì CHỜ tối đa 4 giây (xem idxWait); câu không có trong index.json thì đọc bằng giọng máy. */
  var EXT = ["mp3", "webm", "m4a"], index = null, waitTok = 0;
  var idxWait = [], idxReady = function () { var w = idxWait; idxWait = []; w.forEach(function (f) { try { f(); } catch (e) {} }); };
  /* index.json/warm.json nằm sau Cache Rule 1 năm của R2: gắn ?v=<mốc 10 phút> để bản mới có hiệu lực trong 10 phút (mp3 đặt tên theo mã nên cache lâu được) */  try { if (root.fetch) root.fetch(BASE + "index.json?v=" + Math.floor(Date.now() / 600000)).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { index = j && typeof j === "object" ? j : {}; idxReady(); }).catch(function () { index = {}; idxReady(); }); else index = {}; } catch (e) { index = {}; }
  /* index.json ở R2 (CDN) có thể về chậm hơn lời đầu tiên → CHỜ nó (tối đa 4 giây, chỉ lời MỚI NHẤT) thay vì đọc ngay bằng giọng máy */
  /* CHẾ ĐỘ GIỌNG: "rec" = tệp thu sẵn (mặc định), "sys" = giọng máy của thiết bị. Người dùng đổi ở menu ⋯ của Học Vui; lưu localStorage "learn:voice". */
  function mode() { try { return localStorage.getItem("learn:voice") === "sys" ? "sys" : "rec"; } catch (e) { return "rec"; } }
  function setMode(m) { try { localStorage.setItem("learn:voice", m === "sys" ? "sys" : "rec"); } catch (e) {} stop(); }
  var mixId = 0, mixLive = 0;
  /* địa chỉ một clip. index._v = { "<id>": số } đánh dấu tệp đã THU LẠI cùng tên: thêm ?v= để qua bộ nhớ đệm 1 năm (bản voice.js cũ bỏ qua _v, vẫn phát được) */
  function url(id) { var v = index && index._v && index._v[id]; return BASE + id + "." + index[id] + (v ? "?v=" + v : ""); }
  /* TẢI SẴN các đoạn của câu đọc lẫn Việt+Anh: mọi đoạn bắt đầu tải cùng lúc ngay khi bé chạm, đoạn sau đã sẵn sàng khi đoạn trước đọc xong (trước đây mỗi đoạn mới bắt đầu tải khi tới lượt nên chậm) */
  var pre = {};
  function preload(text, lang) {
    text = String(text || "").trim(); if (!text || !index || mode() === "sys") return;
    if (lang === "en" && onlyVi(text)) lang = "vi";
    var id = lang + "/" + key(lang, text), ext = index[id];
    if (!ext || EXT.indexOf(ext) < 0 || pre[id]) return;
    try { var a = new Audio(); a.preload = "auto"; a.src = url(id); pre[id] = a; } catch (e) {}
  }
  /* Trình duyệt chặn tự phát tiếng khi chưa chạm (vd. bấm Back của Safari rồi trang tự đọc câu đầu): KHÔNG đổi sang giọng máy; giữ câu mới nhất và phát tệp thu sẵn ngay ở cú chạm đầu tiên */
  var blockedArgs = null, blockedHook = false;
  function blocked(text, who, lang, opt) {
    blockedArgs = [text, who, lang, opt]; if (blockedHook) return; blockedHook = true;
    try { root.dispatchEvent(new Event("voice:blocked")); } catch (e) {}   /* trang truyện nghe sự kiện này để hiện lại màn bật loa */
    setTimeout(function () {   /* trang không có màn bật loa riêng (Quán Kem, Nhà Bi…) thì hiện nút loa to dùng chung: một chạm mở khoá, rồi phát mp3 đang chờ */
      if (!blockedArgs || document.getElementById("vbGate") || document.querySelector(".psg,.sgate") || [].some.call(document.querySelectorAll("#spkGate"), function (g) { return !g.hidden; })) return;
      var g = document.createElement("button"); g.id = "vbGate"; g.type = "button"; g.setAttribute("aria-label", "Bật loa"); g.textContent = "🔊";
      g.style.cssText = "position:fixed;inset:0;z-index:99999;border:0;margin:0;background:rgba(20,16,50,.72);color:#fff;font-size:30vmin;cursor:pointer;display:grid;place-items:center";
      g.onclick = function () { g.remove(); }; document.body.appendChild(g);   /* cú chạm này còn chạy trình nghe click của blocked() ở pha capture → phát câu chờ */
    }, 80);
    var go = function () { ["click", "touchend", "keydown"].forEach(function (ev) { document.removeEventListener(ev, go, true); }); blockedHook = false; var vg = document.getElementById("vbGate"); if (vg) vg.remove(); var a = blockedArgs; blockedArgs = null; if (a) say1(a[0], a[1], a[2], a[3]); };
    ["click", "touchend", "keydown"].forEach(function (ev) { document.addEventListener(ev, go, true); });
  }
  var playTok = 0, shared = {}, SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=";
  function sharedAudio(name) { if (!shared[name]) { try { shared[name] = new Audio(); } catch (e) { return null; } } return shared[name]; }
  /* mở khoá các phần tử âm thanh dùng chung ở cú chạm/phím đầu tiên của trang (phát im lặng ngay trong cú chạm) */
  function unlockAudio() {
    ["say", "parts"].forEach(function (n) { var a = sharedAudio(n); if (!a || a.__un || a.__armed) return;   /* có clip nạp sẵn: để cú phát thật (trong cú chạm) mở khoá luôn */
      if (!a.paused && !a.__sil) { a.__un = 1; return; }   /* đang phát clip thật: chính nó đã mở khoá, đừng ngắt */
      a.__un = 1;
      try { a.__sil = true; a.src = SILENT; var p = a.play(); if (p && p.then) p.then(function () { if (a.__sil) a.pause(); }, function () { if (a.__sil) a.__un = 0; }); } catch (e) { a.__un = 0; } });   /* bị clip thật ngắt (__sil=false) thì vẫn tính đã mở khoá */
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach(function (ev) { try { document.addEventListener(ev, unlockAudio, true); } catch (e) {} });
  /* ĐÃ THẬT SỰ CÓ TIẾNG chưa? Dùng cho chữ chạy theo giọng: mp3 → currentTime đã nhích (không tính lúc còn đang tải / chờ index / chờ chạm bật loa); giọng máy / ghép → đang nói.
     Không có gì đang chờ phát (tắt tiếng) → true để chữ chạy luôn. */
  function began() {
    if (blockedArgs || idxWait.length) return false;
    var a = curAudio; if (a) return a.currentTime > 0 || a.ended;
    if ((api.partsPlaying && api.partsPlaying()) || (ss && (ss.speaking || ss.pending)) || mixLive) return true;
    return true;
  }
  /* NẠP SẴN clip đầu vào phần tử âm thanh dùng chung (màn tải giọng gọi): khi bé chạm bật loa, câu đầu phát NGAY (đã tải + giải mã), không chờ mạng. armReady() = Promise xong khi sẵn sàng (tối đa 2,5 s: iPhone không nạp trước media nên đừng chờ lâu). */
  var armP = null;
  function armUrl(url) {
    var a = sharedAudio("say"); if (!a || (!a.paused && !a.__sil)) return;
    armP = new Promise(function (res) { var done = function () { res(); }; a.addEventListener("canplaythrough", done, { once: true }); a.addEventListener("error", done, { once: true }); setTimeout(done, 2500); });
    a.__sil = false; a.__armed = url; a.preload = "auto"; a.src = url; try { a.load(); } catch (e) {}
  }
  function say(text, who, lang, opt) { mixId++; say1(text, who, lang, opt); }
  function say1(text, who, lang, opt) {
    who = who || "def"; lang = lang || "vi"; text = String(text || "").trim(); if (!text) return; opt = opt || {};
    if (index === null && mode() !== "sys") { var tk = ++waitTok; idxWait.push(function () { if (tk === waitTok) say1(text, who, lang, opt); }); setTimeout(function () { if (tk === waitTok && index === null) { index = {}; idxReady(); } }, 4000); return; }
    if (lang === "en" && onlyVi(text)) lang = "vi";
    var k = key(lang, text), id = lang + "/" + k, ext = index && index[id];   /* khoá theo (ngôn ngữ, câu): một giọng chung, mọi nhân vật/môn dùng chung tệp */
    stopAudio();
    if (mode() === "sys") return machine(text, who, lang, opt);   /* người dùng chọn giọng máy */
    if (!ext || EXT.indexOf(ext) < 0) { if (api.tryParts && api.tryParts(text, lang, opt)) return; try { var ml = root.__vmiss = root.__vmiss || []; if (ml.length < 500) ml.push(lang + "|" + text); } catch (e) {} return machine(text, who, lang, opt); }   /* ghi câu thiếu mp3 (scripts/learn/voice-miss-crawl.js) */   /* đề có số: ghép tệp số + khung câu, thiếu mảnh nào thì giọng máy */
    if (ss && (ss.speaking || ss.pending)) { try { ss.cancel(); } catch (e) {} }
    /* MỘT phần tử <audio> dùng chung, đã được mở khoá ở cú chạm đầu tiên (xem unlockAudio): iPhone/Safari chỉ chặn phần tử CHƯA từng phát trong cú chạm,
       còn phần tử đã mở khoá thì sau đó đổi src và phát tự động (câu "Cảm ơn em" sau khi xong màn) không bị chặn → không phải hiện lại màn bật loa giữa bài */
    var a = sharedAudio("say") || new Audio(); delete pre[id]; curAudio = a; var my = ++playTok; a.__sil = false;
    a.onerror = function () { if (my === playTok) machine(text, who, lang, opt); };
    var fired = false, iv = 0, fin = function () { if (fired) return; fired = true; clearInterval(iv); if (opt.done) opt.done(true); };
    a.onended = fin; var u = url(id); if (a.src !== u) a.src = u; else try { a.currentTime = 0; } catch (e) {}   /* clip đã nạp sẵn (arm) thì phát luôn, không tải lại */
    a.__armed = ""; a.onplaying = function () { if (opt.start) { try { opt.start(); } catch (e) {} } };   /* clip THẬT SỰ bắt đầu phát (đã tải xong) → chữ mới chạy */
    /* đoạn GIỮA của câu đọc lẫn: báo xong sớm ~90 ms trước cuối (đuôi clip chỉ còn khoảng lặng + đệm mp3) để đoạn kế vào liền, không có nhịp chờ khi đổi giọng */
    if (opt.early) iv = setInterval(function () { if (my !== playTok) return clearInterval(iv); if (a.duration && isFinite(a.duration) && a.duration - a.currentTime < 0.09) fin(); }, 25);
    var pr = a.play(); if (pr && pr.catch) pr.catch(function (e) { if (my !== playTok) return; if (e && e.name === "NotAllowedError") return blocked(text, who, lang, opt); machine(text, who, lang, opt); });
  }

  /* ĐỌC LẪN TIẾNG: bài tiếng Anh bật giao diện tiếng Việt có câu vừa Việt vừa Anh ("Hello là xin chào"). Tách câu thành từng đoạn, đoạn
     chữ Anh đọc bằng giọng Anh, đoạn Việt đọc bằng giọng Việt, nối tiếp nhau. Từ chỉ có chữ a-z (không dấu) mà không nằm trong VI_ASCII = tiếng Anh. */
  var VI_ASCII = {};
  "an anh ba ban bay bo ca cam can cay chi cho co con cua cung da dan dang de di do em gia hay in kem len ma mo me minh mua nam nam nay nha nho nhu nhung ong qua ra rat sau so ta tay tam tao thay thi to tu tui va vao vui xa xin xem ai bai bang bon cac cai chang day den gap hai hon khi lai moi muon nao nua phai roi sang them tren tung ve voi vua"
    .split(" ").forEach(function (w) { VI_ASCII[w] = 1; });
  var ENG = {};
  ("a all aloud and at basket belong biggest build by capital card cards count different divided dot drag each end equals even false find first flip full gap in into is it left letter letters listen make match matching minus number numbers on one or order pair pick pictures plus put read right smallest stop tap the then this three time times to together true two what which with word words write " +
   "starts start begin begins blank fill missing correct wrong sentence sentences about of how many does do you see choose select complete picture sound sounds rhymes spell spelling tone mark marks type say name animal animals fruit fruits car cat dog bird fish apple").split(" ").forEach(function (w) { ENG[w] = 1; });
  "xe meo ga heo chim vit ngua cua ca ba me bo co con an em".split(" ").forEach(function (w) { VI_ASCII[w] = 1; });
  /* từ Việt không dấu hay gặp trong lời truyện Tiếng Anh (thiếu thì bị đọc bằng giọng Anh: "Em nghe", "xong"...) */
  "nghe nhanh tin theo trang trong hoa quen vang xong tranh kho tai boong ngon mang thong reo sai sao khe tinh nhau mai thanh quanh dung gian tham gia sau chia hay quy chim trai sinh xanh".split(" ").forEach(function (w) { VI_ASCII[w] = 1; });
  /* từ KHÔNG BAO GIỜ là tiếng Anh: luôn đọc giọng Việt, bất kể từ kề ("blue - xanh", "xanh" đứng riêng) */
  var VI_ONLY = {};
  "xoe ao sau cho che thiu giun chua cao ngang qua khen lung tung quay xanh chia nghe nhanh theo trang trong quen vang xong tranh kho tai boong ngon thong reo sai sao khe tinh nhau quanh dung gian tham gia quy chim trai sinh ba hai meo ga heo vit ngua cua ca bo co con em".split(" ").forEach(function (w) { VI_ONLY[w] = 1; });
  function onlyVi(text) { var w = String(text).toLowerCase().match(/[a-zà-ỹ]+/g) || []; return w.length > 0 && w.every(function (x) { return VI_ONLY[x] || /[à-ỹ]/.test(x); }) && w.some(function (x) { return VI_ONLY[x]; }); }
  function splitMix(text, base) {
    var toks = [], segs = [];
    (String(text).match(/\S+/g) || []).forEach(function (tk) {
      var core = tk.replace(/^[^A-Za-z\u00C0-\u1EF9\d]+|[^A-Za-z\u00C0-\u1EF9\d]+$/g, ""), l;
      if (!core || /^\d+$/.test(core)) l = "n";   /* dấu câu / số: đi theo đoạn bên cạnh */
      else if (!/^[A-Za-z]+(?:['\u2019\-][A-Za-z]+)*$/.test(core)) l = "vi";
      else if (VI_ONLY[core.toLowerCase()]) l = "vi";
      else if (base === "en") l = ENG[core.toLowerCase()] ? "en" : VI_ASCII[core.toLowerCase()] ? "?" : "en";   /* câu nền tiếng Anh: từ không dấu LẠ luôn là Anh (trước đây dính từ Việt kề bên nên đọc nhầm giọng Việt); chỉ từ Việt-không-dấu quen thuộc mới xét theo từ kề */
      else l = VI_ASCII[core.toLowerCase()] ? "?" : "en";
      toks.push({ t: tk, l: l });
    });
    /* từ không dấu có thể là Việt hoặc Anh ("do", "can", "xin"): là Anh khi KHÔNG kề từ Việt nào và kề một từ Anh; còn lại là Việt */
    var real = toks.filter(function (x) { return x.l !== "n"; });
    var cc = function (y) { return y ? y.t.replace(/[^A-Za-z\u00C0-\u1EF9]/g, "").toLowerCase() : ""; };
    /* chữ cần đọc giọng Anh dù trùng chữ Việt không dấu: "Từ do nghĩa là gì?", “in” (trong ngoặc kép) */
    real.forEach(function (x, i) { if (x.l === "?" && (/^[“"‘]/.test(x.t) || (cc(real[i - 1]) === "từ" && cc(real[i + 1]) === "nghĩa"))) { x.l = "en"; x.r = "en"; } });
    real.forEach(function (x, i) { if (x.l === "?") { var p = real[i - 1], n = real[i + 1], nb = [p && /[.?!]$/.test(p.t) ? null : p, /[.?!,:;]$/.test(x.t) ? null : n].filter(Boolean).map(function (y) { return y.l === "?" ? "vi" : y.l; });   /* câu mới sau dấu chấm thì không dính từ Anh cuối câu trước; từ kề là từ Việt-không-dấu ("?") tính là Việt */
      x.r = base === "en" ? (nb.indexOf("vi") < 0 ? "en" : "vi") : (nb.indexOf("vi") < 0 && nb.indexOf("en") >= 0 ? "en" : "vi"); } });
    real.forEach(function (x) { if (x.l === "?") x.l = x.r; });
    var cur = null;
    toks.forEach(function (x) {
      if (x.l === "n") { if (cur) cur.t += " " + x.t; else segs.push(cur = { l: "vi", t: x.t }); return; }
      if (cur && cur.l === x.l) cur.t += " " + x.t; else segs.push(cur = { l: x.l, t: x.t });
    });
    if (segs.length > 1 && segs[0].l === "vi" && !/[A-Za-z\u00C0-\u1EF9]/.test(segs[0].t)) { segs[1].t = segs[0].t + " " + segs[1].t; segs.shift(); }
    return segs;
  }
  function sayMix(text, who, lang, opt) {
    text = String(text || "").trim(); if (!text) return;
    var segs = splitMix(text, lang === "en" ? "en" : "vi");
    if (segs.length < 2 || segs.every(function (x) { return x.l === segs[0].l; })) return say(text, who, segs.length ? segs[0].l : lang, opt);
    var id = ++mixId, i = 0; opt = opt || {}; mixLive = id;
    pre = {}; segs.slice(0, 8).forEach(function (sg) { preload(sg.t, sg.l); });
    (function next() {
      if (id !== mixId || i >= segs.length) { if (id === mixId) { mixLive = 0; if (opt.done) opt.done(true); } return; }
      var sg = segs[i++], o = {}; for (var k in opt) o[k] = opt[k]; o.done = next;; o.early = i < segs.length;
      say1(sg.t, who, sg.l, o);
    })();
  }
  /* ĐỌC THEO NGÔN NGỮ GIAO DIỆN + MÔN: câu có dấu tiếng Việt lẫn chữ Anh (và ngược lại) được TÁCH từng đoạn, đoạn nào giọng đó.
     ui = "vi"|"en" (ngôn ngữ giao diện). Có dấu Việt: giao diện Anh hoặc môn Tiếng Anh → đọc lẫn (nền theo giao diện); còn lại đọc giọng Việt.
     Không có dấu Việt: môn Tiếng Anh luôn giọng Anh, môn khác theo giao diện. */
  var VI_RE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
  function speak(text, who, ui, opt) {
    text = String(text || ""); ui = ui === "en" ? "en" : "vi";
    /* môn Tiếng Việt: tên chữ / tiếng ngắn đứng riêng ("a.", "bờ") là TIẾNG VIỆT dù giao diện English */
    if (!VI_RE.test(text) && who === "tviet" && /^\s*[A-Za-z]{1,3}[\s.!?,]*$/.test(text)) return say(text, who, "vi", opt);
    if (!VI_RE.test(text)) return say(text, who, who === "tanh" ? "en" : ui, opt);
    if (ui === "en" || who === "tanh") return sayMix(text, who, ui, opt);
    return say(text, who, "vi", opt);
  }
  /* ĐANG ĐỌC? giọng máy, tệp thu sẵn, các mảnh ghép (voice-parts.js) hoặc cả câu đọc lẫn Việt+Anh đang chạy. Các trang chờ "đọc xong rồi mới ẩn/đóng" PHẢI hỏi hàm này
     (chỉ hỏi speechSynthesis.speaking thì tệp mp3 không được tính, nên linh vật và chữ bị ẩn khi clip còn đang đọc). */
  function speaking() {
    return !!((ss && (ss.speaking || ss.pending)) || (curAudio && !curAudio.paused && !curAudio.ended) || (api.partsPlaying && api.partsPlaying()) || (mixLive && mixLive === mixId));
  }
  /* tệp mp3 đang phát của câu hiện tại (null khi giọng máy / câu đọc lẫn nhiều đoạn): bóng thoại linh vật (js/talk-overlay.js) chạy chữ theo currentTime/duration */
  function current() { return mixLive && mixLive === mixId ? null : curAudio; }
  var api = { current: current, mode: mode, setMode: setMode, speaking: speaking, spoken: spoken, speak: speak, sayMix: sayMix, splitMix: splitMix, clearBlocked: function () { blockedArgs = null; }, armUrl: armUrl, armReady: function () { return armP || Promise.resolve(); }, began: began, sharedAudio: sharedAudio, machine: function (t, w, l, o) { try { var ml = root.__vmiss = root.__vmiss || []; if (ml.length < 500) ml.push(l + "|" + t); } catch (e) {} machine(t, w, l, o); }, EXT: EXT, index: function () { return index; }, say: say, stop: stop, key: key, norm: norm, onStop: function (f) { stoppers.push(f); }, url: url, pickVoice: pickVoice, PROFILE: PROFILE, BASE: BASE, voices: function () { return ss ? ss.getVoices() : []; } };
  if (ss && ss.addEventListener) ss.addEventListener("voiceschanged", function () {});
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Voice = api;
})(typeof window !== "undefined" ? window : globalThis);
