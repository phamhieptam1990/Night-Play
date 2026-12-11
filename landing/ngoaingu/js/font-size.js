/* Chỉnh cỡ chữ cả trang Ngoại Ngữ (nút "Aa" ở thanh trên, cạnh nút chọn bạn Mực Tí): 5 mức (92–150%), nhớ trên máy.
   Dùng CHUNG khoá ng-rp-fs với trang Học thử (js/rp/rp-fontsize.js) nên chọn ở đâu cũng nhớ ở cả hai; trang Học thử tự có điều khiển riêng nên KHÔNG nạp tệp này.
   Cách phóng: đặt --ng-fs lên <html>, css/font-size.css dùng zoom. Chạy trong <head> để không nháy cỡ chữ, nút dựng khi DOM sẵn sàng. */
(function () {
  var KEY = "ng-rp-fs", STEPS = [0.92, 1, 1.15, 1.3, 1.5], vi = /^vi/i.test(document.documentElement.lang || "vi"), idx = 1, de = document.documentElement;
  try { var v = parseInt(localStorage.getItem(KEY), 10); if (v >= 0 && v < STEPS.length) idx = v; } catch (e) {}
  function apply() { de.style.setProperty("--ng-fs", String(STEPS[idx])); de.dataset.ngFs = String(idx); window.dispatchEvent(new Event("resize")); }
  function set(i) { idx = Math.max(0, Math.min(STEPS.length - 1, i)); try { localStorage.setItem(KEY, String(idx)); } catch (e) {} apply(); paint(); }
  var dn, up, dots, btn, pop;
  function paint() { if (!dots) return; Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle("on", i <= idx); }); dn.disabled = idx === 0; up.disabled = idx === STEPS.length - 1; }
  function build() {
    var tools = document.querySelector(".top .tools, nav.nav .tools"); if (!tools || document.getElementById("fsBtn")) return;
    var L = vi ? { t: "Cỡ chữ", d: "Giảm cỡ chữ", u: "Tăng cỡ chữ", b: "Chỉnh cỡ chữ" } : { t: "Text size", d: "Smaller text", u: "Larger text", b: "Adjust text size" };
    btn = document.createElement("button"); btn.id = "fsBtn"; btn.type = "button"; btn.className = "fs-btn"; btn.textContent = "Aa";
    btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", L.b); btn.title = L.b;
    pop = document.createElement("div"); pop.className = "fs-pop"; pop.hidden = true;
    pop.innerHTML = '<b>' + L.t + '</b><div class="fs-row"><button type="button" class="fs-b" aria-label="' + L.d + '">A</button><span class="fs-dots"><i></i><i></i><i></i><i></i><i></i></span><button type="button" class="fs-b big" aria-label="' + L.u + '">A</button></div>';
    if (window.ngPhoneUi && ngPhoneUi.ok && !de.classList.contains("ng-phone-ui")) pop.appendChild(ngPhoneUi.row());   /* iPad: bật bản điện thoại (js/tablet-phone.js) */
    var bs = pop.querySelectorAll(".fs-b"); dn = bs[0]; up = bs[1]; dots = pop.querySelector(".fs-dots");
    dn.onclick = function (e) { e.stopPropagation(); set(idx - 1); }; up.onclick = function (e) { e.stopPropagation(); set(idx + 1); };
    btn.onclick = function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; btn.setAttribute("aria-expanded", String(!pop.hidden)); };
    document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target)) { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { pop.hidden = true; btn.focus(); } });
    var pt = document.getElementById("ptBtn"); tools.insertBefore(btn, pt ? pt.nextSibling : tools.firstChild); (tools.closest(".top, nav.nav") || document.body).appendChild(pop);
    paint(); window.dispatchEvent(new Event("resize"));
  }
  /* "Chữ dễ đọc" (B3): html[data-ng-read="1"], khoá ng-read; css/easy-read.css. Bật/tắt ở sheet Tôi (js/m-me-set.js) */
  function readApply(v) { if (v) de.setAttribute("data-ng-read", "1"); else de.removeAttribute("data-ng-read"); }
  try { readApply(localStorage.getItem("ng-read") === "1"); } catch (e) {}
  window.ngRead = function (v) {
    if (v === undefined) return de.getAttribute("data-ng-read") === "1";
    try { localStorage.setItem("ng-read", v ? "1" : "0"); } catch (e) {}
    readApply(v); window.dispatchEvent(new Event("resize")); return !!v;
  };
  window.addEventListener("storage", function (e) { if (e.key === "ng-read") { readApply(e.newValue === "1"); window.dispatchEvent(new Event("ng-read")); } });
  apply();
  document.addEventListener("DOMContentLoaded", function () { setTimeout(build, 0); });   /* sau persona-theme.js để nút nằm cạnh nút chọn bạn */
  window.addEventListener("storage", function (e) { if (e.key === KEY) { try { idx = Math.max(0, Math.min(STEPS.length - 1, parseInt(e.newValue, 10) || 1)); } catch (x) {} apply(); paint(); } });
})();
