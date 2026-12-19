/* Widget "flow": sơ đồ khối / lưu đồ lắp rồi chạy. Khung sơ đồ có khối cố định + ô trống nét đứt, khay khối bên dưới; chạm khối rồi chạm ô để lắp
   (hoặc chạm ô trước), rồi nút Chạy: bi chạy dọc mũi tên theo đầu vào thử (nút −/+ hoặc công tắc), nhánh đúng sáng.
   kind: "gates" (cổng AND/OR/NOT/XOR: công tắc → cổng → đèn, đèn đổi ngay khi gạt) | "branch" (if) | "loop" (for/while) | "pipeline" (các công đoạn nối tiếp).
   params: { kind, prompt?, vh?:120 (cao khung, rộng cố định 280), nodes:[{id,type,label,x,y (0-100),w?,h?,slot?,ph?,op?,v?,act?,test?,out?,note?}],
     edges:[[a,b,nhãn?("yes"|"no"|chữ),via?:[[x,y]… % điểm gấp khúc]], tray:[{id,label,slot,icon?,why?,hint?}] (cả mồi không có ô đúng), decoys?:[],
       inputs?:[{id,label,value,min,max,step,bool?,on?,off?}], init?:{biến:số} }
   type: start|end (viên thuốc) proc io decide (lục giác) | in (công tắc) gate (op) lamp (đèn). act:[biến,"="|"+="|"-="|"*=",số|biến] chạy khi tới khối; test:[biến,"<"|">"|"<="|">="|"=="|"!=",số|biến]
   chọn nhánh yes/no; out:"biến" in ra. Hẹp (<300px) hoặc cỡ chữ lớn: dạng danh sách khối (không vẽ dây); giảm chuyển động: nút Bước.
   Sự kiện: place {node,part,ok}, run {input,path,out,ok,lamp?}, input {id,v}, value {v,total}, done {mistakes}, reset {n}. CSS: th-w-flow.css */
(function () {
  var T = window.TH,
    h = T.h,
    S = T.svg,
    VW = 280;
  var plain = function (s) { return String(s).replace(/\*\*/g, ""); };
  var pts = function (a) { var o = []; for (var i = 0; i < a.length; i += 2) o.push(a[i] + "," + a[i + 1]); return o.join(" "); };
  var LT = function (l) { return l === "yes" ? "Đúng" : l === "no" ? "Sai" : l || ""; };
  var CMP = { "<": function (a, b) { return a < b; }, ">": function (a, b) { return a > b; }, "<=": function (a, b) { return a <= b; },
    ">=": function (a, b) { return a >= b; }, "==": function (a, b) { return a === b; }, "!=": function (a, b) { return a !== b; } };
  var ACT = { "=": function (a, b) { return b; }, "+=": function (a, b) { return a + b; }, "-=": function (a, b) { return a - b; }, "*=": function (a, b) { return a * b; } };
  var GATE = { AND: function (a) { return a.every(Boolean); }, OR: function (a) { return a.some(Boolean); }, NOT: function (a) { return !a[0]; },
    XOR: function (a) { return a.filter(Boolean).length % 2 === 1; }, NAND: function (a) { return !a.every(Boolean); }, NOR: function (a) { return !a.some(Boolean); } };
  var ROLE = { start: "green", end: "green", proc: "blue", gate: "blue", io: "violet", in: "violet", decide: "amber", lamp: "amber" };
  T.widget("flow", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {}, fsf = api.fs || function () { return 1; };
    var kind = p.kind || "branch", VH = p.vh || 120, nodes = p.nodes || [], tray = (p.tray || []).concat(p.decoys || []), inputs = p.inputs || [];
    var by = {}, outs = {}, E = [], inp = {}, placed = {}, used = {}, sel = null, mistakes = 0, resets = 0, doneSent = false, gone = false, timers = [];
    var view = "", lit = { n: {}, e: {} }, here = null, running = null, ball = null, raf = 0, ro = null, ballEl = null, svgEl = null;
    nodes.forEach(function (n) { by[n.id] = n; outs[n.id] = []; });
    (p.edges || []).forEach(function (e, i) {
      if (by[e[0]] && by[e[1]]) { var o = { a: e[0], b: e[1], lab: e[2], via: e[3] || null, i: i }; E.push(o); outs[o.a].push(o); }
    });
    var total = nodes.filter(function (n) { return n.slot; }).length;
    function resetInputs() { inputs.forEach(function (i) { inp[i.id] = i.bool ? !!i.value : i.value == null ? i.min || 0 : i.value; }); }
    resetInputs();
    function part(id) { for (var i = 0; i < tray.length; i++) if (tray[i].id === id) return tray[i]; }
    function later(fn, ms) { var id = setTimeout(function () { if (!gone) fn(); }, ms); timers.push(id); }
    function reduced() { return !!(T.fx && T.fx.reduced && T.fx.reduced()); }
    function lbl(n) { var pt = placed[n.id] && part(placed[n.id]); return pt ? plain(pt.label) : plain(n.label || ""); }
    function ph(n) { return n.ph || "Ô trống"; }
    var root = h("div", { class: "thw fl" }), say = h("div", { class: "fl-say", role: "status", "aria-live": "polite" }),
      stage = h("div", { class: "fl-stage", style: "aspect-ratio:" + VW + " / " + VH }), dock = h("div", { class: "thw-dock fl-dock", role: "group", "aria-label": "Khối" }),
      ctl = h("div", { class: "fl-ctl" }), ivals = {};
    var top = h("div", { class: "fl-top" });
    function setSay(t, a) {
      say.textContent = "";
      say.classList.toggle("q", !!a);
      [].concat(T.kw(t || p.prompt || "")).forEach(function (x) { say.append(x); });
    }
    function btn(cls, ic, text, tip, fn) {
      var b = h("button", { class: "thw-key fl-b " + cls, type: "button", "aria-label": tip, title: tip, on: { click: fn } }, T.icon(ic, 20), h("span", { class: "th-lbl", text: text }));
      return b;
    }
    var bGo = btn("fl-go th-btn pri", "play", "Chạy", "Chạy thử sơ đồ", go), bStep = btn("fl-step", "step", "Bước", "Đi một bước", function () { advance(); }),
      bReset = btn("fl-rs", "reset", "Lại", "Lắp lại từ đầu", reset);
    bStep.hidden = bReset.hidden = true;
    inputs.forEach(function (i) {
      var g = h("div", { class: "fl-in" }), v = h("b", { class: "fl-iv", "aria-live": "polite" });
      ivals[i.id] = v;
      if (i.bool) {
        var k = h("button", { class: "thw-key fl-sw", type: "button", role: "switch", on: { click: function () { setIn(i, !inp[i.id]); } } }, h("span",
          { class: "thw-led" }), h("span", { text: i.label }));
        g.append(k);
        ivals[i.id] = k;
      } else {
        var sb = function (d, t) { return h("button", { class: "thw-key fl-pm", type: "button", "aria-label": (d < 0 ? "Giảm " : "Tăng ") + i.label, text: t, on: { click: function () {
          setIn(i, Math.max(i.min == null ? -1e9 : i.min, Math.min(i.max == null ? 1e9 : i.max, inp[i.id] + d * (i.step || 1)))); } } }); };
        g.append(h("span", { class: "fl-il", text: i.label }), sb(-1, "−"), v, sb(1, "+"));
        g.classList.add("fl-step2");
      }
      ctl.append(g);
    });
    top.append(say, bStep, bGo, bReset);
    root.append(top, stage, dock, ctl);
    host.append(root);
    layout();
    drawAll();
    setSay("", 1);
    if (window.ResizeObserver) { ro = new ResizeObserver(layout); ro.observe(root); } else window.addEventListener("resize", layout);
    function layout() {
      var w = root.clientWidth, v = fsf() >= 1.3 || (w > 0 && w < 300) ? "list" : "map";
      root.classList.toggle("fl-wide", w >= 480 && fsf() < 1.3);
      root.setAttribute("data-view", v);
      if (v !== view) { view = v; if (running) clearTrail(); if (svgEl || stage.firstChild) drawAll(); }
    }
    /* ---------- hình học ---------- */
    function box(n) {
      var t = n.type || "proc", w = n.w, hh = n.h;
      if (!w) {
        var len = Math.max(lbl(n).length, n.slot ? ph(n).length : 0);
        tray.forEach(function (q) { if (q.slot === n.id && !q.decoy) len = Math.max(len, plain(q.label).length); });
        w = Math.max(t === "lamp" ? 30 : t === "in" ? 44 : t === "gate" ? 50 : 48, Math.min(112, len * 6.4 + (t === "decide" ? 34 : 18)));
      }
      return { x: n.x * VW / 100, y: n.y * VH / 100, w: w, h: hh || (t === "decide" ? 38 : t === "lamp" ? 30 : t === "gate" ? 32 : 28) };
    }
    function clip(b, tx, ty) {
      var dx = tx - b.x, dy = ty - b.y;
      if (!dx && !dy) return { x: b.x, y: b.y };
      var k = Math.min(dx ? b.w / 2 / Math.abs(dx) : 1e9, dy ? b.h / 2 / Math.abs(dy) : 1e9);
      return { x: b.x + dx * k, y: b.y + dy * k };
    }
    function geo(e) {
      var A = box(by[e.a]), B = box(by[e.b]), p0, p1, mid = [], pt = function (v) { return { x: v[0] * VW / 100, y: v[1] * VH / 100 }; };
      if (e.via) {
        mid = e.via.map(pt);
        p0 = clip(A, mid[0].x, mid[0].y);
        p1 = clip(B, mid[mid.length - 1].x, mid[mid.length - 1].y);
      } else if (Math.abs(A.y - B.y) < 2 || Math.abs(A.x - B.x) < 2) {
        p0 = clip(A, B.x, B.y);
        p1 = clip(B, A.x, A.y);
      } else {
        p0 = { x: A.x + (B.x > A.x ? 1 : -1) * A.w / 2, y: A.y };
        p1 = { x: B.x + (B.x > A.x ? -1 : 1) * B.w / 2, y: B.y };
        var mx = (p0.x + p1.x) / 2;
        mid = [{ x: mx, y: A.y }, { x: mx, y: B.y }];
      }
      var poly = [p0].concat(mid, [p1]), f = poly[poly.length - 2], ang = Math.atan2(p1.y - f.y, p1.x - f.x), q = poly[1],
        m = { x: p0.x + (q.x - p0.x) * 0.5, y: p0.y + (q.y - p0.y) * 0.5 }, near = { x: p0.x + (q.x - p0.x) * 0.42, y: p0.y + (q.y - p0.y) * 0.42 };
      return { p0: p0, p1: p1, ang: ang, m: m, near: near, vert: Math.abs(q.x - p0.x) < Math.abs(q.y - p0.y), d: "M" + poly.map(function (c) { return c.x + "," + c.y; }).join("L") };
    }
    /* ---------- trạng thái cổng ---------- */
    var memo;
    function val(id) {
      if (memo[id] !== undefined) return memo[id];
      var n = by[id], r = null, t = n.type;
      if (t === "in") r = !!inp[n.v || n.id];
      else if (n.slot && !placed[id]) r = null;
      else {
        var src = E.filter(function (e) { return e.b === id; }).map(function (e) { return val(e.a); });
        if (!src.length || src.indexOf(null) >= 0) r = null;
        else r = t === "lamp" ? src.some(Boolean) : !!(GATE[n.op || "AND"] || GATE.AND)(src);
      }
      memo[id] = r;
      return r;
    }
    function isOn(n) { return kind === "gates" ? val(n.id) === true : !!lit.n[n.id]; }
    /* ---------- vẽ ---------- */
    function outline(n, b, t, ghost) {
      var hw = b.w / 2, hh = b.h / 2;
      if (t === "start" || t === "end") return S("rect", { x: -hw, y: -hh, width: b.w, height: b.h, rx: hh });
      if (t === "io") return S("polygon", { points: pts([-hw + 8, -hh, hw, -hh, hw - 8, hh, -hw, hh]) });
      if (t === "decide") return S("polygon", { points: pts([-hw, 0, 0, -hh, hw, 0, 0, hh]) });
      if (t === "lamp") return S("circle", { r: hh });
      if (t === "gate") {
        var op = n.op || "AND";
        return S("path", { d: op === "OR" || op === "NOR" ? "M" + -hw + "," + -hh + " Q" + hw * 0.7 + "," + -hh + " " + hw + ",0 Q" + hw * 0.7 + "," + hh + " "
          + -hw + "," + hh + " Q" + -hw * 0.4 + ",0 " + -hw + "," + -hh + "Z"
          : "M" + -hw + "," + -hh + " H0 A" + hw + "," + hh + " 0 0 1 0," + hh + " H" + -hw + "Z" });
      }
      return S("rect", { x: -hw, y: -hh, width: b.w, height: b.h, rx: t === "in" ? 5 : 7 });
    }
    function shape(n, ghost) {
      var b = box(n), t = n.type || "proc", on = !ghost && isOn(n), dim = !ghost && kind !== "gates" && !running && Object.keys(lit.n).length && !on;
      var g = S("g", { class: "fl-n t-" + t + " r-" + ROLE[t] + (on ? " on" : "") + (here === n.id ? " here" : "") + (dim ? " dim" : "") + (ghost ? " ghost" +
        (sel && sel.kind === "part" ? " over" : "") : ""),
        transform: "translate(" + b.x + "," + b.y + ")" });
      g.append(outline(n, b, t));
      g.append(S("text", { class: "fl-t", x: t === "in" ? 5 : 0, y: 0, "text-anchor": "middle", "dominant-baseline": "central", text: t === "lamp" ? "" : ghost ? ph(n) : lbl(n) }));
      if (t === "in") g.append(S("circle", { class: "fl-lg", cx: -b.w / 2 + 9, cy: 0, r: 4 }));
      if (t === "lamp") g.append(S("path", { class: "fl-ray", d: "M-5,4 L-5,0 A7,7 0 1 1 5,0 L5,4 Z M-3,8 H3" }));
      if (on && t === "end" && !running) {
        g.append(S("circle", { class: "fl-ok", cx: b.w / 2 - 3, cy: -b.h / 2 + 1, r: 6.5 }), S("path", { class: "fl-okp", d: "M" + (b.w / 2 - 6) + "," + (-b.h / 2 + 1) + "l2.4,2.6l4.4,-5" }));
      }
      return g;
    }
    function drawMap() {
      svgEl = S("svg", { class: "fl-svg", viewBox: "0 0 " + VW + " " + VH, focusable: "false", role: "img", "aria-label": "Sơ đồ khối: " + nodes.map(lbl).filter(Boolean).join(", ") });
      var pills = [];
      E.forEach(function (e) {
        var g = geo(e), on = kind === "gates" ? val(e.a) === true : !!lit.e[e.i], gg = S("g", { class: "fl-e" + (on ? " lit" : "") });
        gg.append(S("path", { d: g.d, "data-e": e.i }), S("polygon", { class: "fl-ah", points: "0,0 -7,-3.4 -7,3.4",
          transform: "translate(" + g.p1.x + "," + g.p1.y + ") rotate(" + g.ang * 180 / Math.PI + ")" }));
        svgEl.append(gg);
        if (e.lab) pills.push([e, g, on]);
      });
      memo = {};
      nodes.forEach(function (n) { svgEl.append(shape(n, !!(n.slot && !placed[n.id]))); });
      pills.forEach(function (a) {
        var e = a[0], g = a[1], txt = LT(e.lab), w = txt.length * 5.8 + 10, px = g.near.x + (g.vert ? w / 2 + 3 : 0), py = g.near.y + (g.vert ? 0 : -9);
        svgEl.append(S("g", { class: "fl-pill" + (a[2] ? " lit" : "") }, S("rect", { x: px - w / 2, y: py - 6, width: w, height: 12, rx: 6 }), S("text",
          { x: px, y: py, "text-anchor": "middle", "dominant-baseline": "central", text: txt })));
      });
      ballEl = null;
      if (ball) { ballEl = S("circle", { class: "fl-ball", r: 5.5, cx: ball.x, cy: ball.y }); svgEl.append(ballEl); }
      stage.append(svgEl);
      nodes.forEach(function (n) {
        if (!n.slot || placed[n.id]) return;
        var b = box(n), s = h("button", { class: "thw-slot fl-slot", type: "button", "aria-label": ph(n) + ", còn trống", on: { click: function () { tapSlot(n); } },
          style: "left:" + b.x / VW * 100 + "%;top:" + b.y / VH * 100 + "%;width:" + b.w / VW * 100 + "%;height:" + b.h / VH * 100 + "%" });
        s.setAttribute("data-slot", n.id);
        stage.append(s);
      });
    }
    function drawList() {
      var ol = h("ol", { class: "fl-list" });
      memo = {};
      nodes.forEach(function (n, i) {
        var li = h("li", { class: "fl-row t-" + (n.type || "proc") + (isOn(n) ? " on" : "") + (here === n.id ? " here" : "") });
        li.append(h("span", { class: "fl-no", text: i + 1 }));
        var body = h("div", { class: "fl-rb" });
        if (n.slot && !placed[n.id]) body.append(h("button", { class: "thw-slot fl-slot" + (sel && sel.kind === "part" ? " over" : ""), type: "button",
          "data-slot": n.id, on: { click: function () { tapSlot(n); } }, text: ph(n) }));
        else body.append(h("span", { class: "fl-rl", text: lbl(n) || "" }));
        var sub = outs[n.id].map(function (e) { return (e.lab ? LT(e.lab) + " " : "") + "→ " + (nodes.indexOf(by[e.b]) + 1); }).join("; ");
        if (n.type === "in") sub = inp[n.v || n.id] ? "đang bật (1)" : "đang tắt (0)";
        if (n.type === "gate" || n.type === "lamp") sub = (sub ? sub + " · " : "") + (val(n.id) === true ? "ra 1" : val(n.id) === false ? "ra 0" : "chưa lắp");
        if (sub) body.append(h("span", { class: "fl-rs2", text: sub }));
        li.append(body);
        ol.append(li);
      });
      stage.append(ol);
    }
    function drawAll() {
      memo = {};
      stage.textContent = "";
      stage.classList.toggle("fl-listv", view === "list");
      stage.style.aspectRatio = view === "list" ? "" : VW + " / " + VH;
      if (view === "list") { svgEl = null; drawList(); } else drawMap();
      dock.textContent = "";
      tray.forEach(function (pt) {
        if (used[pt.id]) return;
        var b = h("button", { class: "thw-key fl-part", type: "button", role: "checkbox", "aria-checked": sel && sel.kind === "part" && sel.id === pt.id ?
          "true" : "false", "aria-label": plain(pt.label),
          on: { click: function () { tapPart(pt); } } }, pt.icon ? T.icon(pt.icon, 20) : null, h("span", { class: "fl-pl", text: plain(pt.label) }));
        b.setAttribute("data-part", pt.id);
        dock.append(b);
      });
      root.insertBefore(dock, view === "list" ? stage : ctl);
      var n = Object.keys(placed).length, tr = n < total && !!dock.firstChild;
      dock.hidden = !tr;
      ctl.hidden = tr || !inputs.length;
      bReset.hidden = !n && !doneSent;
      inputs.forEach(function (i) {
        var v = ivals[i.id];
        if (i.bool) { v.setAttribute("aria-checked", inp[i.id] ? "true" : "false"); v.setAttribute("aria-label", i.label + (inp[i.id] ? ": " + (i.on || "bật 1") : ": " + (i.off || "tắt 0"))); }
        else v.textContent = inp[i.id] + (i.unit ? " " + i.unit : "");
      });
      bGo.disabled = !!running;
    }
    /* ---------- lắp ---------- */
    function tapPart(pt) {
      if (running) return;
      if (sel && sel.kind === "slot") return place(pt, by[sel.id]);
      sel = sel && sel.kind === "part" && sel.id === pt.id ? null : { kind: "part", id: pt.id };
      setSay(sel ? "Giờ chạm **ô trống** muốn lắp." : "");
      drawAll();
    }
    function tapSlot(n) {
      if (running) return;
      if (sel && sel.kind === "part") return place(part(sel.id), n);
      sel = sel && sel.kind === "slot" && sel.id === n.id ? null : { kind: "slot", id: n.id };
      setSay(sel ? "Giờ chạm **khối** hợp ô này." : "");
      drawAll();
    }
    function flash(sel2) { var el = root.querySelector(sel2); if (!el) return; el.classList.add("bad"); later(function () { el.classList.remove("bad"); }, 600); }
    function place(pt, n) {
      var ok = pt.slot === n.id;
      sel = null;
      emit("place", { node: n.id, part: pt.id, ok: ok });
      if (!ok) {
        mistakes++;
        drawAll();
        flash('[data-slot="' + n.id + '"]');
        flash('[data-part="' + pt.id + '"]');
        setSay(pt.hint || "Khối này chưa hợp ô đó, thử ô khác nhé.", 0);
        if (api.no) api.no();
        return;
      }
      placed[n.id] = pt.id;
      used[pt.id] = true;
      clearTrail();
      var c = Object.keys(placed).length;
      setSay(pt.why || "**" + plain(pt.label) + "** vừa khớp ô.", 0);
      if (api.ok) api.ok();
      drawAll();
      emit("value", { v: c, total: total });
      if (c >= total && !doneSent) { doneSent = true; bReset.hidden = false; later(function () { emit("done", { mistakes: mistakes }); if (api.say) api.say("Em lắp đúng hết sơ đồ rồi!"); }, 300); }
    }
    function setIn(i, v) {
      if (inp[i.id] === v) return;
      inp[i.id] = v;
      stopRun();
      clearTrail();
      emit("input", { id: i.id, v: v });
      drawAll();
      if (kind === "gates") { memo = {}; var l = nodes.filter(function (n) { return n.type === "lamp"; })[0]; if (l && val(l.id) !== null) setSay(val(l.id) ? "Đèn **sáng**." : "Đèn **tắt**.", 0); }
    }
    function clearTrail() { lit = { n: {}, e: {} }; here = null; ball = null; }
    function stopRun() { running = null; cancelAnimationFrame(raf); bStep.hidden = true; }
    function reset() {
      stopRun();
      placed = {}; used = {}; sel = null; mistakes = 0; doneSent = false; resets++;
      resetInputs();
      clearTrail();
      setSay("", 1);
      emit("reset", { n: resets });
      drawAll();
    }
    /* ---------- chạy ---------- */
    function nv(x, vars) { return typeof x === "number" ? x : vars[x]; }
    function fmtVars(vars) { var k = Object.keys(vars); return k.length ? k.map(function (x) { return x + " = " + vars[x]; }).join(", ") : ""; }
    function planPath() {
      var vars = {}, steps = [], outp = [], cur = (nodes.filter(function (n) { return n.type === "start"; })[0] || nodes[0] || {}).id, prev = null, g = 0, blocked = null, ok = false, k;
      inputs.forEach(function (i) { vars[i.id] = inp[i.id]; });
      for (k in (p.init || {})) vars[k] = p.init[k];
      while (cur && g++ < 90) {
        var n = by[cur], st = { node: cur, edge: prev, say: "" };
        if (n.slot && !placed[cur]) { blocked = cur; break; }
        if (n.act) vars[n.act[0]] = ACT[n.act[1]](vars[n.act[0]] || 0, nv(n.act[2], vars));
        if (n.out != null) outp.push(String(vars[n.out]));
        st.vars = fmtVars(vars);
        st.say = (n.note || "**" + lbl(n) + "**") + (st.vars && kind === "loop" ? "   (" + st.vars + ")" : "");
        steps.push(st);
        if (n.type === "end") { ok = true; break; }
        var nx = outs[cur][0];
        if (n.test) {
          var r = CMP[n.test[1]](nv(n.test[0], vars), nv(n.test[2], vars));
          st.say = "**" + n.test.join(" ") + "** là " + (r ? "Đúng" : "Sai") + (st.vars ? "   (" + st.vars + ")" : "");
          nx = outs[cur].filter(function (e) { return e.lab === (r ? "yes" : "no"); })[0];
        }
        if (!nx) break;
        prev = nx;
        cur = nx.b;
      }
      return { steps: steps, blocked: blocked, ok: ok, out: outp.join(" "), vars: vars, long: g >= 90 };
    }
    function planGates() {
      memo = {};
      var steps = [], org = nodes.filter(function (n) {
        return val(n.id) === true && !E.some(function (e) { return e.b === n.id && val(e.a) === true; });
      }).sort(function (a, b) { return a.x - b.x; }), lamp = nodes.filter(function (n) { return n.type === "lamp"; })[0], miss = nodes.filter(function (n) { return n.slot && !placed[n.id]; })[0];
      org.forEach(function (o) {
        var cur = o.id, prev = null, g = 0;
        while (cur && g++ < 20) {
          steps.push({ node: cur, edge: prev, say: "**" + lbl(by[cur]) + "** ra " + (val(cur) ? "1" : "0") });
          var nx = outs[cur].filter(function (e) { return val(e.a) === true; })[0];
          if (!nx) break;
          prev = nx; cur = nx.b;
        }
      });
      return { steps: steps, blocked: miss ? miss.id : null, ok: !miss && !!lamp && val(lamp.id) === true, out: lamp ? (val(lamp.id) ? "1" : "0") : "",
        vars: {}, lamp: lamp ? (val(lamp.id) ? 1 : 0) : 0 };
    }
    function go() {
      if (running) return;
      clearTrail();
      var pl = kind === "gates" ? planGates() : planPath();
      running = { pl: pl, i: 0, manual: reduced() };
      bStep.hidden = !running.manual;
      bGo.hidden = running.manual;
      drawAll();
      setSay("Bắt đầu chạy…", 0);
      if (!pl.steps.length) return finishRun();
      if (!running.manual) later(advance, 200);
    }
    function advance() {
      var r = running;
      if (!r || gone) return;
      if (r.i >= r.pl.steps.length) return finishRun();
      var st = r.pl.steps[r.i++];
      var arrive = function () {
        if (!running) return;
        here = st.node;
        lit.n[st.node] = 1;
        if (st.edge) lit.e[st.edge.i] = 1;
        var b = box(by[st.node]);
        ball = { x: b.x, y: b.y };
        drawAll();
        setSay(st.say, 0);
        if (!r.manual) later(advance, r.i > 7 ? 140 : 260);
      };
      if (st.edge && !r.manual && view === "map" && svgEl) fly(st.edge, arrive, r.i > 7 ? 300 : 520); else arrive();
    }
    function fly(e, done, ms) {
      var pe = svgEl.querySelector('[data-e="' + e.i + '"]'), len = pe.getTotalLength(), t0 = 0;
      ballEl = S("circle", { class: "fl-ball", r: 5.5 });
      svgEl.append(ballEl);
      raf = requestAnimationFrame(function f(now) {
        if (gone || !running) return;
        if (!t0) t0 = now;
        var k = Math.min(1, (now - t0) / ms), pt = pe.getPointAtLength(len * k);
        ballEl.setAttribute("cx", pt.x);
        ballEl.setAttribute("cy", pt.y);
        if (k < 1) raf = requestAnimationFrame(f); else done();
      });
    }
    function finishRun() {
      var pl = running.pl;
      stopRun();
      bGo.hidden = false;
      here = null;
      ball = null;
      drawAll();
      emit("run", { input: JSON.parse(JSON.stringify(inp)), path: pl.steps.map(function (s) { return s.node; }), out: pl.out, ok: pl.ok, lamp: pl.lamp, blocked: pl.blocked || "", vars: pl.vars });
      if (pl.blocked) { setSay("Bi dừng ở **ô trống**. Lắp khối còn thiếu rồi chạy lại.", 0); if (api.no) api.no(); return; }
      if (kind === "gates") setSay(pl.lamp ? "Có dòng điện tới đèn: đèn **sáng**." : "Dòng điện bị chặn: đèn **tắt**.", 0);
      else if (pl.ok) setSay("Chạy xong." + (pl.out ? " Kết quả: **" + pl.out + "**." : ""), 0);
      else setSay(pl.long ? "Chạy quá lâu, em dừng giúp. Kiểm tra **điều kiện** vòng." : "Bi chưa tới khối **kết thúc**.", 0);
      if (api.ok && pl.ok) api.ok();
      if (!total && pl.ok && !doneSent) { doneSent = true; emit("done", { mistakes: 0 }); }
    }
    return {
      destroy: function () {
        gone = true;
        cancelAnimationFrame(raf);
        timers.forEach(clearTimeout);
        if (ro) ro.disconnect(); else window.removeEventListener("resize", layout);
        if (root.parentNode) root.parentNode.removeChild(root);
      },
    };
  });
})();
