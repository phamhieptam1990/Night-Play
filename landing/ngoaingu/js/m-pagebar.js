/* Thanh trang mobile (mục 12): thay header chung (≤600px). Trái: [← cho trang con] + TÊN TRANG 20/700; phải: trang chủ có 🔥⚡ (đồng bộ từ .ng-pill của khung luyện). Chèn đầu <body>; CSS: css/m-pagebar.css.
   Trang Học thử (màn gọi) không có thanh. Tên theo đoạn cuối của đường dẫn (VI/EN). */
(function () {
  var d = document, P = location.pathname, en = /^\/en\//.test(P) || d.body.getAttribute("data-lang") === "en" || /[?&]lang=en/.test(location.search);
  var seg = P.replace(/\/+$/, "").split("/").pop(), home = /^\/(en\/)?ngoaingu$/.test(P.replace(/\/+$/, ""));
  var VI = { "tinh-huong": "Tình huống", "lo-trinh": "Lộ trình", "tu-vung": "Từ vựng", hoc: "Trung tâm", "goi-ai": "Gói AI", "chung-chi": "Chứng chỉ", "sap-ra-mat": "Sắp ra mắt", "nguon-du-lieu": "Nguồn dữ liệu", "cong-cu": "Công cụ" };
  var EN = { situations: "Situations", plans: "Plans", vocab: "Vocabulary", learn: "Learn", "goi-ai": "AI plan", certificate: "Certificate", "coming-soon": "Coming soon", sources: "Sources", tools: "Tools" };
  var SUB = { "goi-ai": 1, "chung-chi": 1, "nguon-du-lieu": 1, "cong-cu": 1, tools: 1, "sap-ra-mat": 1, certificate: 1, sources: 1, "coming-soon": 1 };
  var title = home ? (en ? "Practice" : "Luyện") : (en ? EN[seg] || VI[seg] : VI[seg] || EN[seg]);
  if (!title || /^(hoc-cung-ai|learn-with-ai)$/.test(seg)) return;
  function build() {
    if (d.querySelector(".m-pagebar")) return;
    var bar = d.createElement("div"), root = en ? "/en/ngoaingu/" : "/ngoaingu/";
    bar.className = "m-pagebar";
    if (SUB[seg]) {
      var a = d.createElement("a"); a.className = "m-pagebar-back"; a.href = root; a.setAttribute("aria-label", en ? "Back" : "Quay lại");
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
      a.addEventListener("click", function (e) { var ref = d.referrer; if (history.length > 1 && ref && ref.indexOf(location.origin) === 0) { e.preventDefault(); history.back(); } });
      bar.appendChild(a);
    }
    var h = d.createElement("p"); h.className = "m-pagebar-t"; h.textContent = title; bar.appendChild(h);
    d.body.insertBefore(bar, d.body.firstChild);
    if (home) pill(bar);
  }
  /* 🔥⚡ của trang chủ: bản sao trên thanh trang, đồng bộ với .ng-pill (khung luyện vẽ lại thì cập nhật) */
  function pill(bar) {
    var box = d.createElement("div"); box.className = "m-pagebar-r"; bar.appendChild(box);
    var sync = function () { var o = d.querySelector("#hoc .ng-pill"); if (o) { box.innerHTML = o.innerHTML; box.setAttribute("aria-label", o.getAttribute("aria-label") || ""); box.setAttribute("role", "img"); } };
    sync();
    var z = d.getElementById("hoc");
    if (z) new MutationObserver(sync).observe(z, { subtree: true, childList: true, characterData: true });
    else addEventListener("load", sync);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", build); else build();
})();
