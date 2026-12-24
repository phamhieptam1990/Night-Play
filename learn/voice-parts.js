/* GHÉP SỐ + KHUNG CÂU cho giọng thu sẵn (P3). Đề Toán có số ngẫu nhiên ("6 cộng 3 bằng") không thể thu cả câu: cắt đề thành [chữ][số][chữ]…, mỗi mảnh là một tệp
   thu sẵn trong shared/audio/voice/<en|vi>/ (cùng khoá Voice.key). NẾU thiếu dù một mảnh thì KHÔNG phát tệp nào: Voice.say lui về giọng máy cho cả câu (không nửa tệp nửa máy).
   Số 0–999.999 → VoiceParts.numPieces(n, lang) = các mảnh chữ ("125" → ["một trăm", "hai mươi lăm"]); bộ sinh scripts/learn/voice-collect-speak.js dùng CHÍNH hàm này để biết mảnh nào cần tệp.
   Số thập phân (23,75 → hai mươi ba, phẩy, bảy mươi lăm) và phân số (1/5 → một, phần, năm) cũng ghép được (partWords); số > 999.999 hoặc mơ hồ → giọng máy. Phát bằng MỘT thẻ <audio> đổi src (iPhone chỉ mở khoá phát cho thẻ đã được chạm). */
(function (root) {
  "use strict";
  var VI_U = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
  var EN_U = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen"];
  var EN_T = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

  /* một số 0–100 thành CHỮ trọn vẹn (một mảnh) */
  function below100(n, lang) {
    if (lang === "en") return n < 20 ? EN_U[n] : n === 100 ? "one hundred" : EN_T[Math.floor(n / 10)] + (n % 10 ? " " + EN_U[n % 10] : "");
    if (n < 10) return VI_U[n]; if (n === 10) return "mười"; if (n === 100) return "một trăm";
    var t = Math.floor(n / 10), u = n % 10;
    if (t === 1) return "mười " + (u === 5 ? "lăm" : VI_U[u]);
    return VI_U[t] + " mươi" + (u === 0 ? "" : " " + (u === 1 ? "mốt" : u === 5 ? "lăm" : VI_U[u]));
  }
  /* 0–999 thành mảnh. afterThousand=true: phần dưới 100 đứng sau "nghìn" thì đọc "không trăm linh…" (1005 → một nghìn không trăm linh năm) */
  function hundreds(n, lang, afterThousand) {
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h > 0) out.push(lang === "en" ? EN_U[h] + " hundred" : VI_U[h] + " trăm");
    else if (afterThousand && r > 0 && lang === "vi") out.push("không trăm");
    if (r === 0) return out;
    if (lang === "vi" && (h > 0 || afterThousand) && r < 10) out.push("linh " + VI_U[r]);
    else out.push(below100(r, lang));
    return out;
  }
  function numPieces(n, lang) {
    n = Number(n); lang = lang === "en" ? "en" : "vi";
    if (!isFinite(n) || n < 0 || n > 999999 || Math.floor(n) !== n) return null;
    if (n <= 100) return [below100(n, lang)];
    if (n < 1000) return hundreds(n, lang, false);
    var th = Math.floor(n / 1000), r = n % 1000, out = [];
    out = th < 100 ? [below100(th, lang)] : hundreds(th, lang, false);
    out.push(lang === "en" ? "thousand" : "nghìn");
    return r === 0 ? out : out.concat(hundreds(r, lang, true));
  }
  /* mọi mảnh số có thể cần (để sinh tệp): 0–100, N trăm, linh N / không trăm, nghìn */
  function allNumberPieces(lang) {
    var set = {}, add = function (a) { (a || []).forEach(function (x) { if (x) set[x] = 1; }); }, i;
    for (i = 0; i <= 100; i++) add(numPieces(i, lang));
    for (i = 1; i <= 9; i++) add(numPieces(i * 100, lang));
    add(numPieces(1000, lang)); add(numPieces(1005, lang)); add(numPieces(1050, lang));
    if (lang === "vi") for (i = 1; i <= 9; i++) add(numPieces(100 + i, lang));
    add([lang === "en" ? "point" : "phẩy", lang === "en" ? "over" : "phần"]);   /* nối số thập phân / phân số */
    return Object.keys(set);
  }
  /* cắt câu thành mảnh: [{ t: "chữ" }, { n: 125 }, { n: 23, d: "75" } (số thập phân 23,75), { n: 1, f: 5 } (phân số 1/5), …]; null nếu số quá lớn / mơ hồ (1.000, 1,2,3 …) */
  function split(text) {
    text = String(text || "");
    var out = [], re = /\d+(?:[.,]\d+|\/\d+)?/g, last = 0, m, pc;
    while ((m = re.exec(text))) {
      var tok = m[0], nx = text.charAt(m.index + tok.length), pi = tok.search(/[.,\/]/);
      if (tok.length > 7 || /\d\/\d+\/\d/.test(text.slice(m.index, m.index + tok.length + 4)) || (pi > 0 && tok.charAt(pi) !== "/" && (/[.,]\d/.test(text.slice(m.index + tok.length, m.index + tok.length + 2)) || tok.length - pi - 1 === 3))) return null;   // 1.000 / 1,2,3 / ngày 1/5/2026 …
      if (m.index > last) out.push({ t: text.slice(last, m.index) });
      if (pi < 0) { if (tok.length > 6) return null; pc = { n: +tok }; }
      else if (tok.charAt(pi) === "/") { pc = { n: +tok.slice(0, pi), f: +tok.slice(pi + 1) }; if (pc.n > 100 || pc.f > 100 || pc.f === 0) return null; }
      else { pc = { n: +tok.slice(0, pi), d: tok.slice(pi + 1) }; if (pc.n > 999999 || pc.d.length > 4) return null; }
      out.push(pc); last = m.index + tok.length;
    }
    if (last < text.length) out.push({ t: text.slice(last) });
    return out.filter(function (p) { return p.n != null || /[\p{L}\p{N}]/u.test(p.t); });
  }
  /* một mảnh số (n / thập phân / phân số) → danh sách mảnh chữ để phát; null nếu không đọc được. Thập phân Việt: phần thập phân 1–2 chữ số đọc như số ("23,75" → hai mươi ba, phẩy, bảy mươi lăm),
     có số 0 đứng đầu hoặc dài hơn thì đọc từng chữ số; tiếng Anh: từng chữ số. Phân số: tử + "phần" (Anh "over") + mẫu. */
  function partWords(p, lang) {
    var a = numPieces(p.n, lang); if (!a) return null; a = a.slice();
    if (p.d != null) {
      a.push(lang === "en" ? "point" : "phẩy");
      var d = String(p.d), digits = lang === "en" || d.charAt(0) === "0" || d.length > 2;
      if (digits) { for (var i = 0; i < d.length; i++) a.push(numPieces(+d.charAt(i), lang)[0]); } else a = a.concat(numPieces(+d, lang));
    } else if (p.f != null) { var b = numPieces(p.f, lang); if (!b) return null; a.push(lang === "en" ? "over" : "phần"); a = a.concat(b); }
    return a;
  }
  var api = { numPieces: numPieces, allNumberPieces: allNumberPieces, split: split, partWords: partWords };

  /* ---- phát (chỉ trong trình duyệt, khi đã nạp learn/voice.js) ---- */
  var el = null, token = 0;
  function stopParts() { token++; if (el) { try { el.pause(); } catch (e) {} } }
  function play(text, lang, opt) {
    var V = root.Voice, idx = V && V.index && V.index(); if (!idx || !root.Audio) return false;
    var sp = split(text); if (!sp || !sp.some(function (p) { return p.n != null; })) return false;
    var ids = [], i, j, k;
    for (i = 0; i < sp.length; i++) {
      var ws = sp[i].n != null ? partWords(sp[i], lang) : [sp[i].t];
      /* đơn vị đứng một mình sau số ("25 °C", "30 m") KHÔNG được dùng chung tệp của chữ cái "c" / "m" (khoá bỏ dấu câu): đọc tên đơn vị */
      if (lang === "vi" && sp[i].n == null && i && sp[i - 1].n != null) { var un = /^\s*(°C|m)[\s.,;:!?]*$/.exec(sp[i].t); if (un) ws = [un[1] === "m" ? "mét" : "độ xê"]; }
      if (!ws) return false;
      for (j = 0; j < ws.length; j++) { k = lang + "/" + V.key(lang, ws[j]); if (idx[k]) ids.push(V.url(k)); else if (sp[i].n == null && V.machine) ids.push({ m: ws[j] }); else return false; }   /* mảnh chữ thiếu mp3: chỉ mảnh đó đọc máy, các mảnh khác vẫn mp3 */
    }
    if (ids.length < 2 || !ids.some(function (u) { return typeof u === "string"; })) return false;   /* một mảnh duy nhất đã được Voice.say xử lý như câu thường; toàn mảnh máy thì để đọc máy nguyên câu */
    var my = ++token, blobs = {};
    ids.forEach(function (u) { if (typeof u === "string" && !blobs[u]) try { root.fetch(u).then(function (r) { return r.blob(); }).then(function (b) { blobs[u] = root.URL.createObjectURL(b); }, function () {}); } catch (e) {} });   /* tải SONG SONG mọi mảnh ngay từ đầu; mảnh nào về rồi thì nối bằng blob (không chờ mạng giữa các mảnh) */
    if (!el) el = (V.sharedAudio && V.sharedAudio("parts")) || new Audio(); el.__sil = false;
    var n = 0, ss = root.speechSynthesis; try { if (ss && (ss.speaking || ss.pending)) ss.cancel(); } catch (e) {}
    (function next() {
      if (my !== token) return;
      if (n >= ids.length) { if (opt && opt.done) opt.done(true); return; }
      var cur = ids[n++]; if (typeof cur !== "string") { try { el.pause(); } catch (e) {} V.machine(cur.m, "def", lang, { done: function () { next(); }, fail: function () { next(); } }); return; }
      el.onended = next; el.onerror = next; el.src = blobs[cur] || cur;
      var pr = el.play(); if (pr && pr.catch) pr.catch(function () { if (my === token && n === 1) { token++; if (opt && opt.fail) opt.fail("blocked"); } });
    })();
    return true;
  }
  api.tryParts = play; api.stop = stopParts;
  var playing = function () { return !!el && !!el.src && !el.paused && !el.ended; };
  api.playing = playing;
  if (root.Voice && root.Voice.onStop) { root.Voice.onStop(stopParts); root.Voice.tryParts = play; root.Voice.partsPlaying = playing; }
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.VoiceParts = api;
})(typeof window !== "undefined" ? window : globalThis);
