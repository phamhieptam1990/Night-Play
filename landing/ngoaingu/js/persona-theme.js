/* Áp theme "tính cách nhân vật" (khoá ng-rp-persona, chung với trang Học thử) cho mọi trang Ngoại Ngữ: đặt html[data-persona], đổi logo linh vật,
   thêm nút chọn bạn Mực Tí ở thanh trên. Đồng bộ giữa các tab qua sự kiện storage. CSS: css/persona-theme.css. Script thường (không module), chạy trong <head>. */
(function () {
  var KEY = "ng-rp-persona", IDS = ["buddy", "cafe-order", "new-friend", "lost-toy", "shop-clothes", "ask-way", "pet-shop", "school-lunch", "rainy-day"];
  var NAMES = ["Bubi", "Sunny", "Quinn", "Momo", "Vivi", "Zippy", "Jojo", "Cocoa", "Misty"];
  var root = document.documentElement, vi = (root.lang || "vi").slice(0, 2) !== "en";
  function get() { try { var v = localStorage.getItem(KEY); return IDS.indexOf(v) >= 0 ? v : ""; } catch (e) { return ""; } }
  function logo(id) { return id ? "/ngoaingu/assets/rp/" + id + ".svg" : "/ngoaingu/assets/mascot.svg"; }
  function apply() {
    var id = get();
    id ? root.setAttribute("data-persona", id) : root.removeAttribute("data-persona");
    document.querySelectorAll('img[src$="/assets/mascot.svg"], img[data-pt-logo]').forEach(function (im) {
      if (im.closest(".ng-loader")) return;
      im.setAttribute("data-pt-logo", "1"); im.src = logo(id);
    });
    var b = document.getElementById("ptBtn"); if (b) b.querySelector("img").src = logo(id);
    document.querySelectorAll(".pt-it").forEach(function (x) { x.setAttribute("aria-checked", String(x.dataset.id === id)); });
  }
  function set(id) { try { id ? localStorage.setItem(KEY, id) : localStorage.removeItem(KEY); } catch (e) {} apply(); }
  function build() {
    var tools = document.querySelector(".top .tools, nav.nav .tools"); if (!tools || document.getElementById("ptBtn")) return;
    var btn = document.createElement("button"); btn.id = "ptBtn"; btn.type = "button"; btn.className = "pt-btn";
    btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", vi ? "Chọn bạn Mực Tí (đổi giao diện)" : "Choose your Mực Tí buddy (change theme)");
    btn.innerHTML = '<img alt="" width="32" height="32">';
    var pop = document.createElement("div"); pop.className = "pt-pop"; pop.hidden = true;
    pop.innerHTML = "<b>" + (vi ? "Chọn bạn đồng hành" : "Pick your buddy") + '</b><div class="pt-grid" role="radiogroup"></div>';
    var g = pop.querySelector(".pt-grid");
    [["", vi ? "Mặc định" : "Default"]].concat(IDS.map(function (id, i) { return [id, NAMES[i]]; })).forEach(function (p) {
      var it = document.createElement("button"); it.type = "button"; it.className = "pt-it"; it.dataset.id = p[0]; it.setAttribute("role", "radio");
      it.innerHTML = (p[0] ? '<img alt="" src="' + logo(p[0]) + '" width="38" height="38">' : '<span class="pt-auto" aria-hidden="true">✨</span>') + "<span>" + p[1] + "</span>";
      it.onclick = function () { set(p[0]); pop.hidden = true; btn.setAttribute("aria-expanded", "false"); };
      g.appendChild(it);
    });
    btn.onclick = function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; btn.setAttribute("aria-expanded", String(!pop.hidden)); };
    document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target)) { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { pop.hidden = true; btn.focus(); } });
    tools.insertBefore(btn, tools.firstChild); (tools.closest(".top, nav.nav") || document.body).appendChild(pop);
    apply();
    window.dispatchEvent(new Event("resize"));   // theme-lang.js đo lại thanh menu (đã thêm một nút)
  }
  apply();   // trong <head>: đặt data-persona trước khi vẽ (không nháy màu)
  document.addEventListener("DOMContentLoaded", function () { build(); apply(); });
  /* logo linh vật do JS vẽ sau (vd. màn chọn tuổi của Trung tâm): áp lại khi có <img> mới */
  var mo = 0;
  document.addEventListener("DOMContentLoaded", function () {
    if (!window.MutationObserver) return;
    new MutationObserver(function () { clearTimeout(mo); mo = setTimeout(apply, 120); }).observe(document.body, { childList: true, subtree: true });
  });
  window.addEventListener("storage", function (e) { if (e.key === KEY) apply(); });
})();
