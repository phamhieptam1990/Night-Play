/* Chuỗi giao diện + nhãn (vi/en) cho trang tĩnh SEO Khám Phá Đại Dương (scripts/daiduong/build-seo.js).
   Nội dung loài/vùng lấy từ landing/dai-duong/data/*.json; ở đây chỉ có nhãn, mẫu câu và bản dịch en của các ghi chú kỷ lục có trong json (không thêm số liệu mới). */
"use strict";
module.exports = {
  S: {
    vi: { home: "Khám Phá Đại Dương", cta: "Lặn tới đây", ctaSub: "Lặn 3D ngay trên trình duyệt, miễn phí, không cần cài đặt.", bandT: "Lặn từ mặt biển xuống rãnh Mariana",
      data: "Số liệu", facts: "Điều thú vị", zoneAbout: "Vùng này", species: "Sinh vật gặp ở vùng này", modelH: "Mô hình 3D", more: "Các trang khác", all: "Tất cả vùng và loài", zones: "Năm vùng biển",
      species_: "Loài nổi bật", upd: "Cập nhật", legend: "Về số liệu", legendT: "Độ sâu và kích thước là khoảng ghi nhận hoặc thường gặp, có ước tính ghi rõ. Nhiệt độ và áp suất theo vùng là ước tính tham khảo. Hạng bảo tồn là hạng toàn cầu theo IUCN (qua GBIF). Cảnh 3D là dựng minh hoạ.",
      depth: "Độ sâu", size: "Kích thước", diet: "Thức ăn", habitat: "Nơi sống", iucn: "Hạng IUCN", zone: "Vùng", sci: "Tên khoa học", temp: "Nhiệt độ (ước tính)", press: "Áp suất (ước tính)", light: "Ánh sáng", range: "Khoảng độ sâu",
      record: "Kỷ lục ghi nhận", est: "ước tính", sw: "English", nameWord: "Khám Phá Đại Dương", lic: "giấy phép", by: "tác giả", atm: "atm", wingspan: "sải cánh", len: "dài", mass: "nặng", hubT: "Khám Phá Đại Dương: vùng biển và sinh vật" },
    en: { home: "Explore the Ocean", cta: "Dive here", ctaSub: "Dive in 3D in your browser, free, nothing to install.", bandT: "Dive from the surface to the Mariana Trench",
      data: "Key figures", facts: "Did you know", zoneAbout: "About this zone", species: "Animals met in this zone", modelH: "3D model", more: "More pages", all: "All zones and animals", zones: "The five ocean zones",
      species_: "Featured animals", upd: "Updated", legend: "About the figures", legendT: "Depths and sizes are recorded or typical ranges, with estimates marked. Temperature and pressure per zone are reference estimates. Conservation status is the global IUCN category (via GBIF). The 3D scene is an illustration.",
      depth: "Depth", size: "Size", diet: "Diet", habitat: "Habitat", iucn: "IUCN status", zone: "Zone", sci: "Scientific name", temp: "Temperature (estimate)", press: "Pressure (estimate)", light: "Light", range: "Depth range",
      record: "Recorded record", est: "estimate", sw: "Tiếng Việt", nameWord: "Explore the Ocean", lic: "licence", by: "by", atm: "atm", wingspan: "wingspan", len: "length", mass: "mass", hubT: "Explore the Ocean: zones and animals" },
  },
  iucn: {
    vi: { LC: "Ít quan ngại (LC)", NT: "Sắp bị đe doạ (NT)", VU: "Sắp nguy cấp (VU)", EN: "Nguy cấp (EN)", CR: "Cực kỳ nguy cấp (CR)", DD: "Thiếu dữ liệu (DD)", NE: "Chưa đánh giá (NE)" },
    en: { LC: "Least Concern (LC)", NT: "Near Threatened (NT)", VU: "Vulnerable (VU)", EN: "Endangered (EN)", CR: "Critically Endangered (CR)", DD: "Data Deficient (DD)", NE: "Not Evaluated (NE)" },
  },
  /* bản dịch en cho giá trị kỷ lục dạng chữ có trong species.json (kyLuc.value là chuỗi tiếng Việt) */
  recordEn: { "muc-khong-lo": "First live photo in the wild 2004; first video July 2012 (Ogasawara Islands, Japan)" },
  hero: { sang: "hero-sang", "chang-vang": "hero-chang-vang" },   // vùng khác dùng hero-nua-dem
  og: { sang: "og", "chang-vang": "og-1000" },                    // vùng khác dùng og-3000
};
