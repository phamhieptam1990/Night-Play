/* Chuỗi giao diện + nhãn (vi/en) cho trang tĩnh SEO Khám Phá Lòng Đất (scripts/longdat/build-seo.js).
   Nội dung loài/tầng/điểm gặp lấy từ landing/long-dat/data/*.json; ở đây chỉ có nhãn và mẫu câu (không thêm số liệu mới). */
"use strict";
module.exports = {
  S: {
    vi: { home: "Khám Phá Lòng Đất", cta: "Xuống khám phá", ctaSub: "Chui xuống hang sâu và lùi về quá khứ ngay trên trình duyệt, miễn phí, không cần cài đặt.", bandT: "Đào xuống lòng đất, lùi về quá khứ",
      data: "Số liệu", facts: "Điều thú vị", species: "Loài gặp ở tầng này", modelH: "Mô hình 3D", soundH: "Âm thanh", more: "Các trang khác", layers: "Bốn tầng lòng đất", areas: "Bảy điểm gặp",
      species_: "Loài nổi bật", upd: "Cập nhật", legend: "Về số liệu", est: "ước tính",
      legendT: "Độ sâu của loài là ước tính theo nơi sống khi có ghi chú; kỷ lục kèm năm và nguồn. Hoá thạch ghi niên đại theo nguồn (triệu năm trước) và là loài đã tuyệt chủng; độ sâu trên cột địa tầng chỉ để minh hoạ. Hạng bảo tồn là hạng toàn cầu theo IUCN (qua GBIF). Cảnh 3D là dựng minh hoạ.",
      depth: "Độ sâu", size: "Kích thước", wing: "Sải cánh", iucn: "Hạng IUCN", layer: "Tầng", sci: "Tên khoa học", temp: "Nhiệt độ", humid: "Độ ẩm", light: "Ánh sáng", active: "Hoạt động", region: "Vùng", species1: "Số loài",
      era: "Thời kỳ", when: "Niên đại", status: "Tình trạng", extinct: "Đã tuyệt chủng", ago: "trước", ma: "triệu năm", ka: "nghìn năm", dims: "Kích thước hang", dimH: "Cao", dimW: "Rộng", dimL: "Dài", dimY: "Năm ghi nhận",
      lic: "giấy phép", by: "tác giả", illus: "Mô hình minh hoạ", record: "Kỷ lục", yr: "năm", nest: "Tổ cắt ngang", hubT: "Khám Phá Lòng Đất: tầng đất, hang động và hoá thạch",
      areaSp: "Loài gặp ở điểm này", otherSp: "Loài khác (chưa có trang riêng)", areaIntro: "Trong Khám Phá Lòng Đất, điểm này có", areaWord: "loài ghi trong dữ liệu", zIntro: "Trong Khám Phá Lòng Đất, kéo thanh độ sâu tới tầng này để gặp",
      zoneKind: "Tầng", areaKind: "Điểm gặp", spWord: "loài", soundBy: "Âm thanh thật", rooms: "Các buồng trong tổ", soundsAmb: "Âm nền" },
    en: { home: "Explore the Underground", cta: "Dive in", ctaSub: "Dig into deep caves and travel back in time in your browser, free, nothing to install.", bandT: "Dig down, travel back in time",
      data: "Key figures", facts: "Did you know", species: "Animals met in this layer", modelH: "3D model", soundH: "Sound", more: "More pages", layers: "The four underground layers", areas: "The seven places to visit",
      species_: "Featured animals", upd: "Updated", legend: "About the figures", est: "estimate",
      legendT: "Species depths are habitat-based estimates where noted; records carry a year and a source. Fossils give ages from the sources (millions of years ago) and are extinct species; their depth on the strata column is only illustrative. Conservation status is the global IUCN category (via GBIF). The 3D scene is an illustration.",
      depth: "Depth", size: "Size", wing: "Wingspan", iucn: "IUCN status", layer: "Layer", sci: "Scientific name", temp: "Temperature", humid: "Humidity", light: "Light", active: "Active", region: "Region", species1: "Animals",
      era: "Period", when: "Age", status: "Status", extinct: "Extinct", ago: "ago", ma: "million years", ka: "thousand years", dims: "Cave size", dimH: "Height", dimW: "Width", dimL: "Length", dimY: "Year recorded",
      lic: "licence", by: "by", illus: "Illustrative model", record: "Record", yr: "year", nest: "Nest cross-section", hubT: "Explore the Underground: layers, caves and fossils",
      areaSp: "Animals met at this place", otherSp: "Other animals (no page yet)", areaIntro: "In Explore the Underground, this place has", areaWord: "animals listed in the data", zIntro: "In Explore the Underground, move the depth bar to this layer to meet",
      zoneKind: "Layer", areaKind: "Place", spWord: "animals", soundBy: "Real recording", rooms: "Chambers in the nest", soundsAmb: "Ambient sound" },
  },
  iucn: {
    vi: { LC: "Ít quan ngại (LC)", NT: "Sắp bị đe doạ (NT)", VU: "Sắp nguy cấp (VU)", EN: "Nguy cấp (EN)", CR: "Cực kỳ nguy cấp (CR)", DD: "Thiếu dữ liệu (DD)", NE: "Chưa đánh giá (NE)" },
    en: { LC: "Least Concern (LC)", NT: "Near Threatened (NT)", VU: "Vulnerable (VU)", EN: "Endangered (EN)", CR: "Critically Endangered (CR)", DD: "Data Deficient (DD)", NE: "Not Evaluated (NE)" },
  },
  active: { vi: { ngay: "Ban ngày", "chang-vang": "Chạng vạng", dem: "Ban đêm", "quanh-nam": "Quanh năm", "khong-ro": "Không rõ" }, en: { ngay: "Daytime", "chang-vang": "Dusk", dem: "Night", "quanh-nam": "All year", "khong-ro": "Unknown" } },
  region: { vi: { vn: "Việt Nam", "chau-my": "châu Mỹ", "toan-cau": "Toàn cầu", "chau-au": "châu Âu", "bac-ban-cau": "Bắc bán cầu" }, en: { vn: "Vietnam", "chau-my": "the Americas", "toan-cau": "Worldwide", "chau-au": "Europe", "bac-ban-cau": "Northern Hemisphere" } },
  hero: { "hang-nong": "hero-nong", "hang-sau": "hero-sau", "nuoc-ngam": "hero-sau", "hoa-thach": "hero-hoa-thach", to: "hero-to" },
  og: { "hang-nong": "og", "hang-sau": "og", "nuoc-ngam": "og", "hoa-thach": "og-hoa-thach", to: "og-to" },
};
