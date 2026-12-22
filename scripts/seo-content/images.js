/* Ảnh minh hoạ từng bài: chụp thật bằng puppeteer từ trang có thật (landing/lp/img/articles/*.webp, 1200x750), chỉ tính năng có thật. */
"use strict";
const I = {
  "ai-speak": "Màn hình chọn giáo viên AI trong Học Vui Ngoại Ngữ, giao diện tối",
  vocab: "Trang tra từ vựng Học Vui Ngoại Ngữ: tra từ, chủ đề và số từ tiếng Anh, Nhật, Hàn",
  lotrinh: "Trang lộ trình Học Vui Ngoại Ngữ: chuỗi 7 ngày và 30 ngày, mỗi ngày làm 5 bước ngắn",
  nghe: "Trang luyện nghe Học Vui Ngoại Ngữ: bài nghe hội thoại ngắn theo cấp A1 đến B2",
  tinhhuong: "Kho tình huống Học Vui Ngoại Ngữ: các tình huống đời thực để nhập vai và luyện nói",
  ngoaingu: "Trang chủ Học Vui Ngoại Ngữ trên giao diện tối",
  popplay: "Màn hình chọn game của Pop Play: các game ngắn cho bé, không quảng cáo",
};
const BY = {
  "tu-vung-jlpt-topik-theo-cap": ["vocab", "Ngoại Ngữ"],
  "luyen-noi-ngoai-ngu-voi-giao-vien-ai": ["tinhhuong", "Ngoại Ngữ"],
  "game-ngan-khong-quang-cao-cho-be": ["popplay", "Game cho bé"],
  "website-hoc-tieng-anh-mien-phi": ["ngoaingu", "Ngoại Ngữ"],
  "luyen-nghe-tieng-anh-online": ["nghe", "Ngoại Ngữ"],
  "luyen-phat-am-tieng-anh": ["ai-speak", "Ngoại Ngữ"],
  "hoc-tieng-nhat-mien-phi-cho-nguoi-moi": ["lotrinh", "Ngoại Ngữ"],
  "hoc-tieng-han-online-mien-phi": ["vocab", "Ngoại Ngữ"],
};
module.exports = (slug) => { const [k, cat] = BY[slug] || ["ngoaingu", "Ngoại Ngữ"]; return { src: "/lp/img/articles/" + k + ".webp", alt: I[k], cat, w: 1200, h: 750 }; };
