/* Widget "sortmatch": phân loại vào nhóm hoặc ghép cặp. Chạm (hoặc Enter) chọn thẻ rồi chạm nhóm; hoặc kéo-thả thẻ vào nhóm.
   params: { prompt, bins:[{id,label}], items:[{id,label,bin}] }  (phân loại, mỗi nhóm nhận nhiều thẻ)
        hoặc { prompt, pairs:[{a:"Chuột", b:"Trỏ và nhấp"}] }      (ghép cặp, mỗi ô nhận đúng 1 thẻ)
   Sự kiện: place {item, bin, ok}, value {v: số thẻ đúng, total}, done {mistakes}. */
(function () {
  var T = window.TH,
    h = T.h;
  T.widget("sortmatch", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      pairs = p.pairs || null,
      bins = pairs ? pairs.map(function (q, i) { return { id: "p" + i, label: q.a, cap: 1 }; }) : (p.bins || []).map(function (b) { return { id: b.id, label: b.label, cap: 99 }; }),
      items = pairs ? pairs.map(function (q, i) { return { id: "i" + i, label: q.b, bin: "p" + i }; }) : (p.items || []).slice(),
      sel = null,
      right = 0,
      mistakes = 0,
      drag = null,
      timers = [];
    items = items.map(function (x) { return { id: x.id, label: x.label, bin: x.bin, el: null, done: false }; });
    items.sort(function (a, b) { return (hash(a.id) % 7) - (hash(b.id) % 7) || (a.id < b.id ? -1 : 1); }); /* xáo cố định, không ngẫu nhiên giữa các lần mở */
    var pool = h("div", { class: "sm-pool", role: "group", "aria-label": "Các thẻ cần xếp" }),
      binBox = h("div", { class: "sm-bins" }),
      stat = h("div", { class: "thw-read sm-stat", role: "status", "aria-live": "polite" }),
      root = h("div", { class: "thw sm" }, p.prompt ? h("div", { class: "thw-read sm-prompt", text: p.prompt }) : null, binBox, pool, stat);
    bins.forEach(function (b) {
      b.body = h("div", { class: "sm-in" });
      b.el = h(
        "div",
        {
          class: "thw-box dash sm-bin",
          role: "button",
          tabindex: "0",
          "data-bin": b.id,
          "aria-label": "Nhóm " + b.label,
          on: {
            click: function () { put(b); },
            keydown: function (e) { if ((e.key === "Enter" || e.key === " ") && e.target === b.el) { e.preventDefault(); put(b); } },
          },
        },
        h("b", { class: "sm-bl", text: b.label }),
        b.body,
      );
      binBox.append(b.el);
    });
    items.forEach(function (it) {
      it.el = h(
        "button",
        {
          class: "thw-key tick sm-it",
          type: "button",
          role: "checkbox",
          "aria-checked": "false",
          "data-it": it.id,
          on: {
            click: function () {
              if (drag && drag.moved) return;
              pick(it);
            },
            pointerdown: function (e) { down(e, it); },
          },
        },
        it.label,
      );
      pool.append(it.el);
    });
    host.append(root);
    layout();
    draw();
    function hash(s) { var n = 0; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0; return n; }
    function layout() { root.setAttribute("data-big", fs() >= 1.3 ? "1" : "0"); }
    function pick(it) {
      if (it.done) return;
      sel = sel === it ? null : it;
      items.forEach(function (x) { if (!x.done) x.el.setAttribute("aria-checked", String(x === sel)); });
      if (sel) stat.textContent = "Đã chọn “" + sel.label + "”. Chạm nhóm để thả vào.";
      else draw();
    }
    function put(b) {
      var it = sel;
      if (!it) { stat.textContent = "Chọn một thẻ trước, rồi chạm nhóm."; return; }
      if (b.cap === 1 && b.full) { stat.textContent = "Ô này đã có thẻ."; return; }
      var ok = it.bin === b.id;
      emit("place", { item: it.id, bin: b.id, ok: ok });
      sel = null;
      if (ok) {
        it.done = true;
        right++;
        b.full = b.cap === 1;
        it.el.remove();
        it.el = h("span", { class: "thw-key tick sm-it ok", "aria-checked": "true", text: it.label });
        b.body.append(it.el);
        if (api.ok) api.ok();
        emit("value", { v: right, total: items.length });
        if (right === items.length) {
          stat.textContent = "Xong rồi! " + (mistakes ? "Em đã thử lại " + mistakes + " lần." : "Không sai lần nào.");
          emit("done", { mistakes: mistakes });
          if (api.say) api.say("Em xếp đúng hết rồi!");
          return;
        }
      } else {
        mistakes++;
        if (api.no) api.no();
        it.el.classList.add("bad");
        b.el.classList.add("bad");
        timers.push(setTimeout(function () { it.el.classList.remove("bad"); b.el.classList.remove("bad"); }, 600));
        items.forEach(function (x) { if (!x.done) x.el.setAttribute("aria-checked", "false"); });
        stat.textContent = "Chưa đúng, thử nhóm khác nhé.";
        return;
      }
      items.forEach(function (x) { if (!x.done) x.el.setAttribute("aria-checked", "false"); });
      draw();
    }
    function draw() { stat.textContent = "Đã xếp " + right + "/" + items.length + ". Chạm thẻ rồi chạm nhóm, hoặc kéo."; }
    /* kéo-thả bằng pointer: chỉ bắt đầu kéo khi di > 8px, nếu không thì vẫn là chạm */
    function down(e, it) {
      if (it.done || (e.pointerType === "mouse" && e.button !== 0)) return;
      drag = { it: it, x: e.clientX, y: e.clientY, moved: false, ghost: null };
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
      document.addEventListener("pointercancel", up);
    }
    function move(e) {
      if (!drag) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 8) {
        drag.moved = true;
        drag.ghost = h("div", { class: "sm-ghost", text: drag.it.label });
        document.body.append(drag.ghost);
        drag.it.el.classList.add("lift");
      }
      if (drag.moved) {
        e.preventDefault();
        drag.ghost.style.transform = "translate(" + (e.clientX - 20) + "px," + (e.clientY - 24) + "px)";
        var t = binAt(e);
        bins.forEach(function (b) { b.el.classList.toggle("over", b === t); });
      }
    }
    function binAt(e) {
      var n = document.elementFromPoint(e.clientX, e.clientY),
        c = n && n.closest ? n.closest(".sm-bin") : null;
      return bins.filter(function (b) { return b.el === c; })[0] || null;
    }
    function up(e) {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
      var d = drag;
      if (!d) return;
      if (d.moved) {
        var t = e.type === "pointerup" ? binAt(e) : null;
        d.ghost.remove();
        d.it.el.classList.remove("lift");
        bins.forEach(function (b) { b.el.classList.remove("over"); });
        if (t) { sel = d.it; put(t); }
        timers.push(setTimeout(function () { drag = null; }, 0)); /* chặn click ảo sau khi thả */
      } else drag = null;
    }
    return {
      destroy: function () {
        timers.forEach(clearTimeout);
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
        document.removeEventListener("pointercancel", up);
        if (drag && drag.ghost) drag.ghost.remove();
        host.textContent = "";
      },
    };
  });
})();
