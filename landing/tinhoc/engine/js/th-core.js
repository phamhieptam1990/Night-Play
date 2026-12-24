/* Tin học tương tác (mọi lớp): lõi dùng chung. window.TH = { h, svg, icon, widget, defineLesson, loadLesson, fmt, store, registerClass, classes, cls, widgets, lessons }.
   h("div", {class:"x", "aria-label":"…", on:{click:fn}}, "chữ", [con…]) dựng DOM (không innerHTML). Tài liệu: docs/TINHOC-FORMAT.md */
(function () {
  var TH = (window.TH = { widgets: {}, lessons: {}, _wait: {}, classes: {}, cls: null });
  /* localStorage có try/catch; get(key, legacy): thiếu khóa mới thì đọc khóa cũ (th10-*) và chép sang khóa mới (migration một lần, không xóa khóa cũ). */
  TH.store = {
    get: function (key, legacy) {
      try {
        var v = localStorage.getItem(key);
        if (v == null && legacy) {
          v = localStorage.getItem(legacy);
          if (v != null) localStorage.setItem(key, v);
        }
        return v;
      } catch (e) {
        return null;
      }
    },
    set: function (key, val) {
      try {
        localStorage.setItem(key, val);
      } catch (e) {}
    },
    del: function (key) {
      try {
        localStorage.removeItem(key);
      } catch (e) {}
    },
  };
  /* mỗi lớp: lop-N/config.js gọi TH.registerClass({...}) (schema: docs/PLAN-TINHOC-MOI-LOP.md mục 6) */
  TH.registerClass = function (c) {
    TH.classes[c.id] = c;
    return c;
  };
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
  /* icon UI: Tabler Icons outline (MIT), sinh sẵn trong th-icons.js (scripts/ngoaingu/gen-tinhoc-icons.js); nét currentColor nên ăn theme */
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
    el.innerHTML = (window.TH_ICONS || {})[n] || "";
    return el;
  };
  /* **từ khoá** → <strong class="th-kw"> (mỗi thẻ nên nhấn 1–2 từ); trả mảng nút con, dùng chung mọi nơi */
  TH.kw = function (text) {
    return String(text)
      .split(/\*\*(.+?)\*\*/)
      .map(function (p, i) {
        return i % 2 ? TH.h("strong", { class: "th-kw", text: p }) : p;
      });
  };
  /* Hợp đồng widget (docs/TINHOC-WIDGETS.md): TH.widget("tên", mount) với mount(el, params, api) → { destroy, check?, hint? }.
     api = { emit(type, data), fx, ok(), no(), say(text), sfx(kind), profile, fs() }. Nhận cả { mount: fn } thay cho hàm. */
  TH.widget = function (name, mount) {
    TH.widgets[name] = typeof mount === "function" ? mount : mount.mount;
  };
  /* gắn widget vào el; bài/lớp nào cũng gọi qua đây, luôn trả về { destroy } (kể cả khi widget quên trả) */
  TH.mountWidget = function (name, el, params, api) {
    var f = TH.widgets[name],
      r = f ? f(el, params || {}, api) : null;
    r = r || {};
    if (!r.destroy) r.destroy = function () {};
    return r;
  };
  /* tệp bài lessons/bNN.js gọi TH.defineLesson("bNN", {…}) */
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
      s.src = "/tinhoc/" + TH.cls.id + "/lessons/" + id + ".js";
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
  /* nút "Làm lại" dùng chung cho widget (cùng kiểu .th-ib với nút "Nối lại" của wire) */
  TH.redoBtn = function (onClick) {
    return TH.h("button", { class: "th-btn sec th-ib th-redo", type: "button", "aria-label": "Làm lại", title: "Làm lại", on: { click: onClick } }, TH.icon("reset", 18), TH.h("span", { class: "th-lbl", text: "Làm lại" }));
  };
})();
