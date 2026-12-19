/* Tô màu cú pháp Python (chỉ để HỌC SINH ĐỌC mã dễ hơn, không dùng để chạy). TH.py.hl(dòng) → DocumentFragment các <span class="hl-*">.
   Nhóm màu (tối đa 5): từ khoá (tím, đậm), chuỗi (xanh lá), số (vàng cam), tên hàm / lệnh có sẵn (xanh dương), chú thích (xám nghiêng). Toán tử + biến giữ màu chữ thường. */
(function () {
  var T = window.TH,
    P = (T.py = T.py || {});
  var KW = "if elif else while for in not and or break continue def return import from as pass is True False None del lambda try except finally with global assert class raise".split(" "),
    BI = "print input int float str len range abs min max sum round list bool sorted type pow divmod chr ord".split(" "),
    kw = {},
    bi = {};
  KW.forEach(function (k) { kw[k] = 1; });
  BI.forEach(function (k) { bi[k] = 1; });
  var RE = /(#.*$)|([fFrRbB]{0,2}(?:"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?))|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)|(\s+)|([\s\S])/g;
  function span(c, t) {
    var s = document.createElement("span");
    s.className = c;
    s.textContent = t;
    return s;
  }
  P.hl = function (line) {
    var f = document.createDocumentFragment(),
      m,
      prevDef = false;
    RE.lastIndex = 0;
    while ((m = RE.exec(line))) {
      if (m[1]) f.append(span("hl-c", m[1]));
      else if (m[2]) f.append(span("hl-s", m[2]));
      else if (m[3]) f.append(span("hl-n", m[3]));
      else if (m[4]) {
        var w = m[4],
          call = /^\s*\(/.test(line.slice(RE.lastIndex));
        if (kw[w]) { f.append(span("hl-k", w)); prevDef = w === "def"; continue; }
        if (prevDef || call || bi[w]) f.append(span("hl-f", w));
        else f.append(document.createTextNode(w));
        prevDef = false;
      } else if (m[5]) f.append(document.createTextNode(m[5]));
      else f.append(document.createTextNode(m[6]));
      if (!m[5]) prevDef = prevDef && !!m[5];
    }
    return f;
  };
})();
