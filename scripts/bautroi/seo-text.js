/* Chuỗi giao diện + nhãn (vi/en) cho trang tĩnh SEO Khám Phá Bầu Trời (scripts/bautroi/build-seo.js).
   Nội dung loài/tầng/khu lấy từ landing/bau-troi/data/*.json; ở đây chỉ có nhãn và mẫu câu (không thêm số liệu mới). */
"use strict";
module.exports = {
  S: {
    vi: { home: "Khám Phá Bầu Trời", cta: "Bay lên", ctaSub: "Bay từ ngọn cỏ lên 11.300 m ngay trên trình duyệt, miễn phí, không cần cài đặt.", bandT: "Bay từ ngọn cỏ lên tầng kỷ lục",
      data: "Số liệu", facts: "Điều thú vị", species: "Loài gặp ở tầng này", modelH: "Mô hình 3D", more: "Các trang khác", layers: "Năm tầng trời", parks: "Sáu khu quan sát",
      species_: "Loài nổi bật", upd: "Cập nhật", legend: "Về số liệu", legendT: "Độ cao của loài là ước tính theo tập tính khi có ghi chú; kỷ lục kèm năm và nguồn. Nhiệt độ, áp suất, oxy theo khí quyển chuẩn ISA (NASA Glenn), thời tiết thực tế khác. Hạng bảo tồn là hạng toàn cầu theo IUCN (qua GBIF). Cảnh 3D là dựng minh hoạ.",
      height: "Độ cao", size: "Kích thước", wing: "Sải cánh", habitat: "Nơi sống", diet: "Thức ăn", iucn: "Hạng IUCN", layer: "Tầng trời", sci: "Tên khoa học", temp: "Nhiệt độ", press: "Áp suất", oxy: "Oxy", active: "Hoạt động", region: "Vùng", flight: "Kiểu bay", species1: "Số loài",
      lic: "giấy phép", by: "tác giả", illus: "Mô hình minh hoạ", est: "ước tính", record: "Kỷ lục", disputed: "Con số này chưa thống nhất", migr: "Di cư", hubT: "Khám Phá Bầu Trời: tầng trời, khu quan sát và loài",
      parkSp: "Loài gặp ở khu này", otherSp: "Loài khác (chưa có trang riêng)", parkIntro: "Trong Khám Phá Bầu Trời, khu này có", parkWord: "loài ghi trong dữ liệu", noYear: "nguồn không ghi năm", yr: "năm", zIntro: "Trong Khám Phá Bầu Trời, kéo thanh độ cao tới tầng này để gặp" },
    en: { home: "Explore the Sky", cta: "Fly up", ctaSub: "Fly from the grass tips up to 11,300 m in your browser, free, nothing to install.", bandT: "Fly from the grass tips to the record layer",
      data: "Key figures", facts: "Did you know", species: "Animals met in this layer", modelH: "3D model", more: "More pages", layers: "The five layers of sky", parks: "The six viewing areas",
      species_: "Featured animals", upd: "Updated", legend: "About the figures", legendT: "Species altitudes are behaviour-based estimates where noted; records carry a year and a source. Temperature, pressure and oxygen follow the ISA standard atmosphere (NASA Glenn); real weather differs. Conservation status is the global IUCN category (via GBIF). The 3D scene is an illustration.",
      height: "Altitude", size: "Size", wing: "Wingspan", habitat: "Habitat", diet: "Diet", iucn: "IUCN status", layer: "Sky layer", sci: "Scientific name", temp: "Temperature", press: "Pressure", oxy: "Oxygen", active: "Active", region: "Region", flight: "Flight style", species1: "Animals",
      lic: "licence", by: "by", illus: "Illustrative model", est: "estimate", record: "Record", disputed: "This figure is disputed", migr: "Migration", hubT: "Explore the Sky: layers, viewing areas and animals",
      parkSp: "Animals met in this area", otherSp: "Other animals (no page yet)", parkIntro: "In Explore the Sky, this area has", parkWord: "animals listed in the data", noYear: "the source gives no year", yr: "year", zIntro: "In Explore the Sky, move the altitude bar to this layer to meet" },
  },
  iucn: {
    vi: { LC: "Ít quan ngại (LC)", NT: "Sắp bị đe doạ (NT)", VU: "Sắp nguy cấp (VU)", EN: "Nguy cấp (EN)", CR: "Cực kỳ nguy cấp (CR)", DD: "Thiếu dữ liệu (DD)", NE: "Chưa đánh giá (NE)" },
    en: { LC: "Least Concern (LC)", NT: "Near Threatened (NT)", VU: "Vulnerable (VU)", EN: "Endangered (EN)", CR: "Critically Endangered (CR)", DD: "Data Deficient (DD)", NE: "Not Evaluated (NE)" },
  },
  active: { vi: { ngay: "Ban ngày", "chang-vang": "Chạng vạng", dem: "Ban đêm" }, en: { ngay: "Daytime", "chang-vang": "Dusk", dem: "Night" } },
  region: { vi: { vn: "Việt Nam", "chau-my": "châu Mỹ", "toan-cau": "Toàn cầu", "chau-au": "châu Âu", cuc: "Vùng cực", "chau-a": "châu Á", "chau-phi": "châu Phi" },
    en: { vn: "Vietnam", "chau-my": "the Americas", "toan-cau": "Worldwide", "chau-au": "Europe", cuc: "Polar regions", "chau-a": "Asia", "chau-phi": "Africa" } },
  flight: { vi: { "vo-canh": "Vỗ cánh", luon: "Lượn", "lo-lung": "Lơ lửng", luot: "Lướt (không vỗ cánh)", "bo-nhao": "Bổ nhào" }, en: { "vo-canh": "Flapping", luon: "Soaring", "lo-lung": "Hovering", luot: "Gliding (no flapping)", "bo-nhao": "Stooping (diving)" } },
  hero: { "sat-dat": "hero-trung", thap: "hero-trung", trung: "hero-trung", cao: "hero-cao", "ky-luc": "hero-cao", khu: "hero-bay" },
  og: { "sat-dat": "og", thap: "og", trung: "og", cao: "og-cao", "ky-luc": "og-cao", khu: "og-bay" },
};
