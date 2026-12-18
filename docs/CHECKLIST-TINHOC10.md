# Checklist: Tin học 10 tương tác (bám SGK Tin học 10 – Kết nối tri thức)

Plan đã duyệt 2026-12-18. Nguồn nội dung: bản OCR ngoài repo `~/Downloads/sgk-tin-hoc-10-ocr/` (KHÔNG commit, bản quyền NXB GDVN; chỉ dùng khung ý, viết lại lời, tự vẽ hình, ghi nguồn "theo SGK Tin học 10 – Kết nối tri thức").
Tóm tắt từng bài (do Haiku làm) nằm ở `docs/tinhoc10-notes/bNN.md` (ý chính, thuật ngữ, ví dụ, đáp án; diễn đạt lại, không chép nguyên văn).

Quyết định: trang riêng `/tinhoc10/` (thư mục `learn/tinhoc10/`); đối tượng lớp 10, linh vật chỉ làm người dẫn nhỏ; Python = mô phỏng tập con + trực quan từng bước (Pyodide để sau); có nút nghe giải thích.

## Đợt 0 – chuẩn bị
- [x] Duyệt plan, OCR 170 trang
- [x] Đọc MOBILE-AGENT-GATE / LAYOUT-RULES / STYLE-V3
- [x] Haiku tóm tắt bài 1, 4, 13 → docs/tinhoc10-notes/

## Đợt 1 – khung + 3 bài mẫu (B1, B4, B13)
- [x] Khung: Phòng Lab (6 vật thể) → bàn chủ đề → sân chơi nhiệm vụ, router hash, progress, fx; định dạng ở docs/TINHOC10-FORMAT.md (trang /ngoaingu/tin-hoc-10/, dùng lõi giao diện Ngoại Ngữ, 6 bạn theme riêng khóa th10-persona)
- [x] Widget: ống xử lý dữ liệu + thang đơn vị (B1), 8 công tắc bit + chia liên tiếp + cộng nhị phân (B4), ghép hình Path + ngôi sao (B13)
- [x] Cổng mobile (fs-squeeze, inclusive P1:0 P2:0, contrast, console) + ảnh 375×553 / 390×664 sáng-tối fs1-fs4 (check-active-contrast không áp dụng được: cố định trang Ngoại Ngữ)
- [ ] Opus duyệt ảnh, user xem bản mẫu

## Đợt 2 – Chủ đề 1 còn lại (B2,3,5,6,7) + Chủ đề 2 (B8–10) + Chủ đề 3 (B11)
## Đợt 3 – Chủ đề 4 đồ họa (B12, 14, 15)
## Đợt 4 – Trình Python mô phỏng + trực quan từng bước
## Đợt 5 – Bài 16–32 Python
## Đợt 6 – Chủ đề 6 (B33–34), câu hỏi ôn tập, SEO, deploy (commit+push+deploy, bump sw.js)

## Linh vật Tin học 10 (đợt linh vật)
- [x] Chốt bảng màu 6 bạn (docs/NGOAINGU-PERSONA-NEON.md §12) + dữ liệu `landing/ngoaingu/js/th10-personas.js`
- [x] Cyber Fox: SVG đứng cả thân + đầu + 4 dáng tĩnh, vật thể hero chip, token neon `#4cb2fa`, check-persona-diff ✓
- [x] 5 bạn còn lại (Lưới, Hộ Pháp, Hoạ Sĩ, Pi, La Bàn): SVG + 4 dáng + đầu + nền + vật thể hero + token; check-persona-diff ✓ sáng+tối, check-contrast ✓ (3 không kính: Bit/Hộ Pháp/La Bàn; 3 có kính: Lưới/Hoạ Sĩ/Pi)

## Việc còn lại của khung (ghi bởi agent dựng khung)
- [ ] Nút nghe giải thích đã gắn (nút loa chung, đọc câu của cáo); chưa kiểm giọng thật trên máy thật
- [ ] Thay icon Lab bằng vật thể hero isometric riêng (th-objects.js); th10-personas.js đã done cả 6 bạn
- [ ] Gợi ý 'Đổi sang bạn <tên>' khi vào bài của chủ đề khác; thử trên iPhone thật
- [ ] sw.js: KHÔNG sửa (shell.json tự gom tệp), chưa bump phiên bản

- [x] Phong cách pro (docs/TINHOC10-STYLE-PRO.md): tiêu đề hai tông, lưới lục giác, thẻ kính, trục nhiệm vụ dọc, màn mở đầu chia đôi
- [x] Chuyển động 3D nhẹ + công tắc Hiệu ứng (th-motion)
- [ ] Ô hero WebP thật cho từng bài; các thẻ thông tin lần lượt chạm để kích hoạt bộ phận widget (chưa làm)
