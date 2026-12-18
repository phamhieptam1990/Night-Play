/* Bộ thông dịch Python tối giản (2/4): phân tích cú pháp. TH.py.parse(src) → { body:[node] }; node = { k, line, ... }. Lỗi cú pháp báo tiếng Việt kèm số dòng. */
(function () {
  var P = window.TH.py,
    PyErr = P.PyErr;
  var KW = "if elif else while for in def return break continue pass global import from and or not is None True False lambda class try except finally with del assert raise yield".split(" ");
  var UNSUP = { class: "lớp (class)", try: "try/except", with: "with", lambda: "lambda", del: "del", assert: "assert", raise: "raise", yield: "yield" };
  var CMP = ["==", "!=", "<", ">", "<=", ">="];
  P.parse = function (src, lineBase) {
    var toks = P.lex(src),
      p = 0;
    function cur() {
      return toks[p];
    }
    function isOp(v) {
      return toks[p].t === "op" && toks[p].v === v;
    }
    function isKw(v) {
      return toks[p].t === "name" && toks[p].v === v;
    }
    function show(t) {
      return t.t === "nl" ? "cuối dòng" : t.t === "eof" ? "hết chương trình" : t.t === "indent" ? "chỗ thụt lề" : t.t === "num" ? "số" : t.t === "str" || t.t === "fstr" ? "chuỗi" : "`" + t.v + "`";
    }
    function err(msg, t) {
      throw new PyErr("SyntaxError", msg, (t || cur()).line + (lineBase || 0));
    }
    function bad(what) {
      var t = cur();
      err("Cú pháp sai: cần " + what + " nhưng gặp " + show(t) + (t.t === "op" && t.v === "=" ? ". Nếu muốn so sánh bằng, hãy dùng `==`." : "."));
    }
    function eatOp(v, what) {
      if (!isOp(v)) bad(what || "`" + v + "`");
      return toks[p++];
    }
    function eatKw(v) {
      if (!isKw(v)) bad("`" + v + "`");
      return toks[p++];
    }
    function colon(what) {
      if (!isOp(":")) {
        var t = cur();
        err("Thiếu dấu hai chấm `:` ở cuối dòng " + what + (t.t === "op" && t.v === "=" ? " (muốn so sánh bằng thì dùng `==`)" : "") + ".", toks[p - 1].line > t.line ? toks[p - 1] : t);
      }
      p++;
    }
    function N(k, line, o) {
      o = o || {};
      o.k = k;
      o.line = line + (lineBase || 0);
      return o;
    }
    function block(what) {
      colon(what);
      if (cur().t !== "nl") return [simple()];
      p++;
      if (cur().t !== "indent") err("Sau " + what + " cần một khối lệnh thụt vào (thêm dấu cách đầu dòng ở dòng kế tiếp).", cur());
      p++;
      var body = [];
      while (cur().t !== "dedent" && cur().t !== "eof") body.push(stmt());
      if (cur().t === "dedent") p++;
      return body;
    }
    function stmt() {
      var t = cur();
      if (t.t === "indent") err("Thụt lề thừa ở đầu dòng này (dòng trước không có `:` để mở khối lệnh).", t);
      if (t.t === "name") {
        if (UNSUP[t.v]) err("Lệnh `" + t.v + "` (" + UNSUP[t.v] + ") chưa được hỗ trợ trong trình chạy này.", t);
        if (t.v === "if") return ifStmt();
        if (t.v === "while") {
          p++;
          var c = expr(),
            b = block("lệnh while");
          return N("while", t.line, { cond: c, body: b });
        }
        if (t.v === "for") {
          p++;
          var tg = target();
          eatKw("in");
          var it = exprList(),
            body = block("lệnh for");
          return N("for", t.line, { target: tg, iter: it, body: body });
        }
        if (t.v === "def") {
          p++;
          var nm = cur();
          if (nm.t !== "name" || KW.indexOf(nm.v) >= 0) bad("tên hàm");
          p++;
          eatOp("(");
          var ps = [];
          while (!isOp(")")) {
            var pn = cur();
            if (pn.t !== "name") bad("tên tham số");
            p++;
            var df = null;
            if (isOp("=")) (p++, (df = expr()));
            ps.push({ name: pn.v, def: df });
            if (!isOp(",")) break;
            p++;
          }
          eatOp(")", "`)` đóng danh sách tham số");
          return N("def", t.line, { name: nm.v, params: ps, body: block("lệnh def") });
        }
      }
      var s = simple();
      return s;
    }
    function ifStmt() {
      var t = cur();
      p++;
      var c = expr(),
        b = block("lệnh " + t.v),
        els = null;
      if (isKw("elif")) els = [ifStmt()];
      else if (isKw("else")) {
        p++;
        els = block("lệnh else");
      }
      return N("if", t.line, { cond: c, body: b, els: els });
    }
    function simple() {
      var out = [one()];
      while (isOp(";")) {
        p++;
        if (cur().t === "nl") break;
        out.push(one());
      }
      if (cur().t !== "nl" && cur().t !== "eof") bad("hết lệnh (xuống dòng)");
      if (cur().t === "nl") p++;
      return out.length === 1 ? out[0] : N("seq", out[0].line - (lineBase || 0), { body: out });
    }
    function one() {
      var t = cur();
      if (t.t === "name") {
        if (t.v === "break" || t.v === "continue" || t.v === "pass") return (p++, N(t.v, t.line));
        if (t.v === "return") {
          p++;
          return N("return", t.line, { value: cur().t === "nl" || isOp(";") ? null : exprList() });
        }
        if (t.v === "global") {
          p++;
          var ns = [cur().v];
          p++;
          while (isOp(",")) (p++, ns.push(cur().v), p++);
          return N("global", t.line, { names: ns });
        }
        if (t.v === "import") {
          p++;
          var m = cur().v;
          p++;
          return N("import", t.line, { mod: m, names: null });
        }
        if (t.v === "from") {
          p++;
          var md = cur().v;
          p++;
          eatKw("import");
          var nn = [];
          do {
            if (isOp(",")) p++;
            nn.push(isOp("*") ? (p++, "*") : toks[p++].v);
          } while (isOp(","));
          return N("import", t.line, { mod: md, names: nn });
        }
        if (UNSUP[t.v]) err("Lệnh `" + t.v + "` (" + UNSUP[t.v] + ") chưa được hỗ trợ trong trình chạy này.", t);
        if (t.v === "else" || t.v === "elif") err("`" + t.v + "` đứng riêng: phải đi sau một lệnh `if` và thẳng hàng với `if` đó.", t);
      }
      var e = exprList();
      if (cur().t === "op") {
        var o = cur().v;
        if (o === "=") {
          var tgs = [e],
            val;
          while (isOp("=")) {
            p++;
            val = exprList();
            tgs.push(val);
          }
          val = tgs.pop();
          tgs.forEach(chk);
          return N("assign", t.line, { targets: tgs, value: val });
        }
        if (/^(\+|-|\*|\/|\/\/|%|\*\*)=$/.test(o)) {
          p++;
          chk(e);
          if (e.k === "tuple") err("Không thể dùng `" + o + "` với nhiều biến cùng lúc.", t);
          return N("aug", t.line, { op: o.slice(0, -1), target: e, value: exprList() });
        }
      }
      return N("expr", t.line, { e: e });
    }
    function chk(e) {
      if (e.k === "name" || e.k === "index") return;
      if (e.k === "tuple" || e.k === "list") return e.items.forEach(chk);
      var what = e.k === "call" ? "kết quả của một lời gọi hàm" : e.k === "num" || e.k === "str" ? "một giá trị cố định" : "biểu thức này";
      throw new PyErr("SyntaxError", "Không thể gán giá trị cho " + what + " (bên trái dấu `=` phải là tên biến).", e.line);
    }
    function target() {
      var t = cur(),
        items = [];
      do {
        if (isOp(",")) p++;
        var nt = cur();
        if (nt.t !== "name" || KW.indexOf(nt.v) >= 0) bad("tên biến");
        p++;
        items.push(N("name", nt.line, { id: nt.v }));
      } while (isOp(",") && toks[p + 1].t === "name" && toks[p + 1].v !== "in");
      return items.length === 1 ? items[0] : N("tuple", t.line, { items: items });
    }
    function exprList() {
      var t = cur(),
        e = expr();
      if (!isOp(",")) return e;
      var items = [e];
      while (isOp(",")) {
        p++;
        if (cur().t === "nl" || isOp("=") || isOp(")")) break;
        items.push(expr());
      }
      return N("tuple", t.line, { items: items });
    }
    function expr() {
      var t = cur(),
        e = orE();
      if (isKw("if")) {
        p++;
        var c = orE();
        eatKw("else");
        return N("ifexp", t.line, { cond: c, a: e, b: expr() });
      }
      return e;
    }
    function orE() {
      var t = cur(),
        e = andE();
      while (isKw("or")) (p++, (e = N("or", t.line, { a: e, b: andE() })));
      return e;
    }
    function andE() {
      var t = cur(),
        e = notE();
      while (isKw("and")) (p++, (e = N("and", t.line, { a: e, b: notE() })));
      return e;
    }
    function notE() {
      var t = cur();
      if (isKw("not")) return (p++, N("not", t.line, { a: notE() }));
      return cmp();
    }
    function cmp() {
      var t = cur(),
        e = arith(),
        ops = [];
      for (;;) {
        var o = null;
        if (cur().t === "op" && CMP.indexOf(cur().v) >= 0) o = toks[p++].v;
        else if (isKw("in")) (p++, (o = "in"));
        else if (isKw("not") && toks[p + 1].v === "in") ((p += 2), (o = "not in"));
        else if (isKw("is")) {
          p++;
          o = "is";
          if (isKw("not")) (p++, (o = "is not"));
        } else break;
        ops.push([o, arith()]);
      }
      return ops.length ? N("cmp", t.line, { first: e, ops: ops }) : e;
    }
    function bin(next, set) {
      return function () {
        var t = cur(),
          e = next();
        while (cur().t === "op" && set.indexOf(cur().v) >= 0) {
          var o = toks[p++].v;
          e = N("bin", t.line, { op: o, a: e, b: next() });
        }
        return e;
      };
    }
    var term = bin(unary, ["*", "/", "//", "%"]);
    var arith = bin(term, ["+", "-"]);
    function unary() {
      var t = cur();
      if (isOp("-") || isOp("+")) return (p++, N("neg", t.line, { op: t.v, a: unary() }));
      return power();
    }
    function power() {
      var t = cur(),
        e = postfix();
      if (isOp("**")) (p++, (e = N("bin", t.line, { op: "**", a: e, b: unary() })));
      return e;
    }
    function postfix() {
      var e = atom();
      for (;;) {
        var t = cur();
        if (isOp("(")) {
          p++;
          var args = [],
            kw = {};
          while (!isOp(")")) {
            if (cur().t === "name" && toks[p + 1].t === "op" && toks[p + 1].v === "=") {
              var kn = toks[p].v;
              p += 2;
              kw[kn] = expr();
            } else args.push(expr());
            if (!isOp(",")) break;
            p++;
          }
          eatOp(")", "`)` đóng lời gọi hàm");
          e = N("call", t.line, { f: e, args: args, kw: kw });
        } else if (isOp("[")) {
          p++;
          var lo = null,
            hi = null,
            st = null,
            sl = false;
          if (!isOp(":")) lo = expr();
          if (isOp(":")) {
            sl = true;
            p++;
            if (!isOp(":") && !isOp("]")) hi = expr();
            if (isOp(":")) {
              p++;
              if (!isOp("]")) st = expr();
            }
          }
          eatOp("]", "`]` đóng chỉ số");
          e = sl ? N("slice", t.line, { a: e, lo: lo, hi: hi, step: st }) : N("index", t.line, { a: e, i: lo });
        } else if (isOp(".")) {
          p++;
          var nm = cur();
          if (nm.t !== "name") bad("tên sau dấu chấm");
          p++;
          e = N("attr", t.line, { a: e, name: nm.v });
        } else return e;
      }
    }
    function atom() {
      var t = cur();
      if (t.t === "num") return (p++, N("num", t.line, t.v));
      if (t.t === "str") {
        p++;
        var s = t.v;
        while (cur().t === "str") s += toks[p++].v;
        return N("str", t.line, { v: s });
      }
      if (t.t === "fstr") return (p++, N("fstr", t.line, { parts: P.fparts(t.v, t.line, lineBase || 0) }));
      if (t.t === "name") {
        if (t.v === "None" || t.v === "True" || t.v === "False") return (p++, N("const", t.line, { v: t.v === "None" ? null : t.v === "True" }));
        if (KW.indexOf(t.v) >= 0) {
          if (UNSUP[t.v]) err("Lệnh `" + t.v + "` chưa được hỗ trợ trong trình chạy này.", t);
          bad("một giá trị hoặc tên biến");
        }
        return (p++, N("name", t.line, { id: t.v }));
      }
      if (isOp("(")) {
        p++;
        if (isOp(")")) return (p++, N("tuple", t.line, { items: [] }));
        var e = exprList();
        eatOp(")", "`)` đóng ngoặc");
        return e;
      }
      if (isOp("[")) {
        p++;
        var items = [];
        if (!isOp("]")) {
          var f = expr();
          if (isKw("for")) {
            p++;
            var tg = target();
            eatKw("in");
            var it = orE(),
              cond = null;
            if (isKw("if")) (p++, (cond = orE()));
            eatOp("]", "`]` đóng danh sách");
            return N("comp", t.line, { e: f, target: tg, iter: it, cond: cond });
          }
          items.push(f);
          while (isOp(",")) {
            p++;
            if (isOp("]")) break;
            items.push(expr());
          }
        }
        eatOp("]", "`]` đóng danh sách");
        return N("list", t.line, { items: items });
      }
      if (isOp("{")) err("Kiểu từ điển / tập hợp (dấu `{}`) chưa được hỗ trợ trong trình chạy này.", t);
      bad("một giá trị hoặc tên biến");
    }
    var body = [];
    while (cur().t !== "eof") {
      if (cur().t === "nl") {
        p++;
        continue;
      }
      body.push(stmt());
    }
    return { body: body };
  };
})();
