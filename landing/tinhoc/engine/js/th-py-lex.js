/* Bộ thông dịch Python tối giản (1/4): tách từ (lexer). Không eval/Function. window.TH.py.lex(src) → mảng token { t, v, line }.
   t: num | str | fstr | name | op | nl | indent | dedent | eof. Lỗi: ném PyErr (kind, msg tiếng Việt, line). */
(function () {
  var T = (window.TH = window.TH || {}),
    P = (T.py = T.py || {});
  function PyErr(kind, msg, line) {
    this.kind = kind;
    this.msg = msg;
    this.line = line || 0;
  }
  PyErr.prototype.toString = function () {
    return (this.line ? "Dòng " + this.line + ": " : "") + this.msg;
  };
  P.PyErr = PyErr;
  var OPS3 = ["**=", "//=", ">>=", "<<=", "..."],
    OPS2 = ["**", "//", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "->", "<>", "<<", ">>"],
    OPS1 = "+-*/%()[]{}:,.=<>!@&|^~;";
  var ESC = { n: "\n", t: "\t", "\\": "\\", "'": "'", '"': '"', r: "\r", "0": "\0" };
  function isDigit(c) {
    return c >= "0" && c <= "9";
  }
  function isName(c) {
    return c === "_" || (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c > "\x7f";
  }
  P.lex = function (src) {
    var toks = [],
      i = 0,
      line = 1,
      n = src.length,
      depth = 0,
      stack = [0],
      atStart = true;
    src = src.replace(/\r\n?/g, "\n");
    n = src.length;
    function push(t, v) {
      toks.push({ t: t, v: v, line: line });
    }
    while (i < n) {
      if (atStart && depth === 0) {
        var col = 0,
          j = i;
        while (j < n && (src[j] === " " || src[j] === "\t")) {
          col += src[j] === "\t" ? 4 : 1;
          j++;
        }
        if (j >= n) break;
        if (src[j] === "\n" || src[j] === "#") {
          while (j < n && src[j] !== "\n") j++;
          i = j + 1;
          line++;
          continue;
        }
        i = j;
        atStart = false;
        if (col > stack[stack.length - 1]) {
          stack.push(col);
          push("indent", col);
        } else {
          while (col < stack[stack.length - 1]) {
            stack.pop();
            push("dedent", col);
          }
          if (col !== stack[stack.length - 1])
            throw new PyErr("IndentationError", "Thụt lề không khớp với các dòng phía trên (hãy dùng cùng số dấu cách cho các lệnh cùng khối).", line);
        }
      }
      var c = src[i];
      if (c === " " || c === "\t") {
        i++;
        continue;
      }
      if (c === "#") {
        while (i < n && src[i] !== "\n") i++;
        continue;
      }
      if (c === "\\" && src[i + 1] === "\n") {
        i += 2;
        line++;
        continue;
      }
      if (c === "\n") {
        if (depth === 0) {
          if (toks.length && toks[toks.length - 1].t !== "nl") push("nl");
          atStart = true;
        }
        i++;
        line++;
        continue;
      }
      if (isDigit(c) || (c === "." && isDigit(src[i + 1] || ""))) {
        var m = /^(0[xX][0-9a-fA-F]+|0[bB][01]+|0[oO][0-7]+|(\d[\d_]*)?\.?\d*([eE][+-]?\d+)?)/.exec(src.slice(i));
        var s = m[0].replace(/_/g, "");
        if (isName(src[i + s.length] || "")) throw new PyErr("SyntaxError", "Tên hoặc số viết sai: `" + src.slice(i, i + s.length + 1) + "` (tên không được bắt đầu bằng chữ số).", line);
        push("num", /^0[xXbBoO]/.test(s) ? { int: parseInt(s.slice(2), { x: 16, b: 2, o: 8 }[s[1].toLowerCase()]) } : /[.eE]/.test(s) ? { f: parseFloat(s) } : { int: s });
        i += m[0].length;
        continue;
      }
      var pre = /^([fFrRbBuU]{1,2})(['"])/.exec(src.slice(i, i + 3));
      if (c === '"' || c === "'" || pre) {
        var flags = pre ? pre[1].toLowerCase() : "";
        i += flags.length;
        var q = src[i],
          tri = src.substr(i, 3) === q + q + q,
          ql = tri ? 3 : 1,
          start = line,
          out = "",
          raw = flags.indexOf("r") >= 0;
        i += ql;
        for (;;) {
          if (i >= n) throw new PyErr("SyntaxError", "Chuỗi chưa được đóng: thiếu dấu nháy " + q + " ở cuối.", start);
          var d = src[i];
          if (src.substr(i, ql) === new Array(ql + 1).join(q)) {
            i += ql;
            break;
          }
          if (d === "\n" && !tri) throw new PyErr("SyntaxError", "Chuỗi chưa được đóng: thiếu dấu nháy " + q + " trước khi hết dòng.", line);
          if (d === "\\" && !raw) {
            var e = src[i + 1];
            if (e === "\n") {
              i += 2;
              line++;
              continue;
            }
            out += flags.indexOf("f") >= 0 && (e === "{" || e === "}") ? "\\" + e : ESC[e] != null ? ESC[e] : "\\" + e;
            i += 2;
            continue;
          }
          if (d === "\n") line++;
          out += d;
          i++;
        }
        toks.push({ t: flags.indexOf("f") >= 0 ? "fstr" : "str", v: out, line: start });
        continue;
      }
      if (isName(c)) {
        var k = i;
        while (k < n && (isName(src[k]) || isDigit(src[k]))) k++;
        push("name", src.slice(i, k));
        i = k;
        continue;
      }
      var o3 = src.substr(i, 3),
        o2 = src.substr(i, 2);
      if (OPS3.indexOf(o3) >= 0) (push("op", o3), (i += 3));
      else if (OPS2.indexOf(o2) >= 0) (push("op", o2), (i += 2));
      else if (OPS1.indexOf(c) >= 0) {
        if ("([{".indexOf(c) >= 0) depth++;
        else if (")]}".indexOf(c) >= 0) {
          depth--;
          if (depth < 0) throw new PyErr("SyntaxError", "Thừa dấu đóng ngoặc `" + c + "` (không có dấu mở tương ứng).", line);
        }
        push("op", c);
        i++;
      } else if (c === "$" || c === "?" || c === "`") throw new PyErr("SyntaxError", "Kí tự `" + c + "` không dùng được trong Python.", line);
      else throw new PyErr("SyntaxError", "Kí tự lạ `" + c + "` (có thể là dấu nháy cong hoặc dấu cách đặc biệt khi chép từ nơi khác).", line);
    }
    if (depth > 0) throw new PyErr("SyntaxError", "Thiếu dấu đóng ngoặc: có ngoặc mở nhưng chưa đóng.", line);
    if (toks.length && toks[toks.length - 1].t !== "nl") push("nl");
    while (stack.length > 1) {
      stack.pop();
      push("dedent");
    }
    push("eof");
    return toks;
  };
})();
