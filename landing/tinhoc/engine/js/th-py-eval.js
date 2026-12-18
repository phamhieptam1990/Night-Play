/* Bộ thông dịch Python tối giản (4/4): chạy cây cú pháp. TH.py.run(src, { inputs, maxSteps, trace }) →
   { out, error: {kind,msg,line}|null, events: [{ line, scope, vars:[[tên,repr,kiểu]], out }], steps }. Không eval/Function, không mạng. Giới hạn bước chống treo. */
(function () {
  var P = window.TH.py,
    PyErr = P.PyErr,
    L = P.lib;
  var BRK = { s: "break" },
    CNT = { s: "continue" };
  function PyFunc(name, params, body, defs) {
    this.name = name;
    this.params = params;
    this.body = body;
    this.defs = defs;
  }
  P.run = function (src, opts) {
    opts = opts || {};
    var res = { out: "", error: null, events: [], steps: 0 },
      maxSteps = opts.maxSteps || 200000,
      maxEv = opts.maxEvents || 1500,
      inputs = Array.isArray(opts.inputs) ? opts.inputs.slice() : String(opts.inputs || "") ? String(opts.inputs).split("\n") : [],
      steps = 0,
      line = 0,
      depth = 0,
      tree;
    var rt = {
      out: function (s) {
        res.out += s;
        if (res.out.length > 20000) throw new PyErr("MemoryError", "In ra quá nhiều chữ (trên 20000 kí tự); có thể vòng lặp bị lặp mãi.", line);
      },
      input: function () {
        if (!inputs.length) throw new PyErr("EOFError", "Chương trình gọi input() nhưng ô Dữ liệu nhập đã hết dòng. Hãy gõ thêm dữ liệu, mỗi lần nhập một dòng.", line);
        var s = inputs.shift();
        if (opts.echoInput !== false) rt.out(s + "\n");
        return s;
      },
      call: function (f, a, kw) {
        return callF(f, a, kw || {});
      },
    };
    var B = L.builtins(rt);
    rt.builtins = B;
    var G = Object.create(null),
      frame = { vars: G, name: "main", glob: null };
    function fail(kind, msg, ln) {
      return new PyErr(kind, msg, ln || line);
    }
    function lookup(n) {
      if (n in frame.vars) return frame.vars[n];
      if (n in G) return G[n];
      if (n in B) return B[n];
      var low = n.toLowerCase(),
        near = Object.keys(frame.vars).concat(Object.keys(G), Object.keys(B)).filter(function (k) {
          return k.toLowerCase() === low;
        })[0];
      throw fail("NameError", "Tên `" + n + "` chưa được định nghĩa (chưa gán giá trị trước khi dùng, hoặc gõ sai tên)." +
          (near ? " Có phải bạn muốn viết `" + near + "` (chú ý chữ hoa/thường)?" : ""));
    }
    function setVar(n, v) {
      (frame.glob && frame.glob.indexOf(n) >= 0 ? G : frame.vars)[n] = v;
    }
    function snap() {
      var vs = [];
      Object.keys(frame.vars).forEach(function (k) {
        var v = frame.vars[k];
        if (v instanceof PyFunc) return;
        var r = L.str(v, true);
        vs.push([k, r.length > 60 ? r.slice(0, 57) + "..." : r, L.type(v)]);
      });
      return vs;
    }
    function rec(ln, end) {
      if (!opts.trace) return;
      if (res.events.length >= maxEv) throw fail("TraceLimit", "Quá nhiều bước để theo dõi (hơn " + maxEv + "). Hãy dùng ví dụ ngắn hơn (ít vòng lặp hơn).", ln);
      res.events.push({ line: ln, scope: frame.name, vars: snap(), out: res.out.length, end: !!end });
    }
    function tick() {
      if (++steps > maxSteps) throw fail("StepLimit", "Chương trình chạy quá lâu (hơn " + maxSteps + " bước). " +
          "Có thể có vòng lặp không bao giờ dừng: hãy kiểm tra điều kiện của while.");
    }
    function callF(f, a, kw) {
      if (typeof f === "function") return f(a, kw);
      if (!(f instanceof PyFunc)) throw fail("TypeError", L.tn(f) + " không phải là hàm nên không gọi được bằng dấu ngoặc ( ).");
      var ps = f.params,
        vars = Object.create(null);
      if (a.length > ps.length) throw fail("TypeError", "Hàm " + f.name + "() nhận tối đa " + ps.length + " đối số nhưng được gọi với " + a.length + ".");
      ps.forEach(function (p, i) {
        if (i < a.length) vars[p.name] = a[i];
        else if (p.name in kw) vars[p.name] = kw[p.name];
        else if (f.defs[i] !== undefined) vars[p.name] = f.defs[i];
        else throw fail("TypeError", "Hàm " + f.name + "() thiếu đối số `" + p.name + "` (cần " + ps.length + " đối số, được " + a.length + ").");
      });
      if (++depth > 120) throw fail("RecursionError", "Hàm gọi lại chính nó quá sâu (quá 120 tầng): có thể thiếu điều kiện dừng.");
      var saved = frame,
        savedLine = line;
      frame = { vars: vars, name: f.name + "()", glob: [] };
      try {
        var r = block(f.body);
        return r && r.ret !== undefined ? r.ret : null;
      } finally {
        frame = saved;
        depth--;
        line = savedLine;
      }
    }
    function block(list) {
      for (var i = 0; i < list.length; i++) {
        var r = exec(list[i]);
        if (r) return r;
      }
    }
    function assign(t, v) {
      if (t.k === "name") return setVar(t.id, v);
      if (t.k === "index") {
        var c = ev(t.a),
          ix = ev(t.i);
        if (typeof c === "string") throw fail("TypeError", "Xâu không thể sửa từng kí tự (xâu là bất biến); hãy tạo xâu mới.");
        if (!Array.isArray(c) || c.tup) throw fail("TypeError", (c && c.tup ? "Bộ (tuple)" : L.tn(c)) + " không cho gán theo chỉ số.");
        L.idx(c, ix);
        var n = Number(ix);
        c[n < 0 ? n + c.length : n] = v;
        return;
      }
      var vs = L.list(v);
      if (vs.length !== t.items.length) throw fail("ValueError", "Không gán được: vế trái có " + t.items.length + " biến nhưng vế phải có " + vs.length + " giá trị.");
      t.items.forEach(function (x, i) {
        assign(x, vs[i]);
      });
    }
    function exec(s) {
      tick();
      line = s.line;
      var k = s.k;
      if (k === "expr") return rec(line), void ev(s.e);
      if (k === "assign") {
        rec(line);
        var v = ev(s.value);
        s.targets.forEach(function (t) {
          assign(t, v);
        });
        return;
      }
      if (k === "aug") {
        rec(line);
        var cur = ev(s.target),
          val = ev(s.value);
        if (s.op === "+" && Array.isArray(cur) && !cur.tup && Array.isArray(val)) return void val.slice().forEach(function (x) { cur.push(x); });
        return assign(s.target, L.binop(s.op, cur, val));
      }
      if (k === "if") {
        rec(line);
        if (L.truthy(ev(s.cond))) return block(s.body);
        return s.els ? block(s.els) : undefined;
      }
      if (k === "while") {
        for (;;) {
          line = s.line;
          rec(line);
          tick();
          if (!L.truthy(ev(s.cond))) return;
          var r = block(s.body);
          if (r === BRK) return;
          if (r && r !== CNT) return r;
        }
      }
      if (k === "for") {
        var any = false,
          it = L.iter(ev(s.iter));
        for (var x = it.next(); !x.done; x = it.next()) {
          any = true;
          line = s.line;
          assign(s.target, x.value);
          rec(line);
          tick();
          var r2 = block(s.body);
          if (r2 === BRK) return;
          if (r2 && r2 !== CNT) return r2;
        }
        if (!any) rec(line);
        return;
      }
      if (k === "def") {
        rec(line);
        var defs = s.params.map(function (p) {
          return p.def ? ev(p.def) : undefined;
        });
        return void setVar(s.name, new PyFunc(s.name, s.params, s.body, defs));
      }
      if (k === "return") {
        rec(line);
        if (depth === 0) throw fail("SyntaxError", "Lệnh return chỉ dùng được bên trong hàm (def).");
        return { ret: s.value ? ev(s.value) : null };
      }
      if (k === "break" || k === "continue") return rec(line), k === "break" ? BRK : CNT;
      if (k === "pass") return rec(line);
      if (k === "global") return rec(line), void (frame.glob && (frame.glob = frame.glob.concat(s.names)));
      if (k === "seq") return block(s.body);
      if (k === "import") {
        rec(line);
        var m = L.module(s.mod);
        if (!s.names) return void setVar(s.mod, m);
        s.names.forEach(function (n) {
          if (n === "*") Object.keys(m).forEach(function (q) { setVar(q, m[q]); });
          else if (!(n in m)) throw fail("ImportError", "Không có `" + n + "` trong thư viện " + s.mod + ".");
          else setVar(n, m[n]);
        });
      }
    }
    function contains(a, b) {
      if (typeof b === "string") {
        if (typeof a !== "string") throw fail("TypeError", "Toán tử `in` với xâu cần vế trái là xâu, không phải " + L.tn(a) + ".");
        return b.indexOf(a) >= 0;
      }
      if (b instanceof L.PyRange || Array.isArray(b)) return L.list(b).some(function (x) { return L.eq(x, a); });
      throw fail("TypeError", "Toán tử `in` cần vế phải là xâu, danh sách hoặc range, không phải " + L.tn(b) + ".");
    }
    function ev(n) {
      switch (n.k) {
        case "num":
          return n.f !== undefined ? n.f : BigInt(n.int);
        case "str":
          return n.v;
        case "const":
          return n.v;
        case "name":
          return lookup(n.id);
        case "list":
          return n.items.map(ev);
        case "tuple":
          return L.tuple(n.items.map(ev));
        case "neg":
          return L.neg(n.op, ev(n.a));
        case "not":
          return !L.truthy(ev(n.a));
        case "and": {
          var a = ev(n.a);
          return L.truthy(a) ? ev(n.b) : a;
        }
        case "or": {
          var o = ev(n.a);
          return L.truthy(o) ? o : ev(n.b);
        }
        case "ifexp":
          return L.truthy(ev(n.cond)) ? ev(n.a) : ev(n.b);
        case "bin":
          line = n.line;
          return L.binop(n.op, ev(n.a), ev(n.b));
        case "cmp": {
          var l = ev(n.first);
          line = n.line;
          for (var i = 0; i < n.ops.length; i++) {
            var op = n.ops[i][0],
              r = ev(n.ops[i][1]),
              ok = op === "in" ? contains(l, r) : op === "not in" ? !contains(l, r) : op === "is" ? l === r : op === "is not" ? l !== r : L.cmp(op, l, r);
            if (!ok) return false;
            l = r;
          }
          return true;
        }
        case "index":
          line = n.line;
          return L.idx(ev(n.a), ev(n.i));
        case "slice":
          line = n.line;
          return L.slice(ev(n.a), n.lo && ev(n.lo), n.hi && ev(n.hi), n.step && ev(n.step));
        case "attr": {
          line = n.line;
          var base = ev(n.a);
          if (base && typeof base === "object" && !Array.isArray(base) && !(base instanceof L.PyRange)) {
            if (!(n.name in base)) throw fail("AttributeError", "Thư viện không có `" + n.name + "`.");
            return base[n.name];
          }
          return L.method(base, n.name, rt);
        }
        case "call": {
          var f = ev(n.f),
            args = n.args.map(ev),
            kw = {};
          Object.keys(n.kw).forEach(function (q) { kw[q] = ev(n.kw[q]); });
          line = n.line;
          tick();
          return callF(f, args, kw);
        }
        case "fstr":
          return fparts(n.parts);
        case "comp": {
          var out = [],
            it = L.iter(ev(n.iter));
          for (var x = it.next(); !x.done; x = it.next()) {
            tick();
            assign(n.target, x.value);
            if (!n.cond || L.truthy(ev(n.cond))) out.push(ev(n.e));
          }
          return out;
        }
      }
      throw fail("Error", "Biểu thức chưa được hỗ trợ.");
    }
    function fparts(parts) {
      return parts.map(function (p) {
        if (p.lit !== undefined) return p.lit;
        var v = ev(p.e);
        if (p.conv === "r") v = L.repr(v);
        return L.fmt(v, p.spec ? fparts(p.spec) : "");
      }).join("");
    }
    try {
      tree = P.parse(src);
      block(tree.body);
      rec(0, true);
    } catch (e) {
      if (e instanceof PyErr) res.error = { kind: e.kind, msg: e.msg, line: e.line || line };
      else if (e instanceof RangeError) res.error = { kind: "RecursionError", msg: "Chương trình lồng quá sâu hoặc quá lớn.", line: line };
      else res.error = { kind: "Error", msg: "Lỗi không mong đợi: " + (e && e.message), line: line };
      if (opts.trace && res.error.kind !== "SyntaxError" && res.error.kind !== "IndentationError" && res.error.kind !== "TraceLimit")
        res.events.push({ line: res.error.line, scope: frame.name, vars: snap(), out: res.out.length, err: true });
    }
    res.steps = steps;
    return res;
  };
})();
