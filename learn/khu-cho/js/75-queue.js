/* HOẠT CẢNH khách vào quán ngay trong cảnh chợ: trước sạp 1 có hàng khách (số khách = hạng quán, tối đa 3) từ các nước đã mở, lần lượt bước vào sạp rồi lại ra hàng; chạm sạp vẫn mở như cũ. */
(function () {
  "use strict";
  const A = "../quan-kem/art/g1/khach-";
  KC.queue = () => {
    const shop = document.querySelector('.shop[data-i="0"]'); if (!shop || !shop.classList.contains("open")) return;
    const n = Math.min(KC.shopLv(), 3), ns = KC.nations(), box = document.createElement("span"); box.className = "qline"; box.setAttribute("aria-hidden", "true");
    for (let i = 0; i < n; i++) { const nt = ns[(i + new Date().getDate()) % ns.length], c = document.createElement("span"); c.className = "qc"; c.style.cssText = "--i:" + i + ";--dl:" + (-i * 3.2) + "s";
      c.innerHTML = '<img alt="" style="filter:' + KC.tint(nt.id) + '" src="' + A + nt.pet + '-cho.svg">' + KC.garb(nt.id) + '<i>' + nt.flag + "</i>"; box.appendChild(c); }
    shop.appendChild(box);
  };
})();
