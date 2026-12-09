/* Vạch gradient mép trên của thẻ khi hover (giống "Ba ngôn ngữ, ba lộ trình": màu nhấn -> hồng, quét từ trái sang).
   Nhiều thẻ đã dùng ::before/::after cho việc khác nên chèn một phần tử <i class="cs-bar"> làm con đầu (định vị tuyệt đối, không ảnh hưởng bố cục).
   CSS: css/card-system.css. Thẻ dựng sau (JS) được xử lý lại bằng MutationObserver. Bỏ qua ng-lang/vc (đã có vạch riêng) và <details> (con thêm bị ẩn khi đóng). */
(function () {
  var SEL = ".ng-zone,.ng-chip,.ng-sit,.ng-plancard,.pl-card,.st-card,.vt-card,.vs-topic,.vcf-topic,.vcf-row,.vcf-lvcard,.ng-fbx,.ng-vf li,.steps li,.ng-perks li," +
    ".hm-card,.dl-card,.rt-card,.pk-today,.pk-remind,.cs-stat,.cs-lv,.cs-unit,.cs-lesson,.cs-cert,.vp-stat,.ng-vform";
  function mark(root) {
    var list = (root || document).querySelectorAll(SEL);
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.querySelector(":scope > .cs-bar")) continue;
      var b = document.createElement("i"); b.className = "cs-bar"; b.setAttribute("aria-hidden", "true");
      c.insertBefore(b, c.firstChild);
    }
  }
  var t = 0;
  function run() { clearTimeout(t); t = setTimeout(function () { mark(document); }, 80); }
  document.addEventListener("DOMContentLoaded", function () {
    mark(document);
    if (window.MutationObserver) new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
  });
})();
