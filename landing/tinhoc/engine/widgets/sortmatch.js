/* Widget "sortmatch": phân loại vào nhóm hoặc ghép cặp. Chạm (hoặc Enter) chọn thẻ rồi chạm nhóm; hoặc kéo-thả thẻ vào nhóm.
   params: { prompt, bins:[{id,label}], items:[{id,label,bin}] }  (phân loại, mỗi nhóm nhận nhiều thẻ)
        hoặc { prompt, pairs:[{a:"Chuột", b:"Trỏ và nhấp"}] }      (ghép cặp, mỗi ô nhận đúng 1 thẻ)
   Tuỳ chọn (bài cũ không cần): skin "shelf|drawer|city|toolbox|lane|funnel|layer|desk|roles" (hình nhóm trong img/scene/<skin>/<art>.svg, nhóm đầy dần + LED),
   bins[i].art (1-4), bins[i].icon, bins[i].sub; items[i].icon (tên icon Tabler), items[i].sub (chữ phụ nhạt); label/sub chấp nhận **từ khoá** (TH.kw).
   Sự kiện: place {item, bin, ok}, value {v: số thẻ đúng, total}, done {mistakes}. */
(function () {
  var T = window.TH,
    h = T.h;
  T.widget("sortmatch", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      pairs = p.pairs || null,
      skin = p.skin || "",
      bins = pairs ? pairs.map(function (q, i) { return { id: "p" + i, label: q.a, cap: 1, n: 1, got: 0 }; }) : (p.bins || []).map(function (b, i) { return { id: b.id, label: b.label, cap: 99, art: b.art || (i % 4) + 1, icon: b.icon, sub: b.sub, n: 0, got: 0 }; }),
      items = pairs ? pairs.map(function (q, i) { return { id: "i" + i, label: q.b, bin: "p" + i }; }) : (p.items || []).slice(),
      sel = null,
      right = 0,
      mistakes = 0,
      drag = null,
      timers = [];
    items = items.map(function (x) { return { id: x.id, label: x.label, plain: plain(x.label), icon: x.icon, sub: x.sub, bin: x.bin, el: null, done: false }; });
    bins.forEach(function (b) { b.n = items.filter(function (x) { return x.bin === b.id; }).length; });
    items.sort(function (a, b) { return (hash(a.id) % 7) - (hash(b.id) % 7) || (a.id < b.id ? -1 : 1); }); /* xáo cố định, không ngẫu nhiên giữa các lần mở */
    function plain(t) { return String(t).replace(/\*\*/g, ""); }
    function face(it, cls) { /* icon + chữ bậc 1 (từ khoá nhấn) + chữ phụ bậc 3 */
      var tx = h("span", { class: "sm-tx" }, h("span", { class: "sm-lb" }, T.kw(it.label)), it.sub ? h("span", { class: "sm-sub" }, T.kw(it.sub)) : null);
      return [it.icon ? h("span", { class: "sm-ic", "aria-hidden": "true" }, T.icon(it.icon, 20)) : null, tx];
    }
    var pool = h("div", { class: "sm-pool", role: "group", "aria-label": "Các thẻ cần xếp" }),
      binBox = h("div", { class: "sm-bins" }),
      stat = h("div", { class: "thw-read sm-stat", role: "status", "aria-live": "polite" }),
      redo = T.redoBtn(reset),
      foot = h("div", { class: "thw-btns sm-foot", hidden: true }, redo),
      root = h("div", { class: "thw sm" + (skin ? " sk sk-" + skin : ""), "data-skin": skin || null }, p.prompt ? h("div", { class: "thw-read sm-prompt" }, T.kw(p.prompt)) : null, binBox, pool, stat, foot);
    bins.forEach(function (b) {
      b.body = h("div", { class: "sm-in" });
      b.cnt = h("span", { class: "sm-cnt" }, h("i", { class: "thw-led", "aria-hidden": "true" }), h("span", { class: "sm-n" }));
      b.bar = h("i", {});
      b.el = h(
        "div",
        {
          class: "thw-box dash sm-bin",
          role: "button",
          tabindex: "0",
          "data-bin": b.id,
          "aria-label": "Nhóm " + plain(b.label),
          on: {
            click: function () { put(b); },
            keydown: function (e) { if ((e.key === "Enter" || e.key === " ") && e.target === b.el) { e.preventDefault(); put(b); } },
          },
        },
        skin ? h("img", { class: "sm-art", src: "/tinhoc/engine/img/scene/" + skin + "/" + b.art + ".svg", alt: "", draggable: "false" }) : null,
        h("div", { class: "sm-hd" }, b.icon ? h("span", { class: "sm-ic", "aria-hidden": "true" }, T.icon(b.icon, 18)) : null, h("b", { class: "sm-bl" }, T.kw(b.label)), skin ? b.cnt : null),
        b.sub ? h("span", { class: "sm-sub sm-bsub" }, T.kw(b.sub)) : null,
        skin ? h("span", { class: "sm-bar", "aria-hidden": "true" }, b.bar) : null,
        b.body,
      );
      setFill(b);
      binBox.append(b.el);
    });
    items.forEach(addItem);
    function addItem(it) {
      it.el = h(
        "button",
        {
          class: "thw-key tick sm-it",
          type: "button",
          role: "checkbox",
          "aria-checked": "false",
          "data-it": it.id,
          "aria-label": it.plain + (it.sub ? ". " + plain(it.sub) : ""),
          on: {
            click: function () {
              if (drag && drag.moved) return;
              pick(it);
            },
            pointerdown: function (e) { down(e, it); },
          },
        },
        face(it),
      );
      pool.append(it.el);
    }
    host.append(root);
    layout();
    var ro = window.ResizeObserver ? new ResizeObserver(layout) : null;
    if (ro) ro.observe(host);
    draw();
    function hash(s) { var n = 0; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0; return n; }
    function layout() {
      root.setAttribute("data-big", fs() >= (skin ? 1.15 : 1.3) ? "1" : "0");
      root.setAttribute("data-narrow", host.clientWidth && host.clientWidth < 300 ? "1" : "0");
      root.setAttribute("data-w", host.clientWidth >= 520 ? "wide" : "");   /* khung rộng: nhóm cạnh nhau + thẻ nhiều cột dù cỡ chữ lớn */
    }
    function pick(it) {
      if (it.done) return;
      sel = sel === it ? null : it;
      items.forEach(function (x) { if (!x.done) x.el.setAttribute("aria-checked", String(x === sel)); });
      if (sel) {
        stat.classList.remove("sr");
        stat.textContent = "Đã chọn “" + sel.plain + "”. Chạm nhóm để thả vào.";
      } else draw();
    }
    function put(b) {
      var it = sel;
      if (!it) { stat.classList.remove("sr"); stat.textContent = "Chọn một thẻ trước, rồi chạm nhóm."; return; }
      if (b.cap === 1 && b.full) { stat.classList.remove("sr"); stat.textContent = "Ô này đã có thẻ."; return; }
      var ok = it.bin === b.id;
      emit("place", { item: it.id, bin: b.id, ok: ok });
      sel = null;
      if (ok) {
        it.done = true;
        right++;
        b.full = b.cap === 1;
        it.el.remove();
        it.el = h("span", { class: "thw-key sm-it ok drop" + (skin ? "" : " tick"), "aria-checked": "true" }, skin ? h("span", { class: "sm-lb" }, T.kw(it.label)) : face(it));
        b.body.append(it.el);
        b.got++;
        foot.hidden = false;
        setFill(b);
        b.el.classList.add("got");
        timers.push(setTimeout(function () { b.el.classList.remove("got"); if (it.el) it.el.classList.remove("drop"); }, 700));
        if (api.ok) api.ok();
        emit("value", { v: right, total: items.length });
        if (right === items.length) {
          stat.classList.remove("sr");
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
        stat.classList.remove("sr");
        stat.textContent = "Chưa đúng, thử nhóm khác nhé.";
        return;
      }
      items.forEach(function (x) { if (!x.done) x.el.setAttribute("aria-checked", "false"); });
      draw();
    }
    function reset() {
      timers.forEach(clearTimeout);
      sel = null;
      right = mistakes = 0;
      bins.forEach(function (b) { b.got = 0; b.full = false; b.body.textContent = ""; b.el.classList.remove("got", "bad", "over"); setFill(b); });
      pool.textContent = "";
      items.forEach(function (it) { it.done = false; addItem(it); });
      foot.hidden = true;
      emit("reset", {});
      emit("value", { v: 0, total: items.length });
      draw();
    }
    function setFill(b) { /* nhóm đầy dần: --fill 0..1, đếm n/N, LED sáng khi đủ */
      var r = b.n ? b.got / b.n : 0;
      b.el.style.setProperty("--fill", String(r));
      b.bar.style.width = Math.round(r * 100) + "%";
      b.cnt.lastChild.textContent = b.got + "/" + b.n;
      b.el.classList.toggle("full", b.n > 0 && b.got >= b.n);
    }
    function draw() { stat.classList.toggle("sr", !!skin); stat.textContent = "Đã xếp " + right + "/" + items.length + ". Chạm thẻ rồi chạm nhóm, hoặc kéo."; }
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
        drag.ghost = h("div", { class: "sm-ghost", text: drag.it.plain });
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
        if (ro) ro.disconnect();
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
        document.removeEventListener("pointercancel", up);
        if (drag && drag.ghost) drag.ghost.remove();
        host.textContent = "";
      },
    };
  });
})();
