/* Widget "trace": chạy từng dòng lệnh Python, tô dòng sắp chạy, bảng biến đổi theo từng bước. Dùng chung bộ thông dịch với pyrun (chạy trước, ghi lại các bước, rồi phát lại: Lùi được).
   params: { code, input?: "dòng1\ndòng2", editable?: true, speed?: 700 (ms mỗi bước khi bấm Chạy) }
   Sự kiện: step { i, total, line }, done { steps, out, error }, play, value { v: số bước đã xem }. */
(function () {
  var T = window.TH,
    h = T.h,
    P = T.py;
  T.widget("trace", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      src = p.code || "x = 1\nfor i in range(3):\n    x = x + i\nprint(x)",
      speed = p.speed || 700,
      editable = p.editable !== false,
      ev = [],
      res = null,
      idx = 0,
      timer = 0,
      editing = false,
      doneSent = false;
    var codeBox = h("div", { class: "tr-code", role: "list", "aria-label": "Các dòng lệnh" }),
      ed = P.ui.editor({ rows: 6, value: src, label: "Sửa mã Python", onRun: stopEdit }),
      codeWrap = h("div", { class: "tr-codewrap" }, codeBox),
      inp = h("textarea", { class: "pr-ta pr-in-ta", rows: 1, wrap: "off", spellcheck: "false", autocapitalize: "off", autocorrect: "off", "aria-label": "Dữ liệu nhập, mỗi dòng cho một lần gọi input" }),
      inBox = h("label", { class: "thw-field pr-in" }, h("span", { text: "Dữ liệu nhập:" }), inp),
      info = h("div", { class: "thw-read tr-info", role: "status", "aria-live": "polite" }),
      caption = h("div", { class: "thw-lab tr-vcap", text: "Bảng biến" }),
      tbody = h("div", { class: "tr-vlist", role: "list" }),
      table = h("div", { class: "tr-vars", role: "group", "aria-label": "Bảng biến" }, caption, tbody),
      out = h("pre", { class: "pr-out tr-out", role: "log", "aria-label": "Kết quả in ra đến bước này" }),
      errHost = h("div", { class: "pr-errhost" }),
      rstB = btn("reset", "Đặt lại", "sec tr-rst", reset),
      backB = btn("back", "Lùi", "sec", back),
      stepB = btn("step", "Bước", "pri", step),
      playB = btn("play", "Chạy", "sec", toggle),
      editB = h("button", { class: "th-btn sec tr-edit", type: "button", on: { click: function () { editing ? stopEdit() : startEdit(); } } }),
      root = h("div", { class: "thw tr" });
    rstB.setAttribute("aria-label", "Đặt lại về đầu");
    inp.value = p.input || "";
    inp.rows = Math.max(1, Math.min(3, inp.value.split("\n").length));
    inp.addEventListener("input", compute);
    function btn(ic, label, cls, fn) {
      return h("button", { class: "th-btn " + cls, type: "button", on: { click: fn } }, T.icon(ic, 18), h("span", { text: label }));
    }
    root.append(
      h(
        "div",
        { class: "pr-main tr-main" },
        h("div", { class: "pr-left" }, codeWrap, inBox, h("div", { class: "tr-top" }, info, editable ? editB : ""), h("div", { class: "thw-btns tr-btns" }, rstB, backB, stepB, playB)),
        h("div", { class: "pr-right tr-state" }, h("div", { class: "tr-two" }, h("div", { class: "tr-tab" }, table), h("div", { class: "tr-term" }, h("div", { class: "tr-thead" }, h("i", { "aria-hidden": "true" }), h("i", { "aria-hidden": "true" }), h("i", { "aria-hidden": "true" }), h("span", { text: "Kết quả" })), out, errHost))),
      ),
    );
    host.append(root);
    function compute() {
      stop();
      src = editing ? ed.get() : src;
      res = P.run(src, { inputs: inp.value, trace: true, echoInput: true });
      ev = res.events;
      idx = 0;
      doneSent = false;
      inBox.hidden = !(/\binput\s*\(/.test(src) || inp.value);
      root.setAttribute("data-big", fs() >= 1.3 ? "1" : "0");
      drawCode();
      draw();
    }
    function drawCode() {
      codeBox.textContent = "";
      src.split("\n").forEach(function (l, i) {
        codeBox.append(h("div", { class: "tr-ln", role: "listitem", "data-n": i + 1 }, h("i", { class: "tr-no", text: String(i + 1) }), h("code", null, T.py.hl ? T.py.hl(l || " ") : (l || " "))));
      });
    }
    function last() {
      return ev.length - 1;
    }
    function draw() {
      var e = ev[idx],
        end = !e || e.end || e.err || idx >= last();
      Array.prototype.forEach.call(codeBox.children, function (r) {
        var on = e && !e.end && +r.getAttribute("data-n") === e.line;
        r.classList.toggle("cur", !!on);
        r.classList.toggle("bad", !!(on && e.err));
        r.classList.toggle("far", !!(e && !e.end && Math.abs(+r.getAttribute("data-n") - e.line) > 1));
        if (on) r.setAttribute("aria-current", "step");
        else r.removeAttribute("aria-current");
      });
      tbody.textContent = "";
      errHost.textContent = "";
      if (!e) {
        out.textContent = "";
        info.textContent = "";
        if (res && res.error) errHost.append(P.ui.errorBox(res.error, src));
        sync();
        return;
      }
      var prev = idx > 0 && ev[idx - 1].scope === e.scope ? ev[idx - 1].vars : [],
        pm = {};
      prev.forEach(function (v) {
        pm[v[0]] = v[1];
      });
      table.setAttribute("data-main", e.scope === "main" ? "1" : "0");
      caption.textContent = e.scope === "main" ? "Bảng biến" : "Bảng biến · hàm " + e.scope;
      if (!e.vars.length) tbody.append(h("div", { class: "tr-none", text: "Chưa có biến nào." }));
      e.vars.forEach(function (v) {
        var tag = !(v[0] in pm) ? "mới" : pm[v[0]] !== v[1] ? "đổi" : "";
        tbody.append(
          h("div", { class: "tr-var" + (tag ? " chg" : ""), role: "listitem" }, h("span", { class: "tr-vn", text: v[0] }), h("span", { class: "tr-eq", "aria-hidden": "true", text: "=" }),
            h("b", { class: "tr-vv", text: v[1] }), h("span", { class: "tr-vt", text: v[2] }), tag ? h("em", { class: "tr-tag", text: tag }) : ""),
        );
      });
      out.textContent = res.out.slice(0, e.out);
      if (e.err) {
        info.textContent = "Dòng " + e.line + " gây lỗi, chương trình dừng ở đây.";
        errHost.append(P.ui.errorBox(res.error, src));
      } else if (e.end) info.textContent = res.error ? "Đã dừng." : "Chương trình đã chạy xong (" + (ev.length - 1) + " bước).";
      else info.textContent = "Bước " + (idx + 1) + "/" + (ev.length - 1 || 1) + ": sắp chạy dòng " + e.line + ".";
      if (end && !doneSent) {
        doneSent = true;
        emit("done", { steps: ev.length - 1, out: res.out, error: res.error ? res.error.kind : null });
      }
      sync();
      emit("step", { i: idx, total: ev.length, line: e.line });
      emit("value", { v: idx });
      var cr = codeBox.querySelector(".cur");
      if (cr && cr.scrollIntoView && codeBox.scrollHeight > codeBox.clientHeight + 2) codeBox.scrollTop = Math.max(0, cr.offsetTop - codeBox.clientHeight / 2);
    }
    function sync() {
      var atEnd = !ev.length || idx >= last();
      stepB.disabled = atEnd || editing;
      backB.disabled = idx <= 0 || editing;
      playB.disabled = atEnd || editing;
      rstB.disabled = idx === 0 && !timer;
      editB.replaceChildren(T.icon(editing ? "check" : "book", 18), h("span", { class: "tr-edt", text: editing ? "Xong" : "Sửa mã" }));
      editB.setAttribute("aria-label", editing ? "Xong, chạy lại với mã đã sửa" : "Sửa mã");
      var pb = playB.querySelector("span");
      pb.textContent = timer ? "Dừng" : "Chạy";
      playB.setAttribute("aria-pressed", String(!!timer));
    }
    function step() {
      if (idx < last()) idx++;
      if (idx >= last()) stop();
      draw();
    }
    function back() {
      stop();
      if (idx > 0) idx--;
      doneSent = idx >= last();
      draw();
    }
    function reset() {
      stop();
      idx = 0;
      doneSent = false;
      draw();
    }
    function stop() {
      if (timer) clearInterval(timer);
      timer = 0;
    }
    function toggle() {
      if (timer) {
        stop();
        sync();
        return;
      }
      if (idx >= last()) idx = 0;
      emit("play", {});
      timer = setInterval(step, speed);
      sync();
    }
    function startEdit() {
      stop();
      editing = true;
      ed.set(src);
      codeWrap.textContent = "";
      codeWrap.append(ed.el);
      sync();
      ed.ta.focus();
    }
    function stopEdit() {
      src = ed.get();
      editing = false;
      codeWrap.textContent = "";
      codeWrap.append(codeBox);
      compute();
      editB.focus();
    }
    compute();
    window.addEventListener("resize", sync);
    return {
      destroy: function () {
        window.removeEventListener("resize", sync);
        stop();
        host.textContent = "";
      },
    };
  });
})();
