/* Bộ thông dịch Python tối giản (3b/4): hàm dựng sẵn, phương thức list/str, mô-đun math. TH.py.lib.builtins(rt), lib.method(v, tên), lib.module(tên). */
(function () {
  var P = window.TH.py,
    PyErr = P.PyErr,
    L = P.lib;
  function E(kind, msg) {
    return new PyErr(kind, msg, 0);
  }
  function need(name, a, lo, hi) {
    if (a.length < lo || a.length > hi) throw E("TypeError", name + "() cần " + (lo === hi ? lo : lo + " đến " + hi) + " đối số nhưng nhận " + a.length + ".");
  }
  function bigs(name, v) {
    if (typeof v !== "bigint") throw E("TypeError", name + "() cần số nguyên, không phải " + L.tn(v) + ".");
    return v;
  }
  L.builtins = function (rt) {
    var B = {};
    B.print = function (a, kw) {
      var sep = kw.sep == null ? " " : kw.sep,
        end = kw.end == null ? "\n" : kw.end;
      rt.out(a.map(function (x) { return L.str(x); }).join(sep) + end);
      return null;
    };
    B.input = function (a) {
      if (a.length) rt.out(L.str(a[0]));
      var s = rt.input();
      return s;
    };
    B.int = function (a) { need("int", a, 0, 2); return a.length ? L.toInt(a[0], a[1]) : 0n; };
    B.float = function (a) { need("float", a, 0, 1); return a.length ? L.toFloat(a[0]) : 0; };
    B.str = function (a) { return a.length ? L.str(a[0]) : ""; };
    B.bool = function (a) { return a.length ? L.truthy(a[0]) : false; };
    B.repr = function (a) { return L.repr(a[0]); };
    B.len = function (a) { need("len", a, 1, 1); return BigInt(L.len(a[0])); };
    B.range = function (a) {
      need("range", a, 1, 3);
      var v = a.map(function (x) { return bigs("range", typeof x === "boolean" ? BigInt(x) : x); });
      if (v.length === 3 && v[2] === 0n) throw E("ValueError", "Bước của range() không được bằng 0.");
      return v.length === 1 ? new L.PyRange(0n, v[0], 1n) : new L.PyRange(v[0], v[1], v.length === 3 ? v[2] : 1n);
    };
    B.abs = function (a) { need("abs", a, 1, 1); if (!L.isNum(a[0])) throw E("TypeError", "abs() chỉ dùng với số."); return typeof a[0] === "boolean" ? BigInt(a[0]) : a[0] < 0 ? -a[0] : a[0]; };
    function pick(name, sign) {
      return function (a, kw) {
        var xs = a.length === 1 ? L.list(a[0]) : a;
        if (!xs.length) throw E("ValueError", name + "() không có phần tử nào để so sánh.");
        var best = xs[0], bk = kw.key ? rt.call(kw.key, [xs[0]]) : xs[0];
        for (var i = 1; i < xs.length; i++) {
          var k = kw.key ? rt.call(kw.key, [xs[i]]) : xs[i];
          if (L.cmp(sign > 0 ? ">" : "<", k, bk)) (best = xs[i]), (bk = k);
        }
        return best;
      };
    }
    B.max = pick("max", 1);
    B.min = pick("min", -1);
    B.sum = function (a) {
      var t = a.length > 1 ? a[1] : 0n;
      L.list(a[0]).forEach(function (x) { t = L.binop("+", t, x); });
      return t;
    };
    B.round = function (a) { need("round", a, 1, 2); return L.round(a[0], a[1]); };
    B.pow = function (a) { return L.binop("**", a[0], a[1]); };
    B.divmod = function (a) { return L.tuple([L.binop("//", a[0], a[1]), L.binop("%", a[0], a[1])]); };
    B.sorted = function (a, kw) {
      var xs = L.list(a[0]),
        ks = xs.map(function (x) { return kw.key ? rt.call(kw.key, [x]) : x; }),
        ix = xs.map(function (_, i) { return i; });
      ix.sort(function (i, j) { return L.cmp("<", ks[i], ks[j]) ? -1 : L.cmp("<", ks[j], ks[i]) ? 1 : i - j; });
      if (kw.reverse === true) ix.reverse();
      return ix.map(function (i) { return xs[i]; });
    };
    B.list = function (a) { return a.length ? L.list(a[0]) : []; };
    B.tuple = function (a) { return L.tuple(a.length ? L.list(a[0]) : []); };
    B.reversed = function (a) { return L.list(a[0]).reverse(); };
    B.enumerate = function (a, kw) {
      var s = a.length > 1 ? a[1] : kw.start != null ? kw.start : 0n;
      return L.list(a[0]).map(function (x, i) { return L.tuple([BigInt(i) + s, x]); });
    };
    B.zip = function (a) {
      var ls = a.map(L.list), n = ls.length ? Math.min.apply(null, ls.map(function (l) { return l.length; })) : 0, out = [];
      for (var i = 0; i < n; i++) out.push(L.tuple(ls.map(function (l) { return l[i]; })));
      return out;
    };
    B.any = function (a) { return L.list(a[0]).some(L.truthy); };
    B.all = function (a) { return L.list(a[0]).every(L.truthy); };
    B.chr = function (a) { return String.fromCodePoint(Number(bigs("chr", a[0]))); };
    B.ord = function (a) {
      if (typeof a[0] !== "string" || [].concat(Array.from(a[0])).length !== 1) throw E("TypeError", "ord() cần một xâu đúng 1 kí tự.");
      return BigInt(a[0].codePointAt(0));
    };
    B.bin = function (a) { var v = bigs("bin", a[0]); return (v < 0n ? "-0b" : "0b") + (v < 0n ? -v : v).toString(2); };
    B.hex = function (a) { var v = bigs("hex", a[0]); return (v < 0n ? "-0x" : "0x") + (v < 0n ? -v : v).toString(16); };
    B.oct = function (a) { var v = bigs("oct", a[0]); return (v < 0n ? "-0o" : "0o") + (v < 0n ? -v : v).toString(8); };
    B.type = function (a) { return "<class '" + L.type(a[0]) + "'>"; };
    return B;
  };
  var M = {
    math: {
      pi: Math.PI, e: Math.E, inf: Infinity,
      sqrt: function (a) {
        var x = L.toFloat(a[0]);
        if (x < 0) throw E("ValueError", "Không lấy căn bậc hai của số âm (" + L.str(a[0]) + ").");
        return Math.sqrt(x);
      },
      floor: function (a) { return BigInt(Math.floor(L.toFloat(a[0]))); },
      ceil: function (a) { return BigInt(Math.ceil(L.toFloat(a[0]))); },
      fabs: function (a) { return Math.abs(L.toFloat(a[0])); },
      pow: function (a) { return Math.pow(L.toFloat(a[0]), L.toFloat(a[1])); },
      sin: function (a) { return Math.sin(L.toFloat(a[0])); },
      cos: function (a) { return Math.cos(L.toFloat(a[0])); },
      tan: function (a) { return Math.tan(L.toFloat(a[0])); },
      log10: function (a) { return Math.log10(L.toFloat(a[0])); },
      log: function (a) { return a.length > 1 ? Math.log(L.toFloat(a[0])) / Math.log(L.toFloat(a[1])) : Math.log(L.toFloat(a[0])); },
      gcd: function (a) {
        var x = bigs("gcd", a[0]), y = bigs("gcd", a[1]);
        x = x < 0n ? -x : x;
        y = y < 0n ? -y : y;
        while (y) [x, y] = [y, x % y];
        return x;
      },
    },
  };
  L.module = function (n) {
    if (!M[n]) throw E("ImportError", "Thư viện `" + n + "` chưa có trong trình chạy này (hiện có: " + Object.keys(M).join(", ") + ").");
    return M[n];
  };
  function bi(v, name) {
    return Number(bigs(name, v));
  }
  function sfmt(s, a, kw) {
    var auto = 0;
    return s.replace(/\{\{|\}\}|\{([^{}:!]*)(?:![rs])?(?::([^{}]*))?\}/g, function (m, key, spec) {
      if (m === "{{") return "{";
      if (m === "}}") return "}";
      var v = key === "" ? a[auto++] : /^\d+$/.test(key) ? a[+key] : kw[key];
      if (v === undefined) throw E("IndexError", "Chuỗi .format() thiếu giá trị cho `{" + key + "}`.");
      return L.fmt(v, spec || "");
    });
  }
  var LM = {
    append: function (o, a) { need("append", a, 1, 1); o.push(a[0]); return null; },
    extend: function (o, a) { L.list(a[0]).forEach(function (x) { o.push(x); }); return null; },
    insert: function (o, a) { o.splice(Math.max(0, Math.min(bi(a[0], "insert") < 0 ? o.length + bi(a[0], "insert") : bi(a[0], "insert"), o.length)), 0, a[1]); return null; },
    pop: function (o, a) {
      if (!o.length) throw E("IndexError", "Không pop() được vì danh sách đang rỗng.");
      var i = a.length ? bi(a[0], "pop") : -1;
      i = i < 0 ? i + o.length : i;
      if (i < 0 || i >= o.length) throw E("IndexError", "Chỉ số pop() nằm ngoài phạm vi.");
      return o.splice(i, 1)[0];
    },
    remove: function (o, a) {
      for (var i = 0; i < o.length; i++) if (L.eq(o[i], a[0])) return o.splice(i, 1), null;
      throw E("ValueError", "remove(): giá trị " + L.repr(a[0]) + " không có trong danh sách.");
    },
    index: function (o, a) {
      for (var i = 0; i < o.length; i++) if (L.eq(o[i], a[0])) return BigInt(i);
      throw E("ValueError", L.repr(a[0]) + " không có trong danh sách.");
    },
    count: function (o, a) { return BigInt(o.filter(function (x) { return L.eq(x, a[0]); }).length); },
    reverse: function (o) { o.reverse(); return null; },
    clear: function (o) { o.length = 0; return null; },
    copy: function (o) { return o.slice(); },
  };
  var SM = {
    upper: function (s) { return s.toUpperCase(); },
    lower: function (s) { return s.toLowerCase(); },
    title: function (s) { return s.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu, function (_, a, b) { return a + b.toUpperCase(); }); },
    capitalize: function (s) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); },
    swapcase: function (s) { return s.replace(/./g, function (c) { return c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(); }); },
    strip: function (s, a) { return a.length ? s.replace(new RegExp("^[" + a[0].replace(/[\]\\^-]/g, "\\$&") + "]+|[" + a[0].replace(/[\]\\^-]/g, "\\$&") + "]+$", "g"), "") : s.trim(); },
    lstrip: function (s) { return s.replace(/^\s+/, ""); },
    rstrip: function (s) { return s.replace(/\s+$/, ""); },
    split: function (s, a) {
      var r = a.length && a[0] !== null ? s.split(a[0]) : s.trim().split(/\s+/).filter(Boolean);
      return a.length > 1 && a[0] !== null && r.length > bi(a[1], "split") + 1 ? r.slice(0, bi(a[1], "split")).concat(r.slice(bi(a[1], "split")).join(a[0])) : r;
    },
    join: function (s, a) {
      return L.list(a[0]).map(function (x) {
        if (typeof x !== "string") throw E("TypeError", "join() chỉ ghép được các xâu, nhưng gặp " + L.tn(x) + " (hãy đổi bằng str()).");
        return x;
      }).join(s);
    },
    replace: function (s, a) { return s.split(a[0]).join(a[1]); },
    find: function (s, a) { return BigInt(s.indexOf(a[0])); },
    index: function (s, a) {
      var i = s.indexOf(a[0]);
      if (i < 0) throw E("ValueError", "Không tìm thấy " + L.repr(a[0]) + " trong xâu.");
      return BigInt(i);
    },
    count: function (s, a) { return a[0] === "" ? BigInt(s.length + 1) : BigInt(s.split(a[0]).length - 1); },
    startswith: function (s, a) { return s.startsWith(a[0]); },
    endswith: function (s, a) { return s.endsWith(a[0]); },
    isdigit: function (s) { return /^\d+$/.test(s); },
    isalpha: function (s) { return /^\p{L}+$/u.test(s); },
    isupper: function (s) { return s !== s.toLowerCase() && s === s.toUpperCase(); },
    islower: function (s) { return s !== s.toUpperCase() && s === s.toLowerCase(); },
    isspace: function (s) { return /^\s+$/.test(s); },
    zfill: function (s, a) { return s.length >= bi(a[0], "zfill") ? s : "0".repeat(bi(a[0], "zfill") - s.length) + s; },
    center: function (s, a) {
      var n = bi(a[0], "center") - s.length, f = a[1] || " ";
      return n <= 0 ? s : f.repeat(Math.floor(n / 2)) + s + f.repeat(Math.ceil(n / 2));
    },
  };
  /* trả hàm gốc f(args, kw); báo lỗi nếu kiểu không có phương thức đó */
  L.method = function (o, name, rt) {
    var t = L.type(o), f;
    if (t === "str" && name === "format") return function (a, kw) { return sfmt(o, a, kw); };
    if (t === "str" && SM[name]) f = SM[name];
    else if (t === "list" && name === "sort")
      return function (a, kw) {
        var r = rt.builtins.sorted([o], kw);
        for (var i = 0; i < r.length; i++) o[i] = r[i];
        return null;
      };
    else if (t === "list" && LM[name]) f = LM[name];
    else if (t === "tuple" && (name === "index" || name === "count")) f = LM[name];
    if (!f) throw E("AttributeError", "Kiểu " + L.tn(o) + " không có phương thức `" + name + "` (kiểm tra lại tên: Python phân biệt chữ hoa và chữ thường).");
    return function (a) { return f(o, a); };
  };
})();
