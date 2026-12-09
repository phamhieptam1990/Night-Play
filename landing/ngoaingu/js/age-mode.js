/* Nút "Trẻ em / Người lớn" ở thanh trên mọi trang Ngoại Ngữ: cho người dùng THẤY đang ở chế độ nào và đổi được.
   Dùng chung khoá ng-rp-age ("kid" < 13, "teen" 13+) với Học thử/khoá học/Từ vựng. Đặt data-age lên <html> (css/age-mode.css tô viền theo chế độ).
   Chưa chọn = nút nổi "Chọn chế độ". Đổi chế độ thì tải lại trang vì nhiều module đọc khoá lúc dựng. */
(function () {
  var KEY = "ng-rp-age", de = document.documentElement, vi = /^vi/i.test(de.lang || "vi"), btn, pop;
  function get() { try { var v = localStorage.getItem(KEY); return v === "kid" || v === "teen" ? v : ""; } catch (e) { return ""; } }
  de.dataset.age = get() || "none";
  var T = vi
    ? { b: "Chế độ", kid: "Trẻ em", teen: "Người lớn", none: "Chọn chế độ", h: "Chế độ giao diện",
        kd: "Dưới 13 tuổi: lọc nội dung chặt, từ ngữ thân thiện. Ẩn video YouGlish và lớp luyện thi band cao.",
        td: "Từ 13 tuổi: đủ nội dung, có YouGlish, lớp luyện thi (lỗi hay gặp, collocation, câu mẫu), AI ít lọc hơn.", n: "Đổi chế độ sẽ tải lại trang." }
    : { b: "Mode", kid: "Kids", teen: "Adults", none: "Choose mode", h: "Interface mode",
        kd: "Under 13: strict content filter, friendly wording. Hides YouGlish videos and the exam-level word layer.",
        td: "13 and up: full content, YouGlish, exam layer (common mistakes, collocations, model sentences), lighter AI filter.", n: "Changing mode reloads the page." };
  var IC = {
    kid: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M9 12.5v.5M15 12.5v.5M9.5 16c1.5 1.4 3.5 1.4 5 0M12 5c0-1.5 1-2.5 2.5-2.5"/></svg>',
    teen: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="7.5" r="3.5"/><path d="M5 21v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/></svg>'
  };
  function paint() {
    var a = get(), lab = a ? T[a] : T.none;
    btn.dataset.age = a || "none";
    btn.innerHTML = (a ? IC[a] : IC.teen) + '<span class="ag-tx">' + lab + "</span>";
    btn.setAttribute("aria-label", T.b + ": " + lab); btn.title = T.b + ": " + lab;
    Array.prototype.forEach.call(pop.querySelectorAll("[role=radio]"), function (r) { r.setAttribute("aria-checked", String(r.dataset.v === a)); });
  }
  function pick(v) { try { localStorage.setItem(KEY, v); } catch (e) {} if (get() === v) location.reload(); }
  function build() {
    var tools = document.querySelector(".top .tools, nav.nav .tools"); if (!tools || document.getElementById("agBtn")) return;
    btn = document.createElement("button"); btn.id = "agBtn"; btn.type = "button"; btn.className = "ag-btn";
    btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false");
    pop = document.createElement("div"); pop.className = "ag-pop"; pop.hidden = true; pop.setAttribute("role", "radiogroup"); pop.setAttribute("aria-label", T.h);
    pop.innerHTML = "<b>" + T.h + "</b>" + ["kid", "teen"].map(function (v) {
      return '<button type="button" role="radio" class="ag-opt" data-v="' + v + '">' + IC[v] + "<span><strong>" + T[v] + "</strong><small>" + T[v === "kid" ? "kd" : "td"] + "</small></span></button>";
    }).join("") + '<p class="ag-n">' + T.n + "</p>";
    Array.prototype.forEach.call(pop.querySelectorAll(".ag-opt"), function (o) { o.onclick = function () { pick(o.dataset.v); }; });
    btn.onclick = function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; btn.setAttribute("aria-expanded", String(!pop.hidden)); };
    document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target)) { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { pop.hidden = true; btn.focus(); } });
    var fs = document.getElementById("fsBtn"); tools.insertBefore(btn, fs ? fs.nextSibling : tools.firstChild);
    (tools.closest(".top, nav.nav") || document.body).appendChild(pop); paint();
  }
  document.addEventListener("DOMContentLoaded", function () { setTimeout(build, 20); });   /* sau font-size.js để nút nằm cạnh "Aa" */
  window.addEventListener("storage", function (e) { if (e.key === KEY && btn) { de.dataset.age = get() || "none"; paint(); } });
})();
