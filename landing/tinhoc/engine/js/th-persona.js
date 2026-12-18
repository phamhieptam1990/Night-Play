/* Bạn đồng hành (linh vật-theme) dùng chung mọi lớp Tin học: khoá "th-persona" (đọc thêm khóa cũ "th10-persona"), KHÔNG dùng ng-rp-persona.
   Danh sách đọc từ window.TH_PERSONAS (landing/ngoaingu/js/th-personas.js; chỉ bạn đã có svg).
   Thay persona-theme.js của Ngoại Ngữ nhưng giữ cùng giao diện DOM (#ptBtn, .pt-pop, .pt-it) nên menu "Tôi" (m-me.js) dựng lưới chọn bạn như cũ.
   Đặt html[data-persona] trong <head> (không nháy màu); window.THFox.src = ảnh người dẫn hiện tại. Script thường, chạy trong <head>. */
(function () {
  var KEY = "th-persona",
    L = (window.TH_PERSONAS || []).filter(function (p) {
      return p.svg;
    }),
    root = document.documentElement,
    st = (window.THFox = { src: "/ngoaingu/assets/mascot.svg", id: "" });
  function find(id) {
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return L[0];
  }
  function get() {
    try {
      var v = localStorage.getItem(KEY);
      if (v == null && (v = localStorage.getItem("th10-persona"))) localStorage.setItem(KEY, v);
      return find(v).id;
    } catch (e) {
      return L[0] && L[0].id;
    }
  }
  function apply() {
    var p = find(get());
    if (!p) return;
    root.setAttribute("data-persona", p.id);
    st.src = p.svg;
    st.id = p.id;
    [].forEach.call(document.querySelectorAll('img[src$="/assets/mascot.svg"], img[data-pt-logo]'), function (im) {
      im.setAttribute("data-pt-logo", "1");
      if (im.getAttribute("src") !== p.svg) im.src = p.svg;
    });
    var b = document.getElementById("ptBtn");
    if (b) b.querySelector("img").src = p.svg;
    [].forEach.call(document.querySelectorAll(".pt-it"), function (x) {
      x.setAttribute("aria-checked", String(x.dataset.id === p.id));
    });
    document.dispatchEvent(new CustomEvent("th-persona", { detail: p }));
  }
  function set(id) {
    try {
      localStorage.setItem(KEY, id);
    } catch (e) {}
    apply();
  }
  function build() {
    var tools = document.querySelector(".top .tools");
    if (!tools || document.getElementById("ptBtn")) return;
    var btn = document.createElement("button");
    btn.id = "ptBtn";
    btn.type = "button";
    btn.className = "pt-btn";
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Chọn bạn đồng hành (đổi giao diện)");
    btn.innerHTML = '<img alt="" width="32" height="32">';
    var pop = document.createElement("div");
    pop.className = "pt-pop";
    pop.hidden = true;
    pop.innerHTML = '<b>Chọn bạn đồng hành</b><div class="pt-grid" role="radiogroup"></div>';
    var g = pop.querySelector(".pt-grid");
    L.forEach(function (p) {
      var it = document.createElement("button");
      it.type = "button";
      it.className = "pt-it";
      it.dataset.id = p.id;
      it.setAttribute("role", "radio");
      it.innerHTML = '<img alt="" src="' + p.svg + '" width="38" height="38"><span>' + p.name + "</span>";
      it.onclick = function () {
        set(p.id);
        pop.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      };
      g.appendChild(it);
    });
    btn.onclick = function (e) {
      e.stopPropagation();
      pop.hidden = !pop.hidden;
      btn.setAttribute("aria-expanded", String(!pop.hidden));
    };
    document.addEventListener("click", function (e) {
      if (!pop.hidden && !pop.contains(e.target)) {
        pop.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !pop.hidden) {
        pop.hidden = true;
        btn.focus();
      }
    });
    tools.insertBefore(btn, tools.firstChild);
    (tools.closest(".top") || document.body).appendChild(pop);
    apply();
    window.dispatchEvent(new Event("resize"));
  }
  apply();
  document.addEventListener("DOMContentLoaded", function () {
    build();
    apply();
    if (window.MutationObserver) {
      var mo = 0;
      new MutationObserver(function () {
        clearTimeout(mo);
        mo = setTimeout(apply, 120);
      }).observe(document.body, { childList: true, subtree: true });
    }
  });
  window.addEventListener("storage", function (e) {
    if (e.key === KEY) apply();
  });
})();
