/* Widget "cells": hàng ô có chỉ số cho danh sách / xâu Python (B20-B25). Mỗi ô hiện chỉ số dương (trên), giá trị (giữa), chỉ số âm (dưới).
   params: { mode?: "list"|"str", name?: "A", items?: [5,8,2,9,4], text?: "Banana", tools?: ["index","edit","loop","slice","find","split"],
     ops?: ["set","append","insert","del","remove"], start?: 0, loop?: { acc?: "sum"|"count"|"max"|"min"|"none", pred?: { op:"even"|"odd"|"gt"|"eq", v?:n } },
     slice?: { a?:1, b?:3, s?:1 }, find?: { q?: "an" }, split?: { sep?: " ", join?: "-" } }
   Mặc định tools: list → index, edit, loop, slice; str → index, loop, slice, find, split. Chỉ một công cụ thì không hiện thanh chọn.
   Sự kiện: value {tool,...}, index {i,v,err}, edit {op,list,err}, loop {i,acc,done}, slice {a,b,s,out}, find {q,idx}, split {parts,joined}.
   skin?: "train" (toa tàu nối đuôi, đầu tàu + ga, cho danh sách) | "beads" (chuỗi hạt trên dây, cho xâu; công cụ split vẽ các từ tách rời); bỏ trống = ô thường.
   Có skin thì thêm: mũi tên đánh dấu ô đang chọn, hiệu ứng chèn (toa rơi xuống, toa sau trượt), xoá (toa sau trượt lại), kính lúp ở ô tìm thấy.
   Chọn/ô sáng = aria-checked / aria-current (không chỉ màu); CSS: th-w-cells.css + lớp chung .thw-key .thw-seg .thw-box .thw-field. */
(function () {
  var T = window.TH,
    h = T.h,
    MAXN = 12;
  function rep(v, str) { return typeof v === "number" && !str ? String(v) : "'" + v + "'"; }
  function listText(a, str) { return "[" + a.map(function (v) { return rep(v, str); }).join(", ") + "]"; }
  function parse(s) { s = String(s).trim(); return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s; }
  function sliceIdx(n, a, b, s) {   /* đúng ngữ nghĩa Python: a, b = null được; trả mảng chỉ số */
    var lo, hi, out = [], i;
    function norm(x, d, mn, mx) { if (x == null) return d; if (x < 0) x += n; return Math.max(mn, Math.min(mx, x)); }
    if (s > 0) { lo = norm(a, 0, 0, n); hi = norm(b, n, 0, n); for (i = lo; i < hi; i += s) out.push(i); }
    else { lo = norm(a, n - 1, -1, n - 1); hi = norm(b, -1, -1, n - 1); for (i = lo; i > hi; i += s) out.push(i); }
    return out;
  }
  T.widget("cells", function (host, p, api) {
    api = api || {};
    var skin = p.skin === "train" || p.skin === "beads" ? p.skin : "";
    var emit = api.emit || function () {}, str = p.mode === "str", nm = p.name || (str ? "s" : "A");
    var init = str ? String(p.text == null ? "Banana" : p.text).split("") : (p.items || [5, 8, 2, 9, 4]).slice(0, MAXN);
    var items = init.slice(), sel = Math.min(p.start == null ? 0 : p.start, items.length - 1), tool, timer = 0;
    var tools = p.tools || (str ? ["index", "loop", "slice", "find", "split"] : ["index", "edit", "loop", "slice"]);
    var ops = p.ops || ["set", "append", "del"], LB = { index: "Chỉ số", edit: "Sửa", loop: "Duyệt", slice: "Cắt", find: "Tìm", split: "Tách" };
    var S = { ix: sel == null ? 0 : sel, last: "", err: "", hl: [], cur: -1, seen: 0, acc: 0, k: 0, a: 1, b: 3, s: 1, q: "", sep: " ", join: "-", text: init.join("") };
    var lp = p.loop || {}, sp = p.slice || {}, fp = p.find || {}, tp = p.split || {};
    S.a = sp.a === undefined ? 1 : sp.a; S.b = sp.b === undefined ? 3 : sp.b; S.s = sp.s || 1;
    S.q = fp.q == null ? (str ? "an" : String(init[1])) : fp.q; S.sep = tp.sep == null ? " " : tp.sep; S.join = tp.join == null ? "-" : tp.join;
    var cellsEl = h("div", { class: "ce-cells", role: "radiogroup", "aria-label": "Các ô của " + nm }),
      ctl = h("div", { class: "ce-ctl" }),
      read = h("div", { class: "thw-box ce-read thw-read", role: "status", "aria-live": "polite" }),
      segEl = tools.length > 1 ? h("div", { class: "thw-seg", role: "radiogroup", "aria-label": "Công cụ" }) : null;
    host.append(h("div", { class: "thw ce" + (skin ? " ce-sk ce-sk-" + skin : "") }, segEl, cellsEl, ctl, read));
    if (segEl) tools.forEach(function (t) {
      var b = h("button", { class: "thw-key", type: "button", role: "radio", "aria-checked": "false", "data-t": t, on: { click: function () { setTool(t); } } }, LB[t]);
      segEl.append(b);
    });
    function setTool(t) {
      stop(); tool = t; S.err = ""; S.last = ""; S.hl = []; S.cur = -1; S.seen = 0; S.acc = 0; S.k = 0;
      if (t === "loop") items = init.slice();
      if (segEl) [].forEach.call(segEl.children, function (b) { b.setAttribute("aria-checked", String(b.getAttribute("data-t") === t)); });
      buildCtl(); draw();
    }
    function n() { return items.length; }
    function ok() { return S.ix >= 0 ? S.ix < n() : -S.ix <= n(); }
    function pos(i) { return i < 0 ? i + n() : i; }
    function cutMap() {   /* split: mỗi kí tự thuộc từ số mấy; kí tự phân tách = -1 */
      var t = S.text.slice(0, 16), w = -1, gap = true, g = [], i = 0, sp = S.sep, ln, k;
      while (i < t.length) {
        ln = sp === "" ? (/\s/.test(t[i]) ? 1 : 0) : (t.substr(i, sp.length) === sp ? sp.length : 0);
        if (ln) { for (k = 0; k < ln; k++) g.push(-1); i += ln; gap = true; } else { if (gap) w++; gap = false; g.push(w); i++; }
      }
      return g;
    }
    function cellEl(v, i, ni, on, cur, an, cut) {
      var cl = "thw-key ce-cell" + (tool === "loop" && i < S.seen ? " seen" : "");
      if (skin && an) {
        if (an.k === "ins") cl += i === an.i ? " pop" : i > an.i ? " sl-r" : "";
        if (an.k === "del" && i >= an.i) cl += " sl-l";
        if (an.k === "set" && i === an.i) cl += " pop";
      }
      if (skin && tool === "find" && on && S.hl[0] === i) cl += " lens";
      if (cut && cut.w < 0) cl += " cut";
      var b = h("button", { class: cl, type: "button", role: "radio", "aria-checked": String(on), "aria-label": nm + "[" + i + "] hay " + nm + "[" + (i - ni) + "] bằng " + v,
        on: { click: function () { tapCell(i); } } }, h("span", { class: "ce-ix", text: i }), h("b", { class: "ce-v", text: v === " " ? "␣" : v }), h("span", { class: "ce-nx", text: i - ni }));
      if (skin) b.append(h("i", { class: skin === "train" ? "ce-cp" : "ce-st", "aria-hidden": "true" }), h("i", { class: "ce-mk", "aria-hidden": "true" }));
      if (cut && cut.w >= 0) b.style.setProperty("--zh", "var(--z-" + ["blue", "green", "amber", "violet", "rose"][cut.w % 5] + ")");
      if (cur) b.setAttribute("aria-current", "true");
      return b;
    }
    function drawCells() {
      cellsEl.textContent = "";
      cellsEl.classList.toggle("bad", !!S.err);
      var spl = tool === "split", src = spl ? S.text.slice(0, 16).split("") : items, ni = src.length, an = S.an, cm = spl ? cutMap() : null;
      S.an = null;
      if (skin === "train") cellsEl.append(h("span", { class: "ce-loco", "aria-hidden": "true" }, h("b", { text: nm })));
      if (!ni) cellsEl.append(h("div", { class: "ce-empty thw-read", text: nm + " = " + (str ? "''" : "[]") + " (rỗng)" }));
      src.forEach(function (v, i) {
        var on = !spl && (tool === "index" || tool === "edit" ? i === sel && !S.err : S.hl.indexOf(i) >= 0);
        cellsEl.append(cellEl(v, i, ni, on, tool === "loop" && i === S.cur, an, cm ? { w: cm[i] } : null));
      });
      if (skin === "train") cellsEl.append(h("span", { class: "ce-stn", "aria-hidden": "true" }));
    }
    function tapCell(i) {
      if (tool === "loop" || tool === "split") return;
      sel = i; S.ix = i; S.err = "";
      if (tool === "slice") { if (S.tap) { S.b = i; S.tap = 0; } else { S.a = i; S.tap = 1; } buildCtl(); }
      if (tool === "index" || tool === "edit") { S.last = ""; if (tool === "index") buildCtl(); }
      draw(); api.sfx && api.sfx("tick");
      if (tool === "index") emit("index", { i: i, v: items[i], err: false });
    }
    function say(msg, err) { read.textContent = msg; read.classList.toggle("bad", !!err); }
    /* ---- ô điều khiển nhỏ: bộ tăng giảm − / + ---- */
    function stepper(label, get, set, lo, hi, nul) {
      var val = h("b", { class: "ce-sv", "aria-live": "polite" });
      function show() { var v = get(); val.textContent = v == null ? "trống" : v; }
      function go(d) {
        var v = get(), a = nul ? [null] : [];
        for (var i = lo; i <= hi; i++) a.push(i);
        var k = a.indexOf(v); k = (k + d + a.length) % a.length; set(a[k]); show(); draw();
      }
      show();
      return h("div", { class: "ce-step", role: "group", "aria-label": label }, h("span", { class: "thw-lab ce-sl", text: label }),
        h("button", { class: "th-btn sec ce-sb", type: "button", "aria-label": "Giảm " + label, on: { click: function () { go(-1); } } }, "−"), val,
        h("button", { class: "th-btn sec ce-sb", type: "button", "aria-label": "Tăng " + label, on: { click: function () { go(1); } } }, "+"));
    }
    function field(label, get, set, w) {
      var i = h("input", { type: "text", value: get(), "aria-label": label, autocomplete: "off", autocapitalize: "off", spellcheck: "false", style: w ? "width:" + w : "",
        on: { input: function () { set(i.value); draw(); } } });
      return h("label", { class: "thw-field ce-f" }, h("span", { text: label }), i);
    }
    function btn(t, fn, cls, ic) {
      return h("button", { class: "th-btn " + (cls || "sec"), type: "button", on: { click: fn } }, ic ? T.icon(ic, 18) : null, t);
    }
    function buildCtl() {
      ctl.textContent = ""; ctl.className = "ce-ctl ce-" + tool;
      if (tool === "index") ctl.append(stepper(nm + "[ ]", function () { return S.ix; }, function (v) { S.ix = v; S.err = ""; if (ok()) sel = pos(v); else sel = -1; },
        -n() - 1, n() + 1, false));
      if (tool === "edit") {
        ctl.append(field("Giá trị", function () { return S.v == null ? "7" : S.v; }, function (v) { S.v = v; }));
        var row = h("div", { class: "ce-ops" });
        ops.forEach(function (o) { row.append(btn({ set: nm + "[i] = v", append: "append(v)", insert: "insert(i, v)", del: "del " + nm + "[i]", remove: "remove(v)" }[o], function () { doOp(o); }, o === ops[0] ? "pri" : "sec")); });
        ctl.append(row);
      }
      if (tool === "loop") ctl.append(btn("Bước", step, "pri", "next"), btn("Tự chạy", toggle, "sec", "play"), btn("Lại", reset, "sec", "reset"));
      if (tool === "slice") {
        ctl.append(stepper("a", function () { return S.a; }, function (v) { S.a = v; }, -n(), n(), true), stepper("b", function () { return S.b; }, function (v) { S.b = v; }, -n(), n(), true));
        var sg = h("div", { class: "thw-seg ce-stp", role: "radiogroup", "aria-label": "Bước nhảy" });
        [1, 2, -1].forEach(function (v) {
          sg.append(h("button", { class: "thw-key", type: "button", role: "radio", "aria-checked": String(S.s === v), "aria-label": "Bước " + v,
            on: { click: function () { S.s = v; [].forEach.call(sg.children, function (c, i) { c.setAttribute("aria-checked", String([1, 2, -1][i] === v)); }); draw(); } } }, "bước " + v));
        });
        ctl.append(sg);
      }
      if (tool === "find") ctl.append(field(str ? "Tìm xâu" : "Tìm giá trị", function () { return S.q; }, function (v) { S.q = v; }, "8em"));
      if (tool === "split") ctl.append(field("Tách bởi", function () { return S.sep; }, function (v) { S.sep = v; }, "5em"), field("Nối bằng", function () { return S.join; }, function (v) { S.join = v; }, "5em"),
        field("Xâu", function () { return S.text; }, function (v) { S.text = v; }, "100%"));
    }
    /* ---- Sửa danh sách ---- */
    function doOp(o) {
      var v = parse(S.v == null ? "7" : S.v), i = sel == null ? -1 : sel, code = "", err = "", kk = 0;
      if (o === "set") { code = nm + "[" + i + "] = " + rep(v); if (i < 0 || i >= n()) err = "IndexError: list assignment index out of range"; else items[i] = v; }
      if (o === "append") { code = nm + ".append(" + rep(v) + ")"; if (n() >= MAXN) err = "Hộp chỉ chứa " + MAXN + " ô, hãy xoá bớt."; else { items.push(v); sel = n() - 1; } }
      if (o === "insert") { code = nm + ".insert(" + Math.max(i, 0) + ", " + rep(v) + ")"; if (n() >= MAXN) err = "Hộp chỉ chứa " + MAXN + " ô, hãy xoá bớt."; else { items.splice(Math.max(i, 0), 0, v); sel = Math.max(i, 0); } }
      if (o === "del") { code = "del " + nm + "[" + i + "]"; if (i < 0 || i >= n()) err = "IndexError: list assignment index out of range"; else { items.splice(i, 1); sel = Math.min(i, n() - 1); } }
      if (o === "remove") { code = nm + ".remove(" + rep(v) + ")"; var k = kk = items.indexOf(v); if (k < 0) err = "ValueError: list.remove(x): x not in list"; else { items.splice(k, 1); sel = Math.min(k, n() - 1); } }
      S.last = code; S.err = err; S.ix = sel;
      if (!err) S.an = { k: o === "append" || o === "insert" ? "ins" : o === "set" ? "set" : "del", i: o === "append" ? n() - 1 : o === "remove" ? kk : o === "del" ? i : sel };
      if (err) { api.no && api.no(); } else { api.sfx && api.sfx("tick"); }
      draw(); emit("edit", { op: o, list: items.slice(), err: !!err }); emit("value", { tool: "edit", op: o, list: items.slice(), err: !!err });
    }
    /* ---- Duyệt for ---- */
    function pred(v) {
      var q = lp.pred || {};
      if (q.op === "even") return v % 2 === 0; if (q.op === "odd") return v % 2 !== 0;
      if (q.op === "gt") return v > q.v; if (q.op === "eq") return v === q.v; return true;
    }
    function step() {
      if (S.k >= n()) return stop();
      var v = items[S.k], a = lp.acc || "sum";
      S.cur = S.k; S.seen = S.k; S.hl = [];
      if (a === "sum") S.acc += Number(v) || 0;
      else if (a === "count") S.acc += pred(v) ? 1 : 0;
      else if (a === "max") S.acc = S.k ? Math.max(S.acc, v) : v;
      else if (a === "min") S.acc = S.k ? Math.min(S.acc, v) : v;
      S.k++;
      var done = S.k >= n(); if (done) { S.seen = n(); stop(); }
      draw(); api.sfx && api.sfx("tick");
      emit("loop", { i: S.cur, acc: a === "none" ? null : S.acc, done: done }); emit("value", { tool: "loop", i: S.cur, acc: S.acc, done: done });
    }
    function toggle() { if (timer) stop(); else { if (S.k >= n()) reset(); timer = setInterval(step, 750); mark(); } }
    function stop() { if (timer) { clearInterval(timer); timer = 0; } mark(); }
    function mark() { var b = ctl.children[1]; if (b && tool === "loop") b.lastChild.textContent = timer ? "Dừng" : "Tự chạy"; }
    function reset() { stop(); S.cur = -1; S.seen = 0; S.acc = 0; S.k = 0; draw(); }
    /* ---- Đọc kết quả ---- */
    function draw() {
      var m = "", err = false, a = lp.acc || "sum", nmv = tool === "loop" ? "x" : "", i;
      S.hl = tool === "loop" ? [] : S.hl;
      if (tool === "index") {
        if (!ok()) { m = nm + "[" + S.ix + "] → IndexError: " + (str ? "string" : "list") + " index out of range (len = " + n() + ")"; err = true; S.err = "1"; }
        else { S.err = ""; i = pos(S.ix); m = nm + "[" + S.ix + "] = " + rep(items[i], str) + (S.ix >= 0 ? "  (cũng là " + nm + "[" + (i - n()) + "])" : "  (cũng là " + nm + "[" + i + "])"); sel = i; }
        emit("index", { i: S.ix, v: ok() ? items[pos(S.ix)] : null, err: err }); emit("value", { tool: "index", i: S.ix, err: err });
      } else if (tool === "edit") {
        m = S.err ? S.last + " → " + S.err : (S.last ? S.last + "\n" : "") + nm + " = " + listText(items, str) + ", len = " + n(); err = !!S.err;
        if (!S.err && sel != null && sel >= 0 && sel < n()) m += ", đang chọn " + nm + "[" + sel + "]";
      } else if (tool === "loop") {
        if (S.cur < 0) m = "for x in " + nm + ":  bấm “Bước” để đi từng phần tử.";
        else m = "Vòng " + (S.cur + 1) + ": i = " + S.cur + ", x = " + rep(items[S.cur], str) + (a === "none" ? "" : " → " + ({ sum: "tổng", count: "đếm", max: "lớn nhất", min: "nhỏ nhất" }[a]) + " = " + S.acc) + (S.k >= n() ? "  — xong." : "");
        void nmv;
      } else if (tool === "slice") {
        var ix = sliceIdx(n(), S.a, S.b, S.s), out = ix.map(function (j) { return items[j]; });
        S.hl = ix; if (!(S.s === 1 || S.s === 2 || S.s === -1)) S.s = 1;
        var c = nm + "[" + (S.a == null ? "" : S.a) + ":" + (S.b == null ? "" : S.b) + (S.s !== 1 ? ":" + S.s : "") + "]";
        m = c + " = " + (str ? "'" + out.join("") + "'" : listText(out)) + "  (" + out.length + " phần tử)";
        emit("slice", { a: S.a, b: S.b, s: S.s, out: str ? out.join("") : out }); emit("value", { tool: "slice", out: out.length });
      } else if (tool === "find") {
        var q = parse(S.q), idx = -1; S.hl = [];
        if (str) { var t = items.join(""), k = S.q === "" ? -1 : t.indexOf(S.q); idx = k; if (k >= 0) for (i = 0; i < S.q.length; i++) S.hl.push(k + i); m = "'" + S.q + "' in " + nm + " → " + (k >= 0 ? "True" : "False") + "\n" + nm + ".find('" + S.q + "') = " + k; }
        else { items.forEach(function (v, j) { if (v === q) S.hl.push(j); }); idx = items.indexOf(q); m = rep(q) + " in " + nm + " → " + (idx >= 0 ? "True" : "False") + (idx >= 0 ? "\n" + nm + ".index(" + rep(q) + ") = " + idx : ""); }
        emit("find", { q: S.q, idx: idx }); emit("value", { tool: "find", idx: idx });
      } else if (tool === "split") {
        var parts = S.sep === "" ? (S.text.split(/\s+/).filter(Boolean)) : S.text.split(S.sep), joined = parts.join(S.join);
        m = nm + ".split(" + (S.sep === " " ? "" : "'" + S.sep + "'") + ") → " + listText(parts, true) + "\n'" + S.join + "'.join(…) → '" + joined + "'";
        emit("split", { parts: parts, joined: joined }); emit("value", { tool: "split", n: parts.length });
      }
      say(m, err);
      cellsEl.hidden = tool === "split" && skin !== "beads"; if (!cellsEl.hidden) drawCells();
    }
    setTool(tools[0]);
    return { destroy: function () { stop(); host.textContent = ""; } };
  });
})();
