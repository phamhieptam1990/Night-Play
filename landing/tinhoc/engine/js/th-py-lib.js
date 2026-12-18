/* Bộ thông dịch Python tối giản (3/4): giá trị và thư viện. int = BigInt, float = number, str, bool, None = null, list = mảng, tuple = mảng có cờ tup.
   TH.py.lib: type, truthy, repr, str, binop, compare, fmt, builtins, method. Lỗi: PyErr tiếng Việt (line gán sau ở eval). */
(function () {
  var P = window.TH.py,
    PyErr = P.PyErr;
  var L = (P.lib = {});
  function E(kind, msg) {
    return new PyErr(kind, msg, 0);
  }
  function PyRange(a, b, s) {
    this.a = a;
    this.b = b;
    this.s = s;
  }
  L.PyRange = PyRange;
  L.tuple = function (arr) {
    arr.tup = true;
    return arr;
  };
  L.type = function (v) {
    return v === null ? "NoneType" : typeof v === "bigint" ? "int" : typeof v === "number" ? "float" : typeof v === "string" ? "str" : typeof v === "boolean" ? "bool"
      : Array.isArray(v) ? (v.tup ? "tuple" : "list") : v instanceof PyRange ? "range" : "function";
  };
  L.truthy = function (v) {
    if (v === null) return false;
    if (typeof v === "bigint") return v !== 0n;
    if (Array.isArray(v) || typeof v === "string") return v.length > 0;
    if (v instanceof PyRange) return L.len(v) > 0;
    return !!v;
  };
  function fixed(x, d) {
    if (Math.abs(x) < 1e21) {
      var e = Math.abs(x).toFixed(Math.min(100, d + 30)),
        tail = e.slice(e.indexOf(".") + 1 + d);
      if (/^50*$/.test(tail)) {
        var k = Math.floor(Math.abs(x) * Math.pow(10, d)),
          s = String(k % 2 === 0 ? k : k + 1);
        if (d > 0) {
          s = ("000000000000000000000" + s).slice(-Math.max(s.length, d + 1));
          s = s.slice(0, s.length - d) + "." + s.slice(s.length - d);
        }
        return (x < 0 ? "-" : "") + s;
      }
    }
    return x.toFixed(d);
  }
  function fl(x) {
    if (x !== x) return "nan";
    if (!isFinite(x)) return x > 0 ? "inf" : "-inf";
    var a = Math.abs(x);
    if (a >= 1e16 || (a < 1e-4 && x !== 0)) return x.toExponential().replace(/e([+-])(\d)$/, "e$10$2");
    if (Number.isInteger(x)) return (Object.is(x, -0) ? "-0" : String(x)) + ".0";
    return String(x);
  }
  L.fixed = fixed;
  L.repr = function (v) {
    if (typeof v === "string") {
      var q = v.indexOf("'") >= 0 && v.indexOf('"') < 0 ? '"' : "'";
      return q + v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/\t/g, "\\t").replace(q === "'" ? /'/g : /"/g, "\\" + q) + q;
    }
    return L.str(v, true);
  };
  L.str = function (v, inner) {
    if (v === null) return "None";
    if (typeof v === "string") return inner ? L.repr(v) : v;
    if (typeof v === "boolean") return v ? "True" : "False";
    if (typeof v === "bigint") return v.toString();
    if (typeof v === "number") return fl(v);
    if (Array.isArray(v)) {
      var s = v.map(function (x) {
        return L.repr(x);
      });
      return v.tup ? "(" + s.join(", ") + (v.length === 1 ? ",)" : ")") : "[" + s.join(", ") + "]";
    }
    if (v instanceof PyRange) return "range(" + v.a + ", " + v.b + (v.s !== 1n ? ", " + v.s : "") + ")";
    return "<hàm " + (v.name || "") + ">";
  };
  var isNum = function (v) {
    return typeof v === "bigint" || typeof v === "number" || typeof v === "boolean";
  };
  L.isNum = isNum;
  function num(v) {
    return typeof v === "boolean" ? (v ? 1n : 0n) : v;
  }
  var SYM = { "+": "cộng", "-": "trừ", "*": "nhân", "/": "chia", "//": "chia lấy phần nguyên", "%": "chia lấy dư", "**": "lũy thừa" };
  var TN = { int: "số nguyên", float: "số thực", str: "xâu", list: "danh sách", tuple: "bộ", bool: "đúng/sai", NoneType: "None", range: "range", function: "hàm" };
  L.tn = function (v) {
    return TN[L.type(v)];
  };
  function bigPow(a, b) {
    if (b > 100000n) throw E("OverflowError", "Số mũ quá lớn, trình chạy này không tính được.");
    return a ** b;
  }
  L.binop = function (op, a, b) {
    a = num(a);
    b = num(b);
    if (isNum(a) && isNum(b)) {
      var bi = typeof a === "bigint" && typeof b === "bigint";
      if (!bi) {
        a = Number(a);
        b = Number(b);
      }
      if (op === "+") return a + b;
      if (op === "-") return a - b;
      if (op === "*") return a * b;
      if (op === "/") {
        if (Number(b) === 0) throw E("ZeroDivisionError", "Không thể chia cho 0.");
        return Number(a) / Number(b);
      }
      if (op === "//" || op === "%") {
        if (Number(b) === 0) throw E("ZeroDivisionError", "Không thể chia cho 0" + (op === "%" ? " (phép chia lấy dư)." : "."));
        if (bi) {
          if (op === "//") {
            var q = a / b;
            return a % b !== 0n && a < 0n !== b < 0n ? q - 1n : q;
          }
          var r = a % b;
          return r !== 0n && r < 0n !== b < 0n ? r + b : r;
        }
        return op === "//" ? Math.floor(a / b) : a - b * Math.floor(a / b);
      }
      if (op === "**") {
        if (bi) {
          if (b >= 0n) return bigPow(a, b);
          if (a === 0n) throw E("ZeroDivisionError", "Không thể lấy 0 mũ số âm.");
          return Math.pow(Number(a), Number(b));
        }
        return Math.pow(a, b);
      }
    }
    if (op === "+") {
      if (typeof a === "string" && typeof b === "string") return a + b;
      if (Array.isArray(a) && Array.isArray(b) && !a.tup === !b.tup) return a.tup ? L.tuple(a.concat(b)) : a.concat(b);
      if (typeof a === "string" || typeof b === "string")
        throw E("TypeError", "Không thể cộng " + L.tn(a) + " với " + L.tn(b) + ". Hãy đổi kiểu bằng str(...) hoặc int(...) / float(...) trước khi cộng.");
    }
    if (op === "*") {
      var s = typeof a === "string" || Array.isArray(a) ? a : typeof b === "string" || Array.isArray(b) ? b : null,
        k = s === a ? b : a;
      if (s !== null && typeof k === "bigint") {
        if (k < 0n) k = 0n;
        if (Number(k) * s.length > 1e6) throw E("MemoryError", "Kết quả quá dài, trình chạy này không tạo được.");
        var out = typeof s === "string" ? s.repeat(Number(k)) : [];
        if (typeof s !== "string") for (var i = 0n; i < k; i++) out = out.concat(s);
        return typeof s !== "string" && s.tup ? L.tuple(out) : out;
      }
      if (s !== null) throw E("TypeError", "Phép nhân xâu/danh sách cần số nguyên (không phải " + L.tn(k) + ").");
    }
    throw E("TypeError", "Không thể " + SYM[op] + " " + L.tn(a) + " với " + L.tn(b) + " (kiểu dữ liệu không phù hợp).");
  };
  L.neg = function (op, v) {
    v = num(v);
    if (!isNum(v)) throw E("TypeError", "Dấu " + op + " đứng trước chỉ dùng với số, không dùng với " + L.tn(v) + ".");
    return op === "-" ? -v : v;
  };
  L.eq = function (a, b) {
    if (isNum(a) && isNum(b)) return num(a) == num(b); // eslint-disable-line eqeqeq
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length || !a.tup !== !b.tup) return false;
      for (var i = 0; i < a.length; i++) if (!L.eq(a[i], b[i])) return false;
      return true;
    }
    return a === b;
  };
  L.cmp = function (op, a, b) {
    if (op === "==") return L.eq(a, b);
    if (op === "!=") return !L.eq(a, b);
    var x = a,
      y = b;
    if (isNum(a) && isNum(b)) (x = num(a)), (y = num(b));
    else if (Array.isArray(a) && Array.isArray(b)) {
      for (var i = 0; i < Math.min(a.length, b.length); i++) if (!L.eq(a[i], b[i])) return L.cmp(op, a[i], b[i]);
      (x = a.length), (y = b.length);
    } else if (typeof a !== typeof b || a === null || typeof a === "function")
      throw E("TypeError", "Không so sánh '" + op + "' được giữa " + L.tn(a) + " và " + L.tn(b) + ".");
    return op === "<" ? x < y : op === ">" ? x > y : op === "<=" ? x <= y : x >= y;
  };
  L.len = function (v) {
    if (typeof v === "string" || Array.isArray(v)) return v.length;
    if (v instanceof PyRange) {
      var n = v.s > 0n ? (v.b - v.a + v.s - 1n) / v.s : (v.a - v.b - v.s - 1n) / -v.s;
      return n < 0n ? 0 : Number(n);
    }
    throw E("TypeError", "len() không dùng được với " + L.tn(v) + ".");
  };
  L.iter = function* (v) {
    if (v instanceof PyRange) {
      for (var i = v.a; v.s > 0n ? i < v.b : i > v.b; i += v.s) yield i;
    } else if (typeof v === "string") yield* v.split("");
    else if (Array.isArray(v)) {
      for (var j = 0; j < v.length; j++) yield v[j];
    } else throw E("TypeError", L.tn(v) + " không thể dùng trong vòng lặp for (cần danh sách, xâu hoặc range).");
  };
  L.list = function (v) {
    return Array.from(L.iter(v));
  };
  L.idx = function (c, i) {
    if (typeof i === "boolean") i = BigInt(i);
    if (typeof i !== "bigint") throw E("TypeError", "Chỉ số phải là số nguyên, không phải " + L.tn(i) + ".");
    if (c instanceof PyRange) c = L.list(c);
    if (typeof c !== "string" && !Array.isArray(c)) throw E("TypeError", L.tn(c) + " không có chỉ số [ ].");
    var n = Number(i),
      k = n < 0 ? n + c.length : n;
    if (k < 0 || k >= c.length) throw E("IndexError", "Chỉ số " + n + " nằm ngoài phạm vi (độ dài là " + c.length + ", chỉ số hợp lệ từ " + -c.length + " đến " + (c.length - 1) + ").");
    return c[k];
  };
  L.slice = function (c, lo, hi, st) {
    if (c instanceof PyRange) c = L.list(c);
    if (typeof c !== "string" && !Array.isArray(c)) throw E("TypeError", L.tn(c) + " không cắt lát [ : ] được.");
    var n = c.length,
      s = st == null ? 1 : Number(st);
    if (s === 0) throw E("ValueError", "Bước cắt lát không được bằng 0.");
    var f = function (x, d) {
      if (x == null) return d;
      x = Number(x);
      return x < 0 ? Math.max(x + n, s > 0 ? 0 : -1) : Math.min(x, s > 0 ? n : n - 1);
    };
    var a = f(lo, s > 0 ? 0 : n - 1),
      b = f(hi, s > 0 ? n : -1),
      out = [];
    for (var i = a; s > 0 ? i < b : i > b; i += s) out.push(c[i]);
    return typeof c === "string" ? out.join("") : c.tup ? L.tuple(out) : out;
  };
  L.toInt = function (v, base) {
    if (typeof v === "bigint") return v;
    if (typeof v === "boolean") return BigInt(v);
    if (typeof v === "number") {
      if (!isFinite(v)) throw E("ValueError", "Không đổi " + fl(v) + " thành số nguyên được.");
      return BigInt(Math.trunc(v));
    }
    if (typeof v === "string") {
      var b = base ? Number(base) : 10,
        t = v.trim().replace(/_/g, "");
      if (b === 10 ? /^[+-]?\d+$/.test(t) : t && parseInt(t, b).toString(b) === t.toLowerCase().replace(/^\+/, "")) return BigInt(b === 10 ? t : parseInt(t, b));
      throw E("ValueError", "Không đổi được " + L.repr(v) + " thành số nguyên (xâu phải chỉ gồm chữ số, ví dụ \"12\"; số thực như \"3.5\" cần dùng float()).");
    }
    throw E("TypeError", "int() không đổi được " + L.tn(v) + " thành số nguyên.");
  };
  L.toFloat = function (v) {
    if (typeof v === "number") return v;
    if (typeof v === "bigint" || typeof v === "boolean") return Number(v);
    if (typeof v === "string") {
      var t = v.trim().replace(/_/g, "");
      if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) return parseFloat(t);
      if (/^[+-]?(inf|infinity)$/i.test(t)) return t[0] === "-" ? -Infinity : Infinity;
      if (/^nan$/i.test(t)) return NaN;
      throw E("ValueError", "Không đổi được " + L.repr(v) + " thành số thực (cần dạng như \"3.5\" hoặc \"12\"; dùng dấu chấm, không dùng dấu phẩy).");
    }
    throw E("TypeError", "float() không đổi được " + L.tn(v) + " thành số thực.");
  };
  /* định dạng {x:>8.2f} */
  L.fmt = function (v, spec) {
    if (!spec) return L.str(v);
    var m = /^(?:(.)?([<>^=]))?([+\- ])?(0)?(\d+)?(,)?(?:\.(\d+))?([bdeEfFgnosxX%])?$/.exec(spec);
    if (!m) throw E("ValueError", "Định dạng không hợp lệ: '" + spec + "'.");
    var fill = m[1] || (m[4] ? "0" : " "),
      al = m[2] || (m[4] ? "=" : typeof v === "string" ? "<" : ">"),
      sign = m[3] || "",
      w = m[5] ? +m[5] : 0,
      comma = m[6],
      pr = m[7] != null ? +m[7] : null,
      ty = m[8],
      s,
      sg = "";
    if (typeof v === "string") {
      if (ty && ty !== "s") throw E("ValueError", "Không dùng định dạng '" + ty + "' với xâu.");
      s = pr != null ? v.slice(0, pr) : v;
    } else if (isNum(v)) {
      v = num(v);
      if (ty === "s") throw E("ValueError", "Không dùng định dạng 's' với số.");
      var f = typeof v === "number" ? v : null;
      if (f !== null && (ty === "d" || ty === "x" || ty === "b" || ty === "o")) throw E("ValueError", "Định dạng '" + ty + "' chỉ dùng với số nguyên.");
      var neg = v < 0;
      var a = neg ? -v : v;
      if (ty === "f" || ty === "F" || ty === "%" || (f !== null && !ty && pr != null) || (ty === undefined && pr != null && typeof v === "bigint")) {
        var x = Number(a) * (ty === "%" ? 100 : 1);
        s = fixed(x, pr == null ? 6 : pr) + (ty === "%" ? "%" : "");
      } else if (ty === "e" || ty === "E") s = Number(a).toExponential(pr == null ? 6 : pr).replace(/e([+-])(\d)$/, "e$10$2");
      else if (ty === "x" || ty === "X") (s = a.toString(16)), ty === "X" && (s = s.toUpperCase());
      else if (ty === "b") s = a.toString(2);
      else if (ty === "o") s = a.toString(8);
      else s = typeof a === "bigint" ? a.toString() : fl(a);
      if (comma) s = s.replace(/^\d+/, function (d) {
        return d.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      });
      sg = neg ? "-" : sign === "+" ? "+" : sign === " " ? " " : "";
    } else s = L.str(v);
    var pad = Math.max(0, w - s.length - sg.length),
      fp = new Array(pad + 1).join(fill);
    return al === "<" ? sg + s + fp : al === "^" ? fp.slice(0, pad >> 1) + sg + s + fp.slice(pad >> 1) : al === "=" ? sg + fp + s : fp + sg + s;
  };
  L.round = function (v, nd) {
    if (typeof v === "bigint" || typeof v === "boolean") return nd == null || nd >= 0n ? num(v) : v;
    if (typeof v !== "number") throw E("TypeError", "round() chỉ dùng với số, không dùng với " + L.tn(v) + ".");
    if (nd == null) {
      if (!isFinite(v)) throw E("ValueError", "Không làm tròn " + fl(v) + " thành số nguyên được.");
      return BigInt(fixed(v, 0));
    }
    return parseFloat(fixed(v, Number(nd)));
  };
})();
