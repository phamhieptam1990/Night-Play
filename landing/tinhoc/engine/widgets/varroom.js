/* Widget "varroom": hộp biến, máy hàm, phòng phạm vi (Python). Ba chế độ, mọi thao tác bằng chạm. CSS: th-w-var.css (tiền tố vr-).
   mode "boxes":   { prompt?, boxes:[{name,val?}], values:[số | "xâu" | {expr:"x + 1"}], goal?:{x:7,y:10}, done? }
                   chạm hộp rồi chạm giá trị = gán; chạm hộp rồi chạm hộp khác = đổi chỗ. Sự kiện: assign {name,val,cmd}, swap {a,b}, value {v,boxes}, done, error {kind}, reset.
   mode "machine": { prompt?, func:{name,params:["a","b"],ret:"a + b"}, args:[số | "xâu"], goal?:{out:7}, done? }
                   chạm đối số = vào phễu theo thứ tự; chạm phễu = bỏ; nút chạy: thiếu/dư đối số thì TypeError. Sự kiện: arg {args}, call {args,out,err,ok}, value, done.
   mode "rooms":   { prompt?, vars:[{name,val,home:"in"|"out",glass?:true,hint?}], done? }   (in = trong hàm, out = ngoài hàm; glass = global: home "out", mở cửa kính cho hàm sửa)
                   chạm biến rồi chạm phòng. Sự kiện: scope {name,room,ok}, peek {name,room,seen}, value {v,total}, done {mistakes}, reset. */
(function () {
  var T = window.TH,
    h = T.h;
  var plain = function (s) { return String(s).replace(/\*\*/g, ""); };
  var show = function (v) { return v === null || v === undefined ? "?" : typeof v === "string" ? '"' + v + '"' : String(v); };
  var fix = function (v) { return typeof v === "number" ? +v.toFixed(6) : v; };
  /* tính biểu thức tác giả viết (tên biến/tham số lấy từ scope); chưa có giá trị thì { err } */
  function calc(src, scope) {
    var names = Object.keys(scope);
    for (var i = 0; i < names.length; i++) if (scope[names[i]] === null || scope[names[i]] === undefined) scope[names[i]] = undefined;
    try {
      var used = String(src).match(/[A-Za-z_]\w*/g) || [];
      for (var j = 0; j < used.length; j++) if (names.indexOf(used[j]) >= 0 && scope[used[j]] === undefined) return { err: "NameError", name: used[j] };
      return { v: fix(new Function(names.join(","), "return (" + src + ");").apply(null, names.map(function (k) { return scope[k]; }))) };
    } catch (e) { return { err: "Error" }; }
  }
  /* f.fn(...args) có thể throw new Error("TypeError|lời giải thích") */
  function safe(fn, args) {
    try { return { v: fix(fn.apply(null, args)) }; } catch (e) { var m = String(e.message).split("|"); return { err: m[0], msg: m[1] }; }
  }
  T.widget("varroom", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      mode = p.mode === "machine" || p.mode === "rooms" ? p.mode : "boxes";
    var gone = false, timers = [], sel = null, done = false, resets = 0;
    function later(fn, ms) { timers.push(setTimeout(function () { if (!gone) fn(); }, ms)); }
    function flash(el, cls) { if (!el) return; el.classList.add(cls); later(function () { el.classList.remove(cls); }, 650); }
    var say = h("div", { class: "vr-say", role: "status", "aria-live": "polite" });
    function setSay(a, b) {
      say.textContent = "";
      say.className = "vr-say" + (a ? "" : " q");
      (a ? [h("b", { text: a + " " })].concat(b || []) : p.prompt ? T.kw(p.prompt) : []).forEach(function (n) { say.append(n); });
    }
    var cmd = h("code", { class: "vr-cmd", "aria-live": "polite" });
    var resetB = h("button", { class: "th-btn sec th-ib vr-reset", type: "button", hidden: true, "aria-label": "Làm lại", title: "Làm lại",
      on: { click: function () { reset(); } } }, T.icon("reset", 18), h("span", { class: "th-lbl", text: "Lại" }));
    var stage = h("div", { class: "vr-stage" }),
      dock = h("div", { class: "thw-dock vr-dock", role: "group", "aria-label": mode === "rooms" ? "Biến" : mode === "machine" ? "Đối số" : "Giá trị" });
    var top = h("div", { class: "vr-top" }, say, resetB);
    host.append(h("div", { class: "thw vr vr-m-" + mode }, top, stage, dock));
    var chips = [];
    function chip(label, cls, fn) {
      var b = h("button", { class: "thw-key vr-chip " + (cls || ""), type: "button", role: "checkbox", "aria-checked": "false", on: { click: fn } }, h("span", { class: "vr-cl", text: label }));
      b.setAttribute("aria-label", label);
      chips.push(b);
      dock.append(b);
      return b;
    }
    function finish(extra, mist) {
      done = true;
      resetB.hidden = false;
      host.firstChild.classList.add("vr-done");
      setSay(p.done || "Xong rồi!", extra ? T.kw(extra) : []);
      if (api.say) api.say("Em làm đúng rồi!");
      emit("done", { mistakes: mist || 0 });
    }
    function ok() { if (api.ok) api.ok(); }
    function no() { if (api.no) api.no(); }
    var M = { boxes: boxes, machine: machine, rooms: rooms }[mode]();
    function reset() {
      resets++;
      done = false;
      sel = null;
      resetB.hidden = true;
      host.firstChild.classList.remove("vr-done");
      M.reset();
      emit("reset", { n: resets });
    }
    /* ================= BOXES ================= */
    function boxes() {
      var names = (p.boxes || []).map(function (b) { return b.name; }),
        cur = {}, els = {}, valEls = [], n = 0;
      var vals = (p.values || []).map(function (v) { return typeof v === "object" && v ? v : { lit: v }; });
      function init() { cur = {}; (p.boxes || []).forEach(function (b) { cur[b.name] = b.val === undefined ? null : b.val; }); n = 0; }
      init();
      var shelf = h("div", { class: "vr-shelf" });
      names.forEach(function (nm) {
        var b = h("button", { class: "vr-box", type: "button", "aria-checked": "false", role: "checkbox", on: { click: function () { tapBox(nm); } } },
          h("span", { class: "vr-tag" }, T.icon("variable", 14), h("b", { text: nm })), h("span", { class: "vr-val" }), h("span", { class: "thw-led vr-led" }));
        els[nm] = b;
        shelf.append(b);
      });
      stage.append(shelf, h("div", { class: "vr-cmdrow" }, T.icon("code", 16), cmd));
      vals.forEach(function (v, i) {
        valEls.push(chip(v.expr ? v.expr : show(v.lit), "vr-v", function () { tapVal(i); }));
      });
      function draw() {
        names.forEach(function (nm) {
          var b = els[nm], v = cur[nm];
          b.querySelector(".vr-val").textContent = show(v);
          b.classList.toggle("empty", v === null);
          b.setAttribute("aria-checked", sel && sel.k === "box" && sel.id === nm ? "true" : "false");
          b.setAttribute("aria-label", "Hộp " + nm + (v === null ? ", trống" : ", đang chứa " + show(v)));
        });
        valEls.forEach(function (b, i) { b.setAttribute("aria-checked", sel && sel.k === "val" && sel.id === i ? "true" : "false"); });
      }
      function check() {
        emit("value", { v: n, boxes: Object.assign({}, cur) });
        var g = p.goal;
        if (!g || done) return;
        for (var k in g) if (cur[k] !== g[k]) return;
        later(function () { finish(); }, 350);
      }
      function assign(nm, i) {
        var v = vals[i], val;
        if (v.expr) {
          var r = calc(v.expr, Object.assign({}, cur));
          if (r.err) {
            flash(els[nm], "bad");
            setSay(r.err === "NameError" ? "NameError:" : "Lỗi:", T.kw(r.name ? "hộp **" + r.name + "** còn trống, chưa có giá trị để tính." : "không tính được."));
            emit("error", { kind: r.err });
            sel = null;
            draw();
            return no();
          }
          val = r.v;
        } else val = v.lit;
        cur[nm] = val;
        n++;
        sel = null;
        var text = nm + " = " + (v.expr || show(v.lit));
        cmd.textContent = text;
        setSay("Đã gán.", T.kw("Hộp **" + nm + "** giờ chứa " + show(val) + ", giá trị cũ mất đi."));
        ok();
        draw();
        flash(els[nm], "pop");
        emit("assign", { name: nm, val: val, cmd: text });
        check();
      }
      function tapBox(nm) {
        if (done) return;
        if (sel && sel.k === "val") return assign(nm, sel.id);
        if (sel && sel.k === "box" && sel.id !== nm) {
          var a = sel.id, t = cur[a];
          cur[a] = cur[nm];
          cur[nm] = t;
          n++;
          sel = null;
          cmd.textContent = a + ", " + nm + " = " + nm + ", " + a;
          setSay("Đổi chỗ.", T.kw("Hai hộp **" + a + "** và **" + nm + "** đổi giá trị cho nhau."));
          ok();
          draw();
          flash(els[a], "pop");
          flash(els[nm], "pop");
          emit("swap", { a: a, b: nm, cmd: cmd.textContent });
          return check();
        }
        sel = sel && sel.k === "box" && sel.id === nm ? null : { k: "box", id: nm };
        setSay(sel ? "Chạm một giá trị, hoặc một hộp khác để đổi chỗ." : "");
        draw();
      }
      function tapVal(i) {
        if (done) return;
        if (sel && sel.k === "box") return assign(sel.id, i);
        sel = sel && sel.k === "val" && sel.id === i ? null : { k: "val", id: i };
        setSay(sel ? "Giờ chạm hộp muốn đưa giá trị vào." : "");
        draw();
      }
      cmd.textContent = "…";
      draw();
      setSay("");
      return { reset: function () { init(); cmd.textContent = "…"; setSay(""); draw(); } };
    }
    /* ================= MACHINE ================= */
    function machine() {
      var f = p.func || { name: "f", params: ["a"], ret: "a" },
        ps = f.params || [], argv = [], pool = p.args || [], out = null, bad = null;
      var funnels = h("div", { class: "vr-funnels" }), fEls = [];
      function mk(i) {
        var b = h("button", { class: "vr-funnel", type: "button", on: { click: function () { tapFunnel(i); } } },
          h("span", { class: "vr-fv" }), h("span", { class: "vr-fn" }, i < ps.length ? ps[i] : "dư"));
        fEls[i] = b;
        funnels.append(b);
        return b;
      }
      ps.forEach(function (_, i) { mk(i); });
      var extra = mk(ps.length);
      extra.classList.add("extra");
      var body = h("div", { class: "vr-body" }, T.icon("func", 22), h("code", { class: "vr-def" }, f.name + "(" + ps.join(", ") + ")"), h("span", { class: "thw-led vr-led" }));
      var go = h("button", { class: "th-btn vr-go th-ib", type: "button", "aria-label": "Chạy hàm", title: "Chạy hàm", on: { click: run } },
        T.icon("play", 18), h("span", { class: "th-lbl", text: "Chạy" }));
      var pipe = h("div", { class: "vr-pipe", "aria-live": "polite" }, T.icon("next", 16), h("span", { class: "vr-out" }));
      stage.append(funnels, h("div", { class: "vr-mrow" }, body, go, pipe), h("div", { class: "vr-cmdrow" }, T.icon("code", 16), cmd));
      pool.forEach(function (v) { chip(show(v), "vr-v", function () { addArg(v); }); });
      function callText() { return f.name + "(" + argv.map(show).join(", ") + ")"; }
      function draw() {
        fEls.forEach(function (b, i) {
          var has = i < argv.length;
          b.classList.toggle("on", has);
          b.hidden = i === ps.length && argv.length <= ps.length;
          b.querySelector(".vr-fv").textContent = has ? show(argv[i]) : "";
          b.setAttribute("aria-label", (i < ps.length ? "Phễu " + ps[i] : "Phễu dư") + (has ? ", đang có " + show(argv[i]) : ", trống"));
        });
        body.classList.toggle("err", !!bad);
        body.classList.toggle("on", !bad && out !== null);
        pipe.classList.toggle("on", out !== null && !bad);
        pipe.querySelector(".vr-out").textContent = bad ? "lỗi" : out === null ? "" : out === undefined ? "None" : show(out);
        cmd.textContent = callText();
      }
      function addArg(v) {
        if (done || argv.length > ps.length) return;
        argv.push(v);
        out = null;
        bad = null;
        setSay("Vào phễu.", T.kw(argv.length <= ps.length ? "Đối số này vào tham số **" + ps[argv.length - 1] + "**." : "Dư một đối số, hàm không có phễu cho nó."));
        ok();
        draw();
        flash(fEls[argv.length - 1], "pop");
        emit("arg", { args: argv.slice() });
      }
      function tapFunnel(i) {
        if (done || i >= argv.length) return;
        argv.splice(i, 1);
        out = null;
        bad = null;
        setSay("Lấy ra.", T.kw("Đã bỏ đối số khỏi phễu, các đối số sau dồn lên."));
        draw();
        emit("arg", { args: argv.slice() });
      }
      function run() {
        if (done) return;
        var n = argv.length, d = { args: argv.slice(), n: n };
        if (n !== ps.length) {
          bad = "TypeError";
          out = null;
          var m = n < ps.length ? "thiếu " + (ps.length - n) + " đối số" : "dư " + (n - ps.length) + " đối số";
          setSay("TypeError:", T.kw(f.name + "() cần **" + ps.length + "** đối số nhưng " + (n < ps.length ? "chỉ nhận " + n : "nhận " + n) + " (" + m + ")."));
          flash(body, "bad");
          no();
          draw();
          return emit("call", Object.assign(d, { out: null, err: "TypeError", ok: false }));
        }
        var sc = {};
        ps.forEach(function (k, i) { sc[k] = argv[i]; });
        var r = f.fn ? safe(f.fn, argv) : f.ret === undefined ? { v: undefined } : calc(f.ret, sc);
        bad = r.err ? r.err : null;
        out = r.err ? null : r.v;
        draw();
        if (r.err) {
          setSay(r.err + ":", T.kw(r.msg || "hàm báo lỗi."));
          flash(body, "bad");
          no();
          return emit("call", Object.assign(d, { out: null, err: r.err, ok: false }));
        }
        setSay("Máy chạy.", T.kw(f.ret === undefined ? "Hàm không có return nên trả về **None**." : "Ống ra trả về **" + show(out) + "**."));
        ok();
        flash(pipe, "pop");
        emit("call", Object.assign(d, { out: out, err: null, ok: true }));
        emit("value", { v: out });
        if (p.goal && p.goal.out === out) later(function () { finish(); }, 400);
      }
      draw();
      setSay("");
      return { reset: function () { argv = []; out = null; bad = null; setSay(""); draw(); } };
    }
    /* ================= ROOMS ================= */
    function rooms() {
      var vs = p.vars || [], placed = {}, mistakes = 0, chipEl = {}, roomEl = {}, boxEl = {};
      var wall = h("div", { class: "vr-wall", "aria-hidden": "true" }, T.icon("lock", 16));
      function mkRoom(id, title, icon) {
        var r = h("button", { class: "thw-slot vr-room", type: "button", "data-room": id, on: { click: function () { tapRoom(id); } } },
          h("span", { class: "vr-rt" }, T.icon(icon, 16), h("b", { text: title })), h("span", { class: "vr-rb" }));
        roomEl[id] = r;
        return r;
      }
      var rOut = mkRoom("out", "Ngoài hàm", "world"), rIn = mkRoom("in", "Trong hàm", "func");
      stage.append(h("div", { class: "vr-rooms" }, rOut, wall, rIn));
      vs.forEach(function (v, i) { chipEl[i] = chip(v.name + " = " + show(v.val === undefined ? "?" : v.val) + (v.glass ? "  (global)" : ""), "vr-v", function () { tapVar(i); }); });
      function sees(i, room) { var v = vs[i]; return placed[i] === "in" ? room === "in" : placed[i] === "out"; }
      function draw() {
        vs.forEach(function (v, i) {
          chipEl[i].hidden = placed[i] !== undefined;
          chipEl[i].setAttribute("aria-checked", sel && sel.id === i ? "true" : "false");
        });
        ["out", "in"].forEach(function (id) {
          var rb = roomEl[id].querySelector(".vr-rb");
          rb.textContent = "";
          vs.forEach(function (v, i) {
            if (placed[i] === undefined) return;
            if (!(placed[i] === id || (id === "in" && v.glass && placed[i] === "out"))) return;
            var ghost = placed[i] !== id,
              b = h("span", { class: "vr-mini" + (ghost ? " ghost" : "") + (v.glass ? " glass" : ""), tabindex: "0", role: "button",
                "aria-label": "Hộp " + v.name + (ghost ? " nhìn qua cửa kính" : "") }, h("b", { text: v.name }), h("i", { text: show(v.val) }));
            b.addEventListener("click", function (e) { e.stopPropagation(); peek(i, id); });
            b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); peek(i, id); } });
            boxEl[i + id] = b;
            rb.append(b);
          });
        });
        var glass = vs.some(function (v, i) { return v.glass && placed[i] === "out"; });
        wall.classList.toggle("open", glass);
        wall.setAttribute("title", glass ? "Cửa kính mở (global)" : "Tường kín");
        stage.classList.toggle("glass", glass);
      }
      function peek(i, room) {
        var v = vs[i], seen = sees(i, "out");
        var why = v.glass ? "Biến **" + v.name + "** là **toàn cục**, hàm khai báo **global** nên gán lại được."
          : placed[i] === "out" ? "Biến **" + v.name + "** ở ngoài hàm: ai cũng đọc được."
          : "Biến **" + v.name + "** chỉ sống trong hàm: ngoài hàm gọi tên nó sẽ báo **NameError**.";
        setSay(seen ? "Thấy được." : "Không thấy.", T.kw(why));
        emit("peek", { name: v.name, room: room, seen: seen });
      }
      function tapVar(i) {
        if (done || placed[i] !== undefined) return;
        sel = sel && sel.id === i ? null : { id: i };
        setSay(sel ? "Giờ chạm phòng muốn đặt hộp biến vào." : "");
        draw();
      }
      function tapRoom(id) {
        if (done || !sel) { if (!done && !sel) setSay("Chạm một biến trước, rồi chạm phòng."); return; }
        var i = sel.id, v = vs[i], good = v.home === id;
        sel = null;
        emit("scope", { name: v.name, room: id, ok: good });
        if (!good) {
          mistakes++;
          flash(roomEl[id], "bad");
          setSay("Chưa đúng.", T.kw(v.hint || (v.home === "in" ? "Biến gán **trong hàm** là biến cục bộ, phải ở phòng trong hàm." : "Biến gán **ngoài hàm** là biến toàn cục, thuộc phòng ngoài.")));
          no();
          return draw();
        }
        placed[i] = id;
        setSay("Đúng phòng!", T.kw(v.glass ? "Có **global** nên cửa kính mở: hàm sửa được hộp **" + v.name + "** ở ngoài." : "Hộp **" + v.name + "** nằm đúng phòng."));
        ok();
        draw();
        flash(roomEl[id], "pop");
        var cnt = Object.keys(placed).length;
        emit("value", { v: cnt, total: vs.length });
        if (cnt >= vs.length) later(function () { finish(mistakes ? "Sai " + mistakes + " lần." : "Không sai lần nào.", mistakes); }, 450);
      }
      draw();
      setSay("");
      return { reset: function () { placed = {}; mistakes = 0; setSay(""); draw(); } };
    }
    return {
      destroy: function () {
        gone = true;
        timers.forEach(clearTimeout);
        timers = [];
        host.textContent = "";
      },
    };
  });
})();
