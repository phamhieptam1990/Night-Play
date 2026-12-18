/* Widget "pyrun": chạy Python mô phỏng ngay trong trình duyệt (bộ thông dịch tối giản tự viết, không eval, không mạng). Soạn mã, nhập dữ liệu giả, bấm Chạy.
   params: { code, input?: "dòng1\ndòng2", rows?: 7, examples?: [{label, code, input?}], readonly?: false, title? }
   Sự kiện: run { ok, out, error (loại lỗi|null), line, steps }, edit { code }, value { v: out }. */
(function () {
  var T = window.TH,
    h = T.h,
    P = T.py;
  T.widget("pyrun", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      code0 = p.code || 'print("Xin chào!")',
      ex = p.examples || [],
      cur = 0;
    var ed = P.ui.editor({ rows: p.rows || 4, value: code0, onChange: onEdit, onRun: run, label: "Mã Python, bấm Ctrl+Enter để chạy" }),
      inp = h("textarea", { class: "pr-ta pr-in-ta", rows: 1, wrap: "off", spellcheck: "false", autocapitalize: "off", autocorrect: "off", "aria-label": "Dữ liệu nhập, mỗi dòng cho một lần gọi input" }),
      inBox = h("label", { class: "thw-field pr-in" }, h("span", { text: "Dữ liệu nhập:" }), inp),
      out = h("pre", { class: "pr-out", role: "log", "aria-live": "polite", "aria-label": "Kết quả chạy" }),
      errHost = h("div", { class: "pr-errhost" }),
      stat = h("div", { class: "thw-lab pr-stat", role: "status", "aria-live": "polite" }),
      runB = h("button", { class: "th-btn pri pr-run", type: "button", on: { click: run } }, T.icon("play", 18), "Chạy"),
      rstB = h("button", { class: "th-btn sec pr-rst", type: "button", on: { click: reset } }, T.icon("reset", 18), h("span", { class: "pr-lbl", text: "Đặt lại" })),
      editB = h("button", { class: "th-btn sec pr-back", type: "button", on: { click: function () { view("edit"); ed.ta.focus(); } } }, T.icon("back", 18), "Sửa mã"),
      root = h("div", { class: "thw pr" });
    inp.value = p.input || "";
    inp.rows = Math.max(1, Math.min(3, inp.value.split("\n").length));
    if (p.readonly) ed.ta.readOnly = true;
    var sel = h("select", { class: "pr-sel", "aria-label": "Chọn ví dụ" });
    ex.forEach(function (e, i) {
      sel.append(h("option", { value: String(i), text: e.label || "Ví dụ " + (i + 1) }));
    });
    sel.addEventListener("change", function () {
      pick(+sel.value);
    });
    rstB.setAttribute("aria-label", "Đặt lại mã");
    root.append(
      h(
        "div",
        { class: "pr-main" },
        h(
          "div",
          { class: "pr-left" },
          h("div", { class: "thw-btns pr-top" }, ex.length > 1 ? sel : "", runB, rstB),
          inBox,
          ed.el,
          p.readonly ? "" : P.ui.keys(ed),
        ),
        h("div", { class: "thw-box pr-right" }, h("div", { class: "thw-row pr-head" }, h("span", { class: "thw-lab", text: "Kết quả" }), stat), out, errHost, editB),
      ),
    );
    host.append(root);
    function pick(i) {
      cur = i;
      sel.value = String(i);
      ed.set(ex[i].code);
      inp.value = ex[i].input || "";
      clear();
      view("edit");
      sync();
    }
    function clear() {
      out.textContent = "";
      errHost.textContent = "";
      stat.textContent = "";
      ed.mark(0);
    }
    function sync() {
      var need = /\binput\s*\(/.test(ed.get()) || !!inp.value;
      inBox.hidden = !need;
      root.setAttribute("data-big", fs() >= 1.3 ? "1" : "0");
      root.setAttribute("data-compact", root.parentNode && root.parentNode.clientWidth < 520 ? "1" : "0");
    }
    function view(v) {
      root.setAttribute("data-view", v);
    }
    function onEdit() {
      sync();
      emit("edit", { code: ed.get() });
    }
    function reset() {
      var src = ex.length ? ex[cur] : { code: code0, input: p.input };
      ed.set(src.code);
      inp.value = src.input || "";
      clear();
      sync();
    }
    function run() {
      view("out");
      var src = ed.get(),
        r = P.run(src, { inputs: inp.value });
      out.textContent = r.out;
      errHost.textContent = "";
      ed.mark(0);
      if (r.error) {
        errHost.append(P.ui.errorBox(r.error, src));
        ed.mark(r.error.line);
        stat.textContent = "Chương trình dừng vì lỗi.";
        if (api.no) api.no();
      } else {
        stat.textContent = r.out ? "Chạy xong, không có lỗi." : "Chạy xong, chương trình không in gì ra (hãy dùng print).";
        if (api.ok) api.ok();
      }
      emit("run", { ok: !r.error, out: r.out, error: r.error ? r.error.kind : null, line: r.error ? r.error.line : 0, steps: r.steps, code: src });
      emit("value", { v: r.out });
    }
    view("edit");
    sync();
    window.addEventListener("resize", sync);
    return {
      destroy: function () {
        window.removeEventListener("resize", sync);
        host.textContent = "";
      },
    };
  });
})();
