/* Hộp chọn tự dựng (thay <select> gốc, vì danh sách gốc của hệ điều hành xám xịt và không đổi được màu).
   TH.select({ label, items:[{value,text}], value, cls, onChange(value) }) → { el, set(value), get(), destroy() }.
   Điện thoại (<=600px): danh sách là tấm trượt từ đáy (mục 48px, vùng ngón cái); màn rộng: danh sách nổi ngay dưới nút. Mục đang chọn có ✓ + đậm (không chỉ màu).
   Bàn phím: Enter/Space/↓ mở, ↑↓ di chuyển, Enter chọn, Esc/chạm ngoài đóng. Danh sách gắn vào .th-app để không bị cắt bởi vùng cuộn của widget. */
(function () {
  var T = window.TH,
    h = T.h;
  T.select = function (o) {
    var items = o.items || [],
      val = o.value != null ? String(o.value) : items.length ? String(items[0].value) : "",
      isOpen = false,
      act = 0,
      uid = "thsel" + Math.random().toString(36).slice(2, 7);
    var txt = h("span", { class: "thsel-tx" }),
      btn = h("button", { class: "thsel-btn", type: "button", "aria-haspopup": "listbox", "aria-expanded": "false", "aria-label": o.label || "Chọn", "aria-controls": uid }, txt, h("span", { class: "thsel-car", "aria-hidden": "true" })),
      el = h("div", { class: "thsel " + (o.cls || "") }, btn),
      list = h("ul", { class: "thsel-list", role: "listbox", id: uid, tabindex: "-1", "aria-label": o.label || "Chọn" }),
      back = h("div", { class: "thsel-back" }),
      pop = h("div", { class: "thsel-pop", hidden: true }, back, h("div", { class: "thsel-sheet" }, h("div", { class: "thsel-grab", "aria-hidden": "true" }), o.label ? h("div", { class: "thsel-ttl", text: o.label }) : null, list));
    function idx(v) { for (var i = 0; i < items.length; i++) if (String(items[i].value) === String(v)) return i; return 0; }
    function sync() {
      var it = items[idx(val)];
      txt.textContent = it ? it.text : "";
      [].forEach.call(list.children, function (li, i) {
        var on = i === idx(val);
        li.setAttribute("aria-selected", String(on));
        li.classList.toggle("on", on);
        li.classList.toggle("act", i === act);
      });
    }
    items.forEach(function (it, i) {
      list.append(h("li", { class: "thsel-it", role: "option", "data-i": String(i), on: { click: function () { choose(i); }, pointermove: function () { act = i; sync(); } } }, h("span", { class: "thsel-ck", "aria-hidden": "true", text: "✓" }), h("span", { text: it.text })));
    });
    function place() {
      var phone = window.matchMedia("(max-width: 600px)").matches, s = pop.querySelector(".thsel-sheet");
      pop.classList.toggle("sheet", phone);
      if (phone) { s.style.cssText = ""; return; }
      var r = btn.getBoundingClientRect(), below = innerHeight - r.bottom;
      s.style.cssText = "left:" + Math.round(r.left) + "px;min-width:" + Math.round(r.width) + "px;" + (below > 220 ? "top:" + Math.round(r.bottom + 6) + "px;" : "bottom:" + Math.round(innerHeight - r.top + 6) + "px;");
    }
    function reveal() { /* cuộn riêng trong danh sách (scrollIntoView sẽ làm cả trang trượt ngang) */
      var a = list.children[act]; if (!a) return;
      if (a.offsetTop < list.scrollTop) list.scrollTop = a.offsetTop;
      else if (a.offsetTop + a.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = a.offsetTop + a.offsetHeight - list.clientHeight;
    }
    function open() {
      if (isOpen) return;
      isOpen = true; act = idx(val);
      (document.querySelector(".th-app") || document.body).append(pop);
      pop.hidden = false; place(); sync();
      btn.setAttribute("aria-expanded", "true");
      reveal();
      list.focus({ preventScroll: true });
      if (T.sfx) T.sfx("tap");
    }
    function close(refocus) {
      if (!isOpen) return;
      isOpen = false; pop.hidden = true; pop.remove();
      btn.setAttribute("aria-expanded", "false");
      if (refocus) btn.focus({ preventScroll: true });
    }
    function choose(i) {
      var v = String(items[i].value), ch = v !== val;
      val = v; sync(); close(true);
      if (ch && o.onChange) o.onChange(v);
    }
    btn.addEventListener("click", function () { isOpen ? close(true) : open(); });
    btn.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(); } });
    back.addEventListener("click", function () { close(true); });
    list.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(true); }
      else if (e.key === "ArrowDown") { e.preventDefault(); act = Math.min(items.length - 1, act + 1); sync(); reveal(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); act = Math.max(0, act - 1); sync(); reveal(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(act); }
    });
    window.addEventListener("resize", place);
    sync();
    return {
      el: el,
      get: function () { return val; },
      set: function (v) { val = String(v); sync(); },
      destroy: function () { close(false); window.removeEventListener("resize", place); },
    };
  };
})();
