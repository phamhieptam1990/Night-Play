/* Logo "Đã thông báo Bộ Công Thương" (online.gov.vn) cho chân trang các trang sinh tự động (Học Vui, Học Vui Ngoại Ngữ).
   Cùng liên kết/ảnh với chân trang chủ landing/index.html. l: "vi" | "en". Kiểu: lớp .bct-foot (CSS nằm ở từng trang). */
const URL = "https://online.gov.vn/nen-tang/b8cbe783-cdb4-45c1-ab08-80acf4fb7079";
const IMG = "https://fileserver.online.gov.vn/uploads/Resources/iconxacnhan/DaThongBao.png";
module.exports = (l) => {
  const alt = l === "en" ? "Notified to the Ministry of Industry and Trade" : "Đã thông báo Bộ Công Thương";
  return `<p class="bct-foot"><a href="${URL}" target="_blank" rel="noopener" title="${alt}"><img src="${IMG}" alt="${alt}" width="97" height="36" loading="lazy"></a></p>`;
};
