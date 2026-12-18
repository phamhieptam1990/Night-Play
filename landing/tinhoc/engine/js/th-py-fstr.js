/* Bộ thông dịch Python tối giản (2b/4): tách chuỗi f"..{biểu_thức[!r][:định_dạng]}.." thành các phần. TH.py.fparts(s, line, lineBase) → [{lit}|{e, spec, conv}]. */
(function () {
  var P = window.TH.py,
    PyErr = P.PyErr;
  P.fparts = function fparts(s, line, lineBase) {
    var out = [],
      lit = "",
      i = 0;
    while (i < s.length) {
      var c = s[i];
      if (c === "{" && s[i + 1] === "{") ((lit += "{"), (i += 2));
      else if (c === "}" && s[i + 1] === "}") ((lit += "}"), (i += 2));
      else if (c === "\\" && (s[i + 1] === "{" || s[i + 1] === "}")) ((lit += s[i + 1]), (i += 2));
      else if (c === "{") {
        var d = 1,
          j = i + 1;
        while (j < s.length && d > 0) {
          if (s[j] === "{") d++;
          else if (s[j] === "}") d--;
          j++;
        }
        if (d) throw new PyErr("SyntaxError", "Trong chuỗi f có dấu `{` chưa được đóng bằng `}`.", line + lineBase);
        var body = s.slice(i + 1, j - 1),
          spec = "",
          q = null,
          k,
          dep = 0;
        for (k = 0; k < body.length; k++) {
          var ch = body[k];
          if (q) {
            if (ch === q) q = null;
          } else if (ch === "'" || ch === '"') q = ch;
          else if ("([{".indexOf(ch) >= 0) dep++;
          else if (")]}".indexOf(ch) >= 0) dep--;
          else if (ch === ":" && dep === 0) break;
        }
        if (k < body.length) ((spec = body.slice(k + 1)), (body = body.slice(0, k)));
        var conv = /!([rs])$/.exec(body);
        if (conv) body = body.slice(0, -2);
        if (!body.trim()) throw new PyErr("SyntaxError", "Trong chuỗi f có cặp `{}` trống: hãy viết biểu thức hoặc tên biến vào giữa.", line + lineBase);
        if (lit) out.push({ lit: lit });
        lit = "";
        var sub = P.parse("(" + body + ")\n", lineBase + line - 1).body[0];
        out.push({ e: sub.e, spec: spec ? fparts(spec, line, lineBase) : null, conv: conv ? conv[1] : null });
        i = j;
      } else ((lit += c), i++);
    }
    if (lit) out.push({ lit: lit });
    return out;
  };
})();
