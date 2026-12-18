/* Widget "quiz-pick": chọn đáp án dạng thẻ (chữ, biểu tượng hoặc hình). Một hoặc nhiều câu.
   params: { questions:[{ q, options:[{label, emoji?, img?, ok:true}], multi?, explain? }] }  (hoặc đặt q/options/explain ngay trong params cho một câu)
   Chọn sai thì thẻ rung, gạch nét đứt kèm dấu ✗ rồi thử lại; đúng thì dấu ✓ + lời giải thích, nút "Câu tiếp".
   Sự kiện: answer {q, ok}, value {v: số câu đúng, total}, done. */
(function () {
  var T = window.TH,
    h = T.h;
  T.widget("quiz-pick", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      qs = p.questions || [p],
      qi = 0,
      score = 0,
      tries = 0,
      timers = [],
      chosen = [];
    var root = h("div", { class: "thw qp" }),
      head = h("div", { class: "qp-head" }),
      qEl = h("div", { class: "qp-q", id: "qp-q" + Math.random().toString(36).slice(2, 7) }),
      grid = h("div", { class: "qp-grid", role: "group" }),
      note = h("div", { class: "thw-box thw-read qp-note", role: "status", "aria-live": "polite", hidden: true }),
      btns = h("div", { class: "thw-btns qp-btns" });
    grid.setAttribute("aria-labelledby", qEl.id);
    root.append(head, qEl, grid, note, btns);
    host.append(root);
    show();
    function show() {
      var q = qs[qi],
        n = q.options.length;
      tries = 0;
      chosen = [];
      root.setAttribute("data-big", fs() >= 1.3 ? "1" : "0");
      root.setAttribute("data-n", String(n));
      head.textContent = qs.length > 1 ? "Câu " + (qi + 1) + "/" + qs.length : "";
      head.hidden = qs.length < 2;
      qEl.textContent = q.q;
      grid.textContent = "";
      note.hidden = true;
      btns.textContent = "";
      q.options.forEach(function (o, i) {
        var b = h(
          "button",
          { class: "thw-key qp-opt", type: "button", role: q.multi ? "checkbox" : "radio", "aria-checked": "false", on: { click: function () { choose(q, o, b, i); } } },
          o.img ? h("img", { class: "qp-img", src: o.img, alt: o.alt || "", draggable: "false" }) : o.emoji ? h("span", { class: "qp-em", "aria-hidden": "true", text: o.emoji }) : null,
          h("span", { class: "qp-lab", text: o.label }),
          h("i", { class: "qp-mark", "aria-hidden": "true" }),
        );
        o.el = b;
        grid.append(b);
      });
      if (q.multi) btns.append(h("button", { class: "th-btn pri", type: "button", on: { click: function () { submit(q); } } }, T.icon("check", 18), "Kiểm tra"));
    }
    function mark(o, s) {
      o.el.classList.remove("ok", "bad");
      if (s === "ok" || s === "bad") o.el.classList.add(s);
      if (s === "ok") o.el.setAttribute("aria-checked", "true");
      o.el.querySelector(".qp-mark").textContent = s === "ok" ? "✓" : s === "bad" ? "✗" : "";
    }
    function choose(q, o, b) {
      if (grid.classList.contains("done")) return;
      if (q.multi) {
        var on = b.getAttribute("aria-checked") !== "true";
        b.setAttribute("aria-checked", String(on));
        mark(o, on ? "sel" : null);
        b.classList.toggle("sel", on);
        return;
      }
      if (b.classList.contains("bad")) return;
      tries++;
      if (o.ok) finish(q, true);
      else {
        mark(o, "bad");
        b.setAttribute("aria-disabled", "true");
        if (api.no) api.no();
        note.hidden = false;
        note.textContent = "Chưa đúng, thử thẻ khác nhé.";
        emit("answer", { q: qi, ok: false });
      }
    }
    function submit(q) {
      var good = q.options.every(function (o) { return !!o.ok === o.el.classList.contains("sel"); });
      tries++;
      if (good) return finish(q, true);
      if (api.no) api.no();
      q.options.forEach(function (o) { if (o.el.classList.contains("sel") && !o.ok) { o.el.classList.remove("sel"); o.el.setAttribute("aria-checked", "false"); mark(o, "bad"); } });
      note.hidden = false;
      note.textContent = "Chưa đủ hoặc có thẻ sai, em thử lại nhé.";
      emit("answer", { q: qi, ok: false });
    }
    function finish(q, ok) {
      grid.classList.add("done");
      q.options.forEach(function (o) { if (o.ok) mark(o, "ok"); });
      if (tries === 1) score++;
      if (api.ok) api.ok();
      note.hidden = false;
      note.textContent = q.explain || "Đúng rồi!";
      btns.textContent = "";
      emit("answer", { q: qi, ok: true });
      emit("value", { v: score, total: qs.length });
      if (qi < qs.length - 1)
        btns.append(h("button", { class: "th-btn pri", type: "button", on: { click: function () { qi++; grid.classList.remove("done"); show(); } } }, "Câu tiếp", T.icon("next", 18)));
      else emit("done", { score: score, total: qs.length });
    }
    return {
      destroy: function () {
        timers.forEach(clearTimeout);
        host.textContent = "";
      },
    };
  });
})();
