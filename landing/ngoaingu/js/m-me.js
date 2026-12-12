/* Sheet "Tôi" (tab cuối của tab bar, V2 mục 10.1) thay menu ☰: bạn đồng hành, liên kết gọn, cài đặt dạng danh sách có giá trị bên phải, chân trang 12px.
   Góp ý bấm HỘ nút gốc #np-fb-btn sau khi đóng sheet; Cài đặt đổi ngay trong sheet (js/m-me-set.js). API: mMe.open() / mMe.close(). CSS: css/m-me.css */
(function () {
  var d = document, de = d.documentElement, en = d.body.getAttribute("data-lang") === "en", box = null;
  var L = en ? { me: "Me", prog: "Progress", buddy: "Buddy", change: "Change", hub: "Learning hub", pay: "AI plan", faq: "FAQ", fb: "Feedback", set: "Settings", theme: "Appearance", lt: "Light", dk: "Dark", lang: "Language", fs: "Text size", ag: "Age mode", close: "Close",
      fsDn: "Smaller text", fsUp: "Larger text", kid: "Kids", teen: "Adults" }
    : { me: "Tôi", prog: "Tiến độ", buddy: "Bạn đồng hành", change: "Đổi", hub: "Trung tâm học", pay: "Gói AI", faq: "Hỏi đáp", fb: "Góp ý", set: "Cài đặt", theme: "Giao diện", lt: "Sáng", dk: "Tối", lang: "Ngôn ngữ", fs: "Cỡ chữ", ag: "Độ tuổi", close: "Đóng",
      fsDn: "Giảm cỡ chữ", fsUp: "Tăng cỡ chữ", kid: "Trẻ em", teen: "Người lớn" };
  function link(sel) { var a = d.querySelector(".ng-links a" + sel); return a ? a.getAttribute("href") : null; }
  var IC = { prog: ["#16a34a", '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'], hub: ["#2f80ed", '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>'], pay: ["#8b5cf6", '<path d="M12 3l2.2 5.3L20 9l-4.4 3.8L17 19l-5-3-5 3 1.4-6.2L4 9l5.8-.7z"/>'],
    faq: ["#f59e0b", '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><path d="M12 17.5h.01"/>'], fb: ["#ec4899", '<path d="M4 5h16v11H9l-5 4z"/>'],
    theme: ["#475569", '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'], lang: ["#10b981", '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'],
    fs: ["#0ea5e9", '<path d="M4 18l5-12 5 12M5.7 14h6.6M15 18l3-7 3 7M16 16h4"/>'], ag: ["#f97316", '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>'] };
  function row(label, val, fn, href, ic) {
    var r = d.createElement(href ? "a" : "button");
    r.className = "m-me-row"; if (href) r.href = href; else r.type = "button";
    var t = IC[ic];
    r.innerHTML = (t ? '<i class="m-me-i" style="background:' + t[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + t[1] + "</svg></i>" : "") + '<span class="m-me-l"></span>' + (val != null ? '<span class="m-me-v"></span>' : '<span class="m-me-c">›</span>');
    r.querySelector(".m-me-l").textContent = label; if (val != null) r.querySelector(".m-me-v").textContent = val;
    if (fn) r.addEventListener("click", function () { close(); setTimeout(fn, 60); });
    return r;
  }
  function click(sel) { return function () { var e = d.querySelector(sel); if (e) e.click(); }; }
  function buddy() {
    var it = d.querySelector('.pt-it[aria-checked="true"]'), im = d.querySelector("#ptBtn img"), r = d.createElement("button");
    r.type = "button"; r.className = "m-me-buddy";
    r.innerHTML = '<img alt="" width="44" height="44"><span><small></small><b></b></span><em></em>';
    r.querySelector("img").src = im ? im.src : "/ngoaingu/assets/mascot.svg";
    r.querySelector("small").textContent = L.buddy; r.querySelector("b").textContent = (it && it.textContent.replace(/\s+/g, " ").trim()) || "Mực Tí"; r.querySelector("em").textContent = L.change;
    r.setAttribute("aria-expanded", "false");
    r.addEventListener("click", function () { var g = r.nextElementSibling; var on = g.hidden; g.hidden = !on; r.setAttribute("aria-expanded", String(on)); });
    return r;
  }
  /* lưới chọn bạn đồng hành NGAY trong sheet (bộ chọn gốc #ptBtn nằm trong header đã ẩn ở mobile → bấm hộ nút gốc .pt-it rồi dựng lại sheet) */
  function buddyGrid() {
    var g = d.createElement("div"); g.className = "m-me-pt"; g.hidden = true; g.setAttribute("role", "radiogroup"); g.setAttribute("aria-label", L.buddy);
    [].forEach.call(d.querySelectorAll(".pt-pop .pt-it"), function (it) {
      var b = it.cloneNode(true); b.removeAttribute("id");
      b.addEventListener("click", function () { it.click(); var p = d.querySelector(".pt-pop"); if (p) p.hidden = true; setTimeout(open, 30); });
      g.appendChild(b);
    });
    return g;
  }
  function build() {
    box = d.createElement("div"); box.className = "m-me"; box.hidden = true;
    var sh = d.createElement("div"), sc = d.createElement("div"), body = d.createElement("div"), h = d.createElement("div"), x = d.createElement("button");
    sc.className = "m-me-scrim"; sh.className = "m-me-sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-label", L.me);
    h.className = "m-me-h"; var bn = d.querySelector(".top .brand"); h.innerHTML = "<b>" + L.me + "</b><small>" + ((bn && bn.getAttribute("aria-label")) || "Học Vui Ngoại Ngữ") + "</small>"; x.type = "button"; x.className = "m-me-x"; x.setAttribute("aria-label", L.close); x.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'; h.appendChild(x);
    body.className = "m-me-body";
    body.appendChild(buddy()); body.appendChild(buddyGrid());
    var g1 = d.createElement("div"); g1.className = "m-me-g";
    g1.appendChild(row(L.prog, null, function () { import("/ngoaingu/js/home/m-progress.js").then(function (m) { m.openProgress(); }); }, null, "prog"));
    var hub = link('[href$="/hoc/"]') || link('[href$="/learn/"]'), pay = link('[href*="goi-ai"]'), faq = link('[href*="#hoidap"]');
    if (hub) g1.appendChild(row(L.hub, null, null, hub, "hub"));
    if (pay) g1.appendChild(row(L.pay, null, null, pay, "pay"));
    if (faq) g1.appendChild(window.mMeSet ? row(L.faq, null, function () { mMeSet.faq(faq, L.faq); }, null, "faq") : row(L.faq, null, null, faq, "faq"));
    g1.appendChild(row(L.fb, null, click("#np-fb-btn"), null, "fb"));
    body.appendChild(g1);
    var t = d.createElement("p"); t.className = "m-me-t"; t.textContent = L.set; body.appendChild(t);
    var g2 = window.mMeSet ? window.mMeSet(L, IC, en) : d.createElement("div");   /* cài đặt đổi tại chỗ: js/m-me-set.js */
    body.appendChild(g2);
    var f = d.querySelector(".foot"), ft = d.createElement("div"); ft.className = "m-me-f";
    if (f) {
      var as = [].map.call(f.querySelectorAll(".flinks a"), function (a) { return '<a href="' + a.getAttribute("href") + '">' + a.textContent + "</a>"; }).filter(function (s) { return !/goi-ai/.test(s); });
      var cp = f.querySelector(".copy"), c = cp ? cp.cloneNode(true) : null; if (c && c.querySelector(".lang")) c.querySelector(".lang").remove();
      var ml = as.filter(function (s) { return /mailto:/.test(s); }), nv = as.filter(function (s) { return !/mailto:/.test(s); });
      ft.innerHTML = '<nav class="m-me-fl">' + nv.join("") + "</nav>" + (ml.length ? '<p class="m-me-mail">' + ml.join("") + "</p>" : "") +
        '<div class="m-me-end"><small>' + (c ? c.textContent.replace(/[\s·]+$/, "") : "") + "</small></div>";
      var bc = f.querySelector(".bct-foot"); if (bc) { var k = bc.cloneNode(true), im = k.querySelector("img"); if (im) im.loading = "eager"; ft.lastChild.appendChild(k); }
    }
    body.appendChild(ft);
    sh.append(h, body); box.append(sc, sh); d.body.appendChild(box);
    sc.addEventListener("click", close); x.addEventListener("click", close);
  }
  function open() { if (box) box.remove(); build(); box.hidden = false; de.classList.add("ng-sheet-open"); box.querySelector(".m-me-x").focus({ preventScroll: true }); }
  function close() { if (!box || box.hidden) return; box.hidden = true; de.classList.remove("ng-sheet-open"); }
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  window.mMe = { open: open, close: close };
  /* phần Cài đặt ở tệp riêng; đổi ngôn ngữ/độ tuổi tải trang xong thì tự mở lại sheet */
  var sc = d.createElement("script"); sc.src = "/ngoaingu/js/m-me-set.js";
  sc.onload = function () { if (window.mMeSet.pending()) setTimeout(open, 400); };
  d.head.appendChild(sc);
})();
