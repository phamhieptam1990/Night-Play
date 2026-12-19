/* Widget "netsim" (mô phỏng mạng): sơ đồ thiết bị nối dây. Chạm thiết bị nguồn rồi đích để gửi gói tin (chấm sáng chạy từng chặng);
   chuyển sang "Tắt/bật" rồi chạm thiết bị để cắt kết nối, gửi lại xem gói đi vòng hoặc dừng. Mode "url": mỗi tasks[] là một chặng, nút "Chặng tiếp".
   Hẹp (<300px) / cỡ chữ lớn: dạng danh sách thiết bị (không vẽ dây); giảm chuyển động: nút Bước đi từng chặng.
   params: { prompt?, finish?, mode:"lan|wan|url", nodes:[{id,type,label,x,y}] (x,y 0-100; type pc|switch|router|cloud|server|iot|dns|page|phone),
     links:[[a,b]], tasks:[{from,to,via?,t,x?}] }
   Sự kiện: send {from,to,hops,ok,detour,path}, toggle {node,on}, value {v,total}, done {sent}. Hình: engine/img/scene/net/ (gen-tinhoc-net-img.js). CSS: th-w-net.css */
(function () {
  var T = window.TH,
    h = T.h,
    NS = "http://www.w3.org/2000/svg",
    IMG = "/tinhoc/engine/img/scene/net/",
    TYPES = { pc: 1, switch: 1, router: 1, cloud: 1, server: 1, iot: 1, dns: 1, page: 1, phone: 1 };
  T.widget("netsim", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      nodes = p.nodes || [],
      links = p.links || [],
      tasks = p.tasks || [],
      isUrl = p.mode === "url",
      by = {},
      adj = {},
      off = {},
      src = null,
      tool = "send",
      ti = 0,
      sent = 0,
      view = "",
      fl = null,
      raf = 0,
      timers = [],
      alive = true,
      ro = null,
      els = {};
    nodes.forEach(function (n) { by[n.id] = n; adj[n.id] = []; });
    links.forEach(function (l) { if (by[l[0]] && by[l[1]]) { adj[l[0]].push(l[1]); adj[l[1]].push(l[0]); } });
    var root = h("div", { class: "thw ns" });
    var q = h("div", { class: "ns-q" }),
      leds = h("span", { class: "ns-leds", "aria-hidden": "true" }),
      stage = h("div", { class: "ns-stage" }),
      stat = h("div", { class: "ns-stat", role: "status", "aria-live": "polite" });
    tasks.forEach(function () { leds.append(h("i", { class: "ns-led" })); });
    var seg = h("div", { class: "thw-seg ns-seg", role: "radiogroup", "aria-label": "Chạm thiết bị để" }),
      kS = key("send", "play", "Gửi gói", "Chạm để gửi gói tin: chọn máy nguồn rồi máy đích"),
      kP = key("power", "plug", "Tắt/bật", "Chạm để tắt hoặc bật thiết bị");
    seg.append(kS, kP);
    var bStep = btn("ns-step", "step", "Bước", "Cho gói tin đi một chặng", step),
      bGo = btn("ns-go th-btn pri", "play", "Chặng tiếp", "Gửi chặng tiếp theo", go);
    bStep.hidden = true;
    root.append(h("div", { class: "ns-top" }, q, leds), stage, h("div", { class: "ns-foot" }, seg, stat, bStep, bGo));
    host.append(root);
    layout();
    refresh();
    say(isUrl ? "Bấm nút phát để gói tin đi **chặng đầu**." : "Chạm thiết bị nguồn, rồi chạm thiết bị đích.");
    if (window.ResizeObserver) { ro = new ResizeObserver(layout); ro.observe(root); }
    else window.addEventListener("resize", layout);

    function key(id, ic, lbl, tip) {
      return h("button", { class: "thw-key ns-tool", type: "button", role: "radio", "aria-checked": id === tool ? "true" : "false", "aria-label": tip, title: tip,
        on: { click: function () { setTool(id); } } }, T.icon(ic, 20), h("span", { class: "th-lbl", text: lbl }));
    }
    function btn(cls, ic, lbl, tip, fn) {
      return h("button", { class: "thw-key ns-b " + cls, type: "button", "aria-label": tip, title: tip, on: { click: fn } }, T.icon(ic, 20), h("span", { class: "th-lbl", text: lbl }));
    }
    function setLbl(b, ic, lbl, tip) {
      b.textContent = "";
      b.append(T.icon(ic, 20), h("span", { class: "th-lbl", text: lbl }));
      b.setAttribute("aria-label", tip);
      b.title = tip;
    }
    function lab(id) { return by[id] ? by[id].label : id; }
    function later(fn, ms) {
      var id = setTimeout(function () { timers = timers.filter(function (t) { return t !== id; }); if (alive) fn(); }, ms);
      timers.push(id);
    }
    function reduced() { return !!(T.fx && T.fx.reduced && T.fx.reduced()); }
    function say(t) { stat.textContent = ""; stat.append.apply(stat, [].concat(T.kw(t))); }
    function cur() { return tasks[ti]; }
    function setTool(t) {
      tool = t;
      [kS, kP].forEach(function (k, i) { k.setAttribute("aria-checked", (i ? "power" : "send") === t ? "true" : "false"); });
      setSrc(null);
      say(t === "power" ? "Chạm một thiết bị để **tắt** hoặc bật lại." : "Chạm thiết bị nguồn, rồi chạm thiết bị đích.");
    }
    function layout() {
      var w = root.clientWidth,
        v = fs() >= 1.3 || (w > 0 && w < 300) ? "list" : "map";
      root.classList.toggle("ns-wide", w >= 480 && fs() < 1.3);
      root.setAttribute("data-view", v);
      if (v !== view) { view = v; if (!fl || v === "list") dot(null); render(); }
    }
    /* ---- dựng ---- */
    function nodeBtn(n) {
      var ty = TYPES[n.type] ? n.type : "pc",
        b = h("button", { class: "thw-key ns-n", type: "button", "data-id": n.id, on: { click: function () { tap(n.id); } } },
          h("img", { class: "ns-img", src: IMG + ty + ".svg", alt: "", width: 34, height: 34, draggable: "false" }),
          h("span", { class: "ns-lb", text: n.label }));
      if (view === "list") b.append(h("span", { class: "ns-sub", text: "nối: " + adj[n.id].map(lab).join(", ") }));
      else { b.style.left = n.x + "%"; b.style.top = n.y + "%"; }
      els[n.id] = b;
      return b;
    }
    function render() {
      stage.textContent = "";
      els = {};
      stage.setAttribute("role", "group");
      stage.setAttribute("aria-label", "Sơ đồ mạng");
      if (view === "map") {
        var svg = T.svg("svg", { class: "ns-svg", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false" });
        links.forEach(function (l) {
          var a = by[l[0]], b = by[l[1]];
          if (!a || !b) return;
          var ln = document.createElementNS(NS, "line");
          ln.setAttribute("class", "ns-lk");
          ln.setAttribute("data-k", l[0] + "|" + l[1]);
          ln.setAttribute("x1", a.x); ln.setAttribute("y1", a.y); ln.setAttribute("x2", b.x); ln.setAttribute("y2", b.y);
          svg.append(ln);
        });
        stage.append(svg);
      }
      nodes.forEach(function (n) { stage.append(nodeBtn(n)); });
      if (view === "map") stage.append(h("i", { class: "ns-pkt", "aria-hidden": "true", hidden: true }));
      refresh();
    }
    function refresh() {
      var t = cur();
      q.textContent = "";
      if (t) q.append.apply(q, [].concat(T.kw(t.t || p.prompt || ""), t.x ? [h("span", { class: "ns-x", text: t.x })] : []));
      else q.append.apply(q, [].concat(T.kw(tasks.length ? p.finish || "Xong! **Gói tin** đã đi hết các chặng." : p.prompt || "Gửi **gói tin** giữa các thiết bị.")));
      [].forEach.call(leds.children, function (e, i) { e.classList.toggle("on", i < ti); });
      nodes.forEach(function (n) {
        var b = els[n.id];
        if (!b) return;
        var o = !!off[n.id];
        b.setAttribute("aria-label", n.label + (o ? ", đã tắt" : "") + (src === n.id ? ", đang chọn làm nguồn" : ""));
        if (o) b.setAttribute("data-off", "true"); else b.removeAttribute("data-off");
        if (src === n.id) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
        b.removeAttribute("data-goal");
        if (t && !isUrl && !fl) { if (t.from === n.id) b.setAttribute("data-goal", "from"); else if (t.to === n.id) b.setAttribute("data-goal", "to"); }
        if (t && isUrl && t.from === n.id) b.setAttribute("data-goal", "from");
        if (t && isUrl && t.to === n.id) b.setAttribute("data-goal", "to");
      });
      [].forEach.call(stage.querySelectorAll(".ns-lk"), function (ln) {
        var k = ln.getAttribute("data-k").split("|");
        ln.classList.toggle("dead", !!(off[k[0]] || off[k[1]]));
      });
      var fin = tasks.length && ti >= tasks.length;
      if (isUrl) {
        bGo.hidden = !!fl;
        setLbl(bGo, fin ? "reset" : "play", fin ? "Làm lại" : "Chặng tiếp", fin ? "Làm lại từ đầu" : "Gửi chặng tiếp theo");
      } else {
        bGo.hidden = !fin;
        setLbl(bGo, "reset", "Làm lại", "Làm lại từ đầu");
      }
    }
    function setSrc(id) { src = id; refresh(); }
    /* ---- chạm ---- */
    function tap(id) {
      if (fl) return;
      if (tool === "power") {
        off[id] = !off[id];
        if (!off[id]) delete off[id];
        setSrc(null);
        emit("toggle", { node: id, on: !off[id] });
        say(off[id] ? "**" + lab(id) + "** đã tắt, mất kết nối. Thử gửi gói tin qua đó." : "**" + lab(id) + "** bật lại, kết nối trở lại.");
        return;
      }
      if (off[id] && !src) { say("**" + lab(id) + "** đang tắt. Bật lại ở chế độ Tắt/bật, hoặc chọn máy khác."); return; }
      if (!src) { setSrc(id); say("Nguồn là **" + lab(id) + "**. Giờ chạm thiết bị đích."); return; }
      if (src === id) { setSrc(null); say("Chạm thiết bị nguồn, rồi chạm thiết bị đích."); return; }
      var a = src;
      setSrc(null);
      launch(a, id);
    }
    function go() {
      if (fl) return;
      if (tasks.length && ti >= tasks.length) { reset(); return; }
      var t = cur();
      if (t) launch(t.from, t.to);
    }
    function reset() {
      off = {}; src = null; ti = 0; sent = 0; tool = "send";
      kS.setAttribute("aria-checked", "true"); kP.setAttribute("aria-checked", "false");
      say("Chạm thiết bị nguồn, rồi chạm thiết bị đích.");
      refresh();
    }
    /* ---- tìm đường ---- */
    function route(a, b, useOff) {
      if (!by[a] || !by[b] || (!useOff && (off[a] || off[b]))) return null;
      var prev = {}, seen = {}, qu = [a];
      seen[a] = true;
      while (qu.length) {
        var u = qu.shift();
        if (u === b) { var r = [u]; while (prev[r[0]] !== undefined) r.unshift(prev[r[0]]); return r; }
        adj[u].forEach(function (v) { if (!seen[v] && (useOff || !off[v])) { seen[v] = true; prev[v] = u; qu.push(v); } });
      }
      return null;
    }
    function launch(a, b) {
      var path = route(a, b, false), ideal = path || route(a, b, true), walk = path, blocked = null;
      if (!path) {
        walk = [];
        if (ideal) for (var i = 0; i < ideal.length; i++) { if (off[ideal[i]]) { blocked = ideal[i]; break; } walk.push(ideal[i]); }
        if (!walk.length) walk = [a];
      }
      var detour = !!path && route(a, b, true).length < path.length;
      fl = { path: walk, i: 0, ok: !!path, from: a, to: b, blocked: blocked, detour: detour, manual: reduced() };
      here(walk[0]);
      dot(by[walk[0]]);
      refresh();
      say("Gói tin xuất phát từ **" + lab(a) + "**" + (walk.length > 1 ? "." : "."));
      if (walk.length < 2) { later(finish, 300); return; }
      if (fl.manual) { bStep.hidden = false; bGo.hidden = true; say("Gói ở **" + lab(a) + "**. Bấm Bước để đi tiếp."); return; }
      later(next, 250);
    }
    function step() { if (fl && fl.manual) next(); }
    function next() {
      if (!fl) return;
      var a = by[fl.path[fl.i]], b = by[fl.path[fl.i + 1]];
      if (!b) { finish(); return; }
      live(a.id, b.id);
      var arrive = function () {
        fl.i++;
        here(b.id);
        if (fl.i >= fl.path.length - 1) { say("Tới **" + lab(b.id) + "**."); later(finish, fl.manual ? 0 : 350); return; }
        say("Gói đang ở **" + lab(b.id) + "** (chặng " + fl.i + "/" + (fl.path.length - 1) + ").");
        if (!fl.manual) next();
      };
      if (fl.manual) { dot(b); arrive(); return; }
      if (view === "map") fly(a, b, arrive); else later(arrive, 650);
    }
    function fly(a, b, done) {
      var t0 = 0;
      raf = requestAnimationFrame(function f(now) {
        if (!alive) return;
        if (!t0) t0 = now;
        var k = Math.min(1, (now - t0) / 620);
        dot({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
        if (k < 1) raf = requestAnimationFrame(f); else done();
      });
    }
    function dot(pt) {
      var d = stage.querySelector(".ns-pkt");
      if (!d) return;
      d.hidden = !pt;
      if (pt) { d.style.left = pt.x + "%"; d.style.top = pt.y + "%"; }
    }
    function here(id) {
      nodes.forEach(function (n) { if (els[n.id]) els[n.id].classList.toggle("here", n.id === id); });
    }
    function live(a, b) {
      [].forEach.call(stage.querySelectorAll(".ns-lk"), function (ln) {
        var k = ln.getAttribute("data-k");
        if (k === a + "|" + b || k === b + "|" + a) ln.classList.add("live");
      });
    }
    function finish() {
      if (!fl) return;
      var f = fl, hops = f.ok ? f.path.length - 1 : 0;
      fl = null;
      bStep.hidden = true;
      [].forEach.call(stage.querySelectorAll(".live"), function (e) { e.classList.remove("live"); });
      here(null);
      dot(null);
      emit("send", { from: f.from, to: f.to, hops: hops, ok: f.ok, detour: f.detour, path: f.ok ? f.path : [] });
      if (!f.ok) {
        if (api.no) api.no();
        if (f.blocked && els[f.blocked]) {
          els[f.blocked].classList.add("bad");
          later(function () { if (els[f.blocked]) els[f.blocked].classList.remove("bad"); }, 700);
        }
        say(f.blocked ? "Gói dừng lại: **" + lab(f.blocked) + "** đã tắt nên không tới được **" + lab(f.to) + "**." : "Không có đường nối từ **" + lab(f.from) + "** tới **" + lab(f.to) + "**.");
        refresh();
        return;
      }
      sent++;
      if (api.ok) api.ok();
      var t = cur(), good = t && t.from === f.from && t.to === f.to && (!t.via || f.path.indexOf(t.via) >= 0);
      var mid = f.path.slice(1, -1).map(lab).join(", "),
        msg = (f.detour ? "**Đi vòng** qua " : "Đi qua ") + mid + " tới **" + lab(f.to) + "**.";
      if (!mid) msg = "Tới **" + lab(f.to) + "** trực tiếp.";
      if (good) {
        ti++;
        emit("value", { v: ti, total: tasks.length });
        if (ti >= tasks.length) { emit("done", { sent: sent }); if (api.say) api.say("Em gửi gói tin thành công rồi!"); }
      } else if (t && !isUrl) msg += " Chưa phải cặp của nhiệm vụ.";
      say(msg);
      refresh();
    }
    return {
      destroy: function () {
        alive = false;
        cancelAnimationFrame(raf);
        timers.forEach(clearTimeout);
        if (ro) ro.disconnect(); else window.removeEventListener("resize", layout);
        if (root.parentNode) root.parentNode.removeChild(root);
      },
    };
  });
})();
