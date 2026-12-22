# CHECKLIST — Khám Phá Titanic (plan: PLAN-KHAM-PHA-TITANIC.md)

Trạng thái: T0 xong 2026-12-22 (nhánh titanic, chưa commit); user bảo làm lần lượt theo plan. Xong mục nào tích mục đó.

- [x] T0 Khung trang, tab bar iOS, bản đồ tàu, places.json, timeline.json, trang nguon/
- [x] T1 Ngoại thất 3D: thân tàu, 4 ống khói, xuồng, biển + trời ngày/hoàng hôn/đêm (§4.4) — dùng mô hình Horizon CC-BY đã giảm (models/*.glb), tàu thủ tục làm dự phòng; còn: ống khói 37m so ~20m chưa kiểm nguồn, ghi chú nguon/index.html, băng chìm dưới nước, ẩn trăng ở Đêm định mệnh
- [x] T2b Đèn điện 1912 ngày/đêm trong nội thất, nhìn ra cửa sổ thấy trời đúng giờ (§4.4)
- [x] T2 Nội thất hạng nhất + đi bộ — xong 6 khu (cầu thang lớn, phòng ăn, tiếp khách, hút thuốc, B-52, đài chỉ huy); gym/bể bơi/à la carte… đang T3a. Lỗi nhỏ: khối đỏ sẫm che góc dưới trong suite B-52 (spawn), joystick hiện trên desktop, bóng người thô
- [x] T3 (34 khu, 2026-12-22; chưa đi tay thử va chạm từng khu) Đài chỉ huy, Marconi, boong thuyền, hạng nhì/ba, nồi hơi, khoang máy, bếp, hầm hàng (đủ §5.1)
- [x] T4 Phim mở đầu 87 s (7 cảnh) + hải trình, tảng băng (2026-12-22; còn: sao chưa đối chiếu vt-ephem, bến cảng thô)
- [x] T5 Đêm định mệnh: mốc 23:39 → 04:00, nước tràn khoang, gãy, chìm, Carpathia (2026-12-22; mô phỏng minh hoạ; còn: xuồng còn trên giá, nội thất không trượt, thẻ điện ảnh đè thông báo)
- [x] T6 Xác tàu 2026 + so sánh 1912/2026 (lặn, ROV, ảnh, so sánh 4 điểm; còn: âm thanh T7, tinh chỉnh hình xác đuôi)
- [x] T7 Âm thanh, lời tường thuật (136 mp3 vi+en đã sinh, 3,3MB), i18n, nội dung nhạy cảm (2026-12-22; chưa nghe duyệt bằng tai; hook lặn đang nối)
- [x] T8 Liên kết trang chủ/menu, SEO (11 trang + sitemap), offline, hiệu năng, trang Mới (2026-12-22; cổng mobile mục D còn 5 lỗi giao agent js/css: xem STATE-KHAM-PHA-TITANIC.md; chưa deploy/bump sw)
- [x] Mọi nguồn ảnh/âm thanh/mô hình ghi trong img/NGUON.md + trang nguon/ (QA 2026-12-22: mọi tệp img/models/lib có dòng nguồn + giấy phép; không còn tài sản Poliigon/phim 1997/Honor and Glory)
- [x] QA tổng thể trước commit (2026-12-22): e2e mọi cặp chế độ, cổng mobile 17 tổ hợp, check-data/i18n/sitemap ✓. Còn: cắt dòng >200 ký tự (210 dòng/70 tệp), nghe duyệt giọng bằng tai, thử máy thật iPhone, mục "Việc còn lại" trong STATE
