/* Chuỗi giao diện + nhãn (vi/en) cho trang tĩnh SEO Khám Phá Rừng Xanh (scripts/rungxanh/build-seo.js).
   Nội dung loài/tầng/khu lấy từ landing/rung-xanh/data/*.json; ở đây chỉ có nhãn và mẫu câu (không thêm số liệu mới). */
"use strict";
module.exports = {
  S: {
    vi: { home: "Khám Phá Rừng Xanh", cta: "Vào rừng", ctaSub: "Leo từ thảm lá lên tầng vượt tán ngay trên trình duyệt, miễn phí, không cần cài đặt.", bandT: "Leo từ thảm lá mục lên tầng vượt tán",
      data: "Số liệu", facts: "Điều thú vị", species: "Loài gặp ở tầng này", modelH: "Mô hình 3D", more: "Các trang khác", layers: "Năm tầng rừng", parks: "Chín khu rừng",
      species_: "Loài nổi bật", upd: "Cập nhật", legend: "Về số liệu", legendT: "Độ cao từng tầng, kích thước và độ cao của loài là ước tính tham khảo, có ghi rõ. Ánh sáng nền rừng theo Mongabay. Hạng bảo tồn là hạng toàn cầu theo IUCN (qua GBIF). Cảnh 3D là dựng minh hoạ.",
      height: "Độ cao", size: "Kích thước", diet: "Thức ăn", habitat: "Nơi sống", iucn: "Hạng IUCN", layer: "Tầng rừng", sci: "Tên khoa học", light: "Ánh sáng", humid: "Độ ẩm", active: "Hoạt động", region: "Vùng", park: "Khu", lic: "giấy phép", by: "tác giả",
      wingspan: "sải cánh", illus: "Mô hình minh hoạ", hubT: "Khám Phá Rừng Xanh: tầng rừng, khu rừng và loài", parkSp: "Loài gặp ở khu này", otherSp: "Loài khác (chưa có trang riêng)", parkIntro: "Trong Khám Phá Rừng Xanh, khu này có", parkWord: "loài ghi trong dữ liệu" },
    en: { home: "Explore the Rainforest", cta: "Enter the forest", ctaSub: "Climb from the leaf litter to the emergent layer in your browser, free, nothing to install.", bandT: "Climb from the leaf litter to the emergent layer",
      data: "Key figures", facts: "Did you know", species: "Animals met in this layer", modelH: "3D model", more: "More pages", layers: "The five forest layers", parks: "The nine forests",
      species_: "Featured animals", upd: "Updated", legend: "About the figures", legendT: "Layer heights, sizes and heights of species are reference estimates, marked as such. Forest-floor light follows Mongabay. Conservation status is the global IUCN category (via GBIF). The 3D scene is an illustration.",
      height: "Height", size: "Size", diet: "Diet", habitat: "Habitat", iucn: "IUCN status", layer: "Forest layer", sci: "Scientific name", light: "Light", humid: "Humidity", active: "Active", region: "Region", park: "Place", lic: "licence", by: "by",
      wingspan: "wingspan", illus: "Illustrative model", hubT: "Explore the Rainforest: layers, forests and animals", parkSp: "Animals met in this forest", otherSp: "Other animals (no page yet)", parkIntro: "In Explore the Rainforest, this forest has", parkWord: "animals listed in the data" },
  },
  iucn: {
    vi: { LC: "Ít quan ngại (LC)", NT: "Sắp bị đe doạ (NT)", VU: "Sắp nguy cấp (VU)", EN: "Nguy cấp (EN)", CR: "Cực kỳ nguy cấp (CR)", DD: "Thiếu dữ liệu (DD)", NE: "Chưa đánh giá (NE)" },
    en: { LC: "Least Concern (LC)", NT: "Near Threatened (NT)", VU: "Vulnerable (VU)", EN: "Endangered (EN)", CR: "Critically Endangered (CR)", DD: "Data Deficient (DD)", NE: "Not Evaluated (NE)" },
  },
  active: { vi: { ngay: "Ban ngày", dem: "Ban đêm", "ca-hai": "Cả ngày lẫn đêm" }, en: { ngay: "Daytime", dem: "Night", "ca-hai": "Day and night" } },
  region: { vi: { vn: "Việt Nam", amazon: "Rừng Amazon", "chau-phi": "Rừng mưa châu Phi", taiga: "Rừng taiga phương Bắc" }, en: { vn: "Vietnam", amazon: "Amazon rainforest", "chau-phi": "African rainforest", taiga: "Northern taiga" } },
  hero: { "tham-la": "hero-tham-la", "tang-bui": "hero-tham-la", dem: "hero-dem" },   // còn lại dùng hero-tan
  og: { "tham-la": "og-tham-la", "tang-bui": "og-tham-la", dem: "og-dem" },               // còn lại dùng og
};
