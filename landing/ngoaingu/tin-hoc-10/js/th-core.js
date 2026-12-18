/* Tin học 10 tương tác: lõi dùng chung. window.TH10 = { h, svg, icon, widget, defineLesson, loadLesson, fmt, widgets, lessons }.
   h("div", {class:"x", "aria-label":"…", on:{click:fn}}, "chữ", [con…]) dựng DOM (không innerHTML). Tài liệu: docs/TINHOC10-FORMAT.md */
(function () {
  var TH = (window.TH10 = { widgets: {}, lessons: {}, _wait: {} });
  var NS = "http://www.w3.org/2000/svg";
  function kids(el, list) {
    list.forEach(function (k) {
      if (k == null || k === false) return;
      if (Array.isArray(k)) return kids(el, k);
      el.appendChild(k.nodeType ? k : document.createTextNode(String(k)));
    });
  }
  function make(el, p, list) {
    for (var k in p || {}) {
      var v = p[k];
      if (v == null || v === false) continue;
      if (k === "on") for (var e in v) el.addEventListener(e, v[e]);
      else if (k === "class") el.setAttribute("class", v);
      else if (k === "text") el.textContent = v;
      else if (k === "style" && typeof v === "object") for (var s in v) el.style.setProperty(s, v[s]);
      else el.setAttribute(k, v === true ? "" : v);
    }
    kids(el, list);
    return el;
  }
  TH.h = function (tag, p) {
    return make(document.createElement(tag), p, [].slice.call(arguments, 2));
  };
  TH.svg = function (tag, p) {
    return make(document.createElementNS(NS, tag), p, [].slice.call(arguments, 2));
  };
  /* icon UI: Tabler Icons outline (MIT), sinh sẵn trong th-icons.js (scripts/ngoaingu/gen-tinhoc10-icons.js); nét currentColor nên ăn theme */
  TH.icon = function (n, size) {
    var s = size || 22,
      el = TH.svg("svg", {
        viewBox: "0 0 24 24",
        width: s,
        height: s,
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 2.2,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true",
        focusable: "false",
      });
    el.innerHTML = (window.TH10_ICONS || {})[n] || "";
    return el;
  };
  /* đăng ký widget: TH10.widget("tên", function (host, params, ctx) { …; return { destroy: fn }; }) */
  TH.widget = function (name, fn) {
    TH.widgets[name] = fn;
  };
  /* tệp bài lessons/bNN.js gọi TH10.defineLesson("bNN", {…}) */
  TH.defineLesson = function (id, def) {
    TH.lessons[id] = def;
    (TH._wait[id] || []).forEach(function (f) {
      f(def);
    });
    delete TH._wait[id];
  };
  TH.loadLesson = function (id) {
    return new Promise(function (ok, bad) {
      if (TH.lessons[id]) return ok(TH.lessons[id]);
      (TH._wait[id] = TH._wait[id] || []).push(ok);
      var s = document.createElement("script");
      s.src = "/ngoaingu/tin-hoc-10/lessons/" + id + ".js";
      s.onerror = function () {
        bad(new Error("no lesson " + id));
      };
      document.head.appendChild(s);
    });
  };
  /* số kiểu Việt, tối đa 6 chữ số có nghĩa */
  TH.fmt = function (n) {
    if (!isFinite(n)) return "–";
    var a = Math.abs(n),
      d = a >= 1000 ? 0 : a >= 1 ? 3 : 6;
    return Number(n.toFixed(d)).toLocaleString("vi-VN", { maximumFractionDigits: d });
  };
  TH.uid = (function () {
    var i = 0;
    return function (p) {
      return (p || "th") + ++i;
    };
  })();
})();
