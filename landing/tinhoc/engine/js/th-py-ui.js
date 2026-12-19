/* Phần giao diện dùng chung cho widget pyrun và trace: ô soạn mã có cột số dòng, khối báo lỗi tiếng Việt. TH.py.ui = { editor, errorBox, kindName }. */
(function () {
  var T = window.TH,
    h = T.h,
    P = T.py;
  var KIND = {
    SyntaxError: "Lỗi cú pháp (viết sai quy tắc)",
    IndentationError: "Lỗi thụt lề",
    NameError: "Lỗi tên biến",
    TypeError: "Lỗi kiểu dữ liệu",
    ValueError: "Lỗi giá trị",
    ZeroDivisionError: "Lỗi chia cho 0",
    IndexError: "Lỗi chỉ số",
    EOFError: "Thiếu dữ liệu nhập",
    StepLimit: "Chạy quá lâu",
    RecursionError: "Gọi hàm quá sâu",
    ImportError: "Lỗi thư viện",
    AttributeError: "Lỗi phương thức",
    TraceLimit: "Quá nhiều bước",
  };
  var ui = (P.ui = {});
  ui.kindName = function (k) {
    return KIND[k] || "Lỗi (" + k + ")";
  };
  /* ô soạn mã: textarea không tự sửa chữ (autocapitalize/autocorrect tắt), cột số dòng đồng bộ cuộn */
  ui.editor = function (o) {
    var ta = h("textarea", {
        class: "pr-ta",
        rows: o.rows || 4,
        wrap: "off",
        spellcheck: "false",
        autocapitalize: "off",
        autocomplete: "off",
        autocorrect: "off",
        "aria-label": o.label || "Mã Python",
      }),
      gut = h("div", { class: "pr-gut", "aria-hidden": "true" }),
      hlIn = h("div"),
      hl = h("pre", { class: "pr-hl", "aria-hidden": "true" }, hlIn),
      el = h("div", { class: "pr-ed" }, gut, h("div", { class: "pr-wrap" }, hl, ta)),
      badLine = 0;
    ta.value = o.value || "";
    function count() {
      return Math.max(o.rows || 4, ta.value.split("\n").length);
    }
    function paint() {
      var n = count();
      while (gut.children.length < n) gut.append(h("span", { text: String(gut.children.length + 1) }));
      while (gut.children.length > n) gut.lastChild.remove();
      for (var i = 0; i < gut.children.length; i++) gut.children[i].className = i + 1 === badLine ? "bad" : "";
      gut.scrollTop = ta.scrollTop;
      if (P.hl) {
        hlIn.textContent = "";
        ta.value.split("\n").forEach(function (l, i) { hlIn.append(P.hl(l)); hlIn.append(document.createTextNode("\n")); });
        scrollSync();
      }
    }
    function scrollSync() { hlIn.style.transform = "translate(" + -ta.scrollLeft + "px," + -ta.scrollTop + "px)"; }
    ta.addEventListener("input", function () {
      badLine = 0;
      paint();
      if (o.onChange) o.onChange();
    });
    ta.addEventListener("scroll", function () {
      gut.scrollTop = ta.scrollTop;
      scrollSync();
    });
    ta.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (o.onRun) o.onRun();
      }
    });
    paint();
    return {
      el: el,
      ta: ta,
      get: function () {
        return ta.value;
      },
      set: function (v) {
        ta.value = v;
        badLine = 0;
        paint();
      },
      mark: function (n) {
        badLine = n || 0;
        paint();
      },
      insert: function (t, back) {
        var s = ta.selectionStart,
          e = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + t + ta.value.slice(e);
        ta.selectionStart = ta.selectionEnd = s + t.length - (back || 0);
        ta.focus();
        paint();
        if (o.onChange) o.onChange();
      },
    };
  };
  /* thanh nút chèn nhanh cho điện thoại: thụt lề, ngoặc, nháy, dấu hai chấm... (chạm, không cần phím rời) */
  var KEYS = [["⇥", "    ", 0, "Thụt lề 4 dấu cách"], ["( )", "()", 1, "Chèn cặp ngoặc tròn"], ["[ ]", "[]", 1, "Chèn cặp ngoặc vuông"], ['" "', '""', 1, "Chèn cặp dấu nháy kép"], [":", ":", 0, "Chèn dấu hai chấm"], ["=", " = ", 0, "Chèn dấu bằng"]];
  ui.keys = function (ed) {
    return h(
      "div",
      { class: "thw-row pr-keys", role: "group", "aria-label": "Chèn nhanh kí hiệu" },
      KEYS.map(function (k) {
        return h("button", { class: "thw-tab pr-key", type: "button", "aria-label": k[3], text: k[0], on: { click: function () { ed.insert(k[1], k[2]); } } });
      }),
    );
  };
  /* khối lỗi: tên lỗi + dòng + câu giải thích + trích dòng mã */
  ui.errorBox = function (err, src) {
    var line = (src.split("\n")[err.line - 1] || "").trim();
    return h(
      "div",
      { class: "pr-err", role: "alert" },
      h("b", { class: "pr-err-t", text: "Lỗi" + (err.line ? " ở dòng " + err.line : "") + ": " + ui.kindName(err.kind) }),
      h("div", { class: "pr-err-m", text: err.msg }),
      line ? h("code", { class: "pr-err-c", text: err.line + " | " + line }) : null,
    );
  };
})();
