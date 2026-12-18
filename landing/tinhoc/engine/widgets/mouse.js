/* Widget "mouse": tập dùng chuột/màn chạm theo từng nhiệm vụ: trỏ, nhấp, nhấp đúp, nhấp phải (chạm giữ), kéo.
   params: { tasks:[{ type:"point"|"click"|"dblclick"|"rclick"|"drag", text }] }  (mặc định đủ 5 loại)
   Bàn phím: Enter/Space = nhấp; Enter hai lần nhanh = nhấp đúp; Shift+Enter = nhấp phải; kéo: Enter nhặt rồi Enter ở ô đích.
   Sự kiện: task {i, type}, value {v: số nhiệm vụ xong, total}, done. */
(function () {
  var T = window.TH,
    h = T.h;
  var DEF = [
    { type: "point", text: "Di chuột (hoặc đặt ngón tay) lên ngôi sao" },
    { type: "click", text: "Nhấp một lần vào nút tròn" },
    { type: "dblclick", text: "Nhấp đúp (hai lần nhanh) vào thư mục" },
    { type: "rclick", text: "Nhấp phải (chạm giữ) vào tệp" },
    { type: "drag", text: "Kéo tệp thả vào thùng chứa" },
  ];
  var ICON = { point: "★", click: "●", dblclick: "📁", rclick: "📄", drag: "📄" };
  T.widget("mouse", function (host, p, api) {
    api = api || {};
    var emit = api.emit || function () {},
      fs = api.fs || function () { return 1; },
      tasks = p.tasks && p.tasks.length ? p.tasks : DEF,
      ti = 0,
      lastTap = 0,
      hold = null,
      picked = false,
      timers = [],
      seed = 3;
    var instr = h("div", { class: "thw-read mo-ins", role: "status", "aria-live": "polite" }),
      stage = h("div", { class: "thw-box mo-stage" }),
      dots = h("div", { class: "mo-dots", "aria-hidden": "true" }),
      root = h("div", { class: "thw mo" }, dots, instr, stage);
    host.append(root);
    show();
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    function show() {
      var t = tasks[ti];
      picked = false;
      root.setAttribute("data-big", fs() >= 1.3 ? "1" : "0");
      instr.textContent = "Nhiệm vụ " + (ti + 1) + "/" + tasks.length + ": " + t.text + ".";
      dots.textContent = "";
      tasks.forEach(function (x, i) { dots.append(h("i", { class: i < ti ? "d" : i === ti ? "c" : "" })); });
      stage.textContent = "";
      var x = 12 + rnd() * 56,
        y = 14 + rnd() * 50,
        tg = h("button", { class: "thw-key mo-tg " + t.type, type: "button", style: { left: x + "%", top: y + "%" }, "aria-label": t.text, text: ICON[t.type] });
      if (t.type === "click" || t.type === "point") tg.setAttribute("aria-current", "true");
      stage.append(tg);
      if (t.type === "drag") {
        var dock = h("button", { class: "thw-key dash mo-dock", type: "button", "aria-label": "Thùng chứa, thả tệp vào đây", style: { left: (x > 40 ? 6 : 64) + "%", top: (y > 40 ? 8 : 58) + "%" }, text: "🗑" });
        stage.append(dock);
        dock.addEventListener("click", function () { if (picked) done(); });
        bindDrag(tg, dock);
      } else if (t.type === "point") {
        tg.addEventListener("pointerenter", done);
        tg.addEventListener("focus", done);
      } else if (t.type === "click") {
        tg.addEventListener("click", done);
      } else if (t.type === "dblclick") {
        tg.addEventListener("click", function (e) {
          var n = Date.now();
          if (n - lastTap < 450) { lastTap = 0; done(); } else { lastTap = n; instr.textContent = "Mới một lần. Nhấp thêm lần nữa thật nhanh!"; }
        });
      } else if (t.type === "rclick") {
        tg.addEventListener("contextmenu", function (e) { e.preventDefault(); done(); });
        tg.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") hold = setTimeout(done, 550); });
        ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { tg.addEventListener(n, function () { clearTimeout(hold); }); });
        tg.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.shiftKey) { e.preventDefault(); done(); } });
        tg.addEventListener("click", function () { if (!stage.getAttribute("data-lock")) instr.textContent = "Đó là nhấp trái. Hãy nhấp phải, chạm giữ hoặc nhấn Shift+Enter."; });
      }
    }
    function bindDrag(tg, dock) {
      var d = null;
      tg.addEventListener("click", function () {
        if (d && d.moved) return;
        picked = !picked;
        tg.classList.toggle("lift", picked); if (picked) tg.setAttribute("aria-current", "true"); else tg.removeAttribute("aria-current");
        instr.textContent = picked ? "Đã nhặt tệp. Chạm hoặc Enter ở thùng chứa để thả." : tasks[ti].text + ".";
      });
      tg.addEventListener("pointerdown", function (e) {
        var r = stage.getBoundingClientRect(), b = tg.getBoundingClientRect();
        d = { ox: e.clientX - b.left, oy: e.clientY - b.top, sx: e.clientX, sy: e.clientY, moved: false };
        try { tg.setPointerCapture(e.pointerId); } catch (x) {}
      });
      tg.addEventListener("pointermove", function (e) {
        if (!d) return;
        if (!d.moved && Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) < 8) return;
        d.moved = true;
        e.preventDefault();
        var r = stage.getBoundingClientRect();
        tg.classList.add("lift");
        tg.style.left = Math.max(0, Math.min(r.width - tg.offsetWidth, e.clientX - r.left - d.ox)) + "px";
        tg.style.top = Math.max(0, Math.min(r.height - tg.offsetHeight, e.clientY - r.top - d.oy)) + "px";
        if (hit(tg, dock)) dock.setAttribute("aria-current", "true"); else dock.removeAttribute("aria-current");
      });
      function end() {
        if (!d) return;
        var m = d.moved;
        timers.push(setTimeout(function () { d = null; }, 0));
        if (m && hit(tg, dock)) done();
        else if (m) { tg.classList.remove("lift"); if (api.no) api.no(); instr.textContent = "Chưa vào thùng. Kéo lại nhé."; }
      }
      tg.addEventListener("pointerup", end);
      tg.addEventListener("pointercancel", end);
    }
    function hit(a, b) {
      var x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
      return x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top;
    }
    function done() {
      if (stage.getAttribute("data-lock")) return;
      clearTimeout(hold);
      stage.setAttribute("data-lock", "1");
      stage.classList.add("good");
      if (api.ok) api.ok();
      emit("task", { i: ti, type: tasks[ti].type });
      emit("value", { v: ti + 1, total: tasks.length });
      timers.push(setTimeout(function () {
        stage.removeAttribute("data-lock");
        stage.classList.remove("good");
        ti++;
        if (ti >= tasks.length) {
          dots.textContent = "";
          stage.textContent = "";
          instr.textContent = "Giỏi quá! Em đã dùng chuột thành thạo.";
          stage.append(h("div", { class: "mo-win", text: "★" }));
          emit("done", {});
        } else show();
      }, 600));
    }
    return {
      destroy: function () {
        timers.forEach(clearTimeout);
        clearTimeout(hold);
        host.textContent = "";
      },
    };
  });
})();
