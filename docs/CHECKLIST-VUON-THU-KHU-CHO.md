# Checklist nâng tầm Vườn Thú + Khu Chợ (theo docs/IDEAS-VUON-THU-KHU-CHO.md)
Quy ước: [x] xong · [ ] chưa. Xong mục nào tích mục đó.
## Vườn Thú (learn/vuon-thu)
- [x] Trứng bí ẩn + ấp bằng câu hỏi + thú con + sổ sưu tập + 3 bậc + tính cách
- [x] Nền chung: ví, kho câu hỏi, khung hỏi-đáp, nút "Nhà thú con"
- [x] Ghép hai thú ra loài lai (sổ lai 10 ô)
- [x] Thú lạc đường
- [x] Bếp thú · Tắm bọt · Giường kể chuyện
- [x] Quà mỗi ngày + chuỗi ngày + sự kiện theo mùa
- [ ] Kiểm Chrome, sw.js, privacy.html
## Khu Chợ (learn/khu-cho) — làm sau khi Vườn Thú xong
- [x] Xem mã hiện có, chốt thiết kế
- [x] Khách đa quốc tịch (Mỹ, Nhật, Pháp, Brazil, Úc + VIP đêm), phục vụ bằng tiếng Anh, tip + quà lưu niệm
- [x] Quán lên hạng (5 hạng), giờ cao điểm, quà ngày, phiên chợ đêm 18-22h, sự kiện mùa
- [ ] Kiểm Chrome, sw.js, privacy.html
- [x] Bếp pro Khu Chợ (79-recipes.js + 79-kitchen.js + css/51-kitchen.css): kéo thả nguyên liệu vào nồi/thớt, cắt (chạm thớt), nấu bấm giờ Start/Stop vùng xanh, công thức theo lớp (tier = lớp), 1–3 sao, món vào kho → khách nhận tip tươi (+3/món). sw v769. Còn: bếp thú Vườn Thú vẫn là hỏi-đáp đơn giản.
- [x] Lõi bếp dùng chung learn/js/kitchen-engine.js + learn/css/kitchen.css; bếp thú Vườn Thú (act-kitchen.js): trả lời 1 câu bài học để "mở tủ" mỗi bước, kéo thả/cắt/nấu bấm giờ, công thức tiếng Việt theo lớp.
## Làm game đủ phong phú để bé chơi hết bài + kiểm tra (2026-11-30)
- [x] 1. Kho câu hỏi lớn: learn/js/qbank.js nạp lười bộ sinh câu hỏi của bài kiểm tra (engine + lang) → sinh câu theo chủ đề; Vườn Thú (pool hoạt động) + Khu Chợ (cổng bếp, pop quiz) dùng
- [x] 2. Mở khoá theo học + kiểm tra: Vườn Thú trứng thưởng theo sao (xong=1, qua ≥3★=+1 trứng Hiếm, 5★=+1 trứng Huyền thoại); Khu Chợ công thức/khách mở theo số chủ đề xong + qua + 5★
- [x] 3. Biến thể: thêm công thức (sushi, cơm chiên, salad trái cây), truyện, quà ngày theo thứ
- [x] 4. Kiểm Chrome 6 cỡ + xem ảnh; sw.js
- Chi tiết: Qbank (learn/js/qbank.js) sinh ~14 câu/chủ đề; Vườn Thú: trứng #2 (qua ≥3★, Hiếm) + #3 (5★, Huyền thoại) hỏi câu SINH từ bộ kiểm tra, V.genFill/V.GEN; Khu Chợ: 77-quiz.js (cổng bếp + Pop quiz mỗi 3 khách), công thức 5→8 mở theo xong/qua/5★ (KC.recipesOpen), khách nước mở theo 2 chủ đề xong hoặc 1 bài qua, quà tuần ngày thứ 7, thêm 5 truyện. sw v774.
