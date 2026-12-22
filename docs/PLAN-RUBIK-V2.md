# PLAN — Rubik 3D v2 (xoay nhanh như khối thật, thư viện công thức, khoá học 4 cấp + bịt mắt)

Ngày: 2026-12-22 · User duyệt: "lên plan và làm done luôn, đừng hỏi lại" · Opus điều phối, Sonnet code (≤3 agent song song, tệp riêng).
Nền: v1 xong R0–R8 (docs/PLAN-RUBIK-3D.md, CHECKLIST-RUBIK-3D.md). Trang `landing/rubik/`.
Tuân: GAME_RULES.md, MOBILE-LAYOUT-RULES.md, MOBILE-STYLE-V3.md, MOBILE-AGENT-GATE.md, VUTRU-UI-IOS-RULES.md, luật tệp (JS/CSS ≤400 dòng, dòng ≤200 ký tự).

## 1. Vấn đề v1
- Kéo hàng giữa → xoay góc nhìn cả khối (logic chỉ có U D L R F B).
- Kéo trúng ô 3D chậm, không đạt 8–12 nước/giây như người chơi thật.
- Khoá học chỉ có cấp cơ bản (giải từng lớp).

## 2. Các pha
| Pha | Nội dung | Kiểm |
|---|---|---|
| V1 | Logic mở rộng: M E S, nước rộng (r u f l d b / Rw…), xoay khối x y z qua `applyMove` duy nhất; kéo hàng giữa = M/E/S; vuốt 2 ngón vùng trống = x/y/z (ghi lịch sử); bộ giải chuẩn hoá hướng khối trước khi giải rồi đổi lời giải về góc nhìn người chơi | check-rubik mở rộng (đồng nhất, M=R L' x' …), check-solver với khối đã xoay x/y/z/M |
| V2 | **Bàn phím hai ngón cái** (§3) + bàn phím thật máy tính kiểu cstimer + hàng đợi nước không chặn (nước trước tăng tốc kết thúc) + chế độ Tốc độ (~70 ms/nước, không spring, góc nhìn cố định) + đo TPS | độ trễ chạm→bắt đầu xoay ≤16 ms (đo bằng performance), 2 ngón bấm cùng lúc, ảnh sáng/tối fs1/fs4 |
| V3 | **Thư viện công thức** (trigger, F2L 41, OLL 57, PLL 21, mẫu đẹp; tìm + ★) → ▶ Chạy / Từng bước / Đặt ca / **Tự bấm theo** (phím kế tiếp sáng, sai rung đỏ, chấm TPS + độ chính xác, kỷ lục mỗi công thức) + ôn ngắt quãng (SRS) | check-algs: mọi công thức áp lên ca của nó ra đúng kết quả (OLL→mặt vàng xong, PLL→khối xong) |
| V4 | **Vuốt vùng**: vùng 3×3 phủ rộng quanh khối, chấp nhận lệch ±35°, không cần trúng ô; chọn chế độ điều khiển trong Cài đặt (Vuốt vùng / Kéo ô / Bàn phím) | thử touch giả lập đủ 18+ nước |
| V5 | **Khoá học 4 cấp**: Cơ bản (8 bài có sẵn) · Trung cấp (chữ thập đáy, F2L trực giác, OLL 2 bước 10, PLL 2 bước 6, động tác ngón tay) · Nâng cao (CFOP đủ, look-ahead, X-cross, nhập môn Roux/ZZ) · Cực khó (COLL, Winter Variation, kiểm soát cạnh, FMC). Mỗi ca: Nhận dạng → Tự bấm theo → áp vào khối xáo | check-lessons mở rộng mọi cấp |
| V6 | **Bịt mắt**: bảng chữ Speffz, nhớ bằng từ/câu chuyện tiếng Việt, Old Pochmann (cạnh T-perm, góc Y-perm biến thể), parity, M2/R2, nhập môn 3-style; chế độ luyện: ghi nhớ → khối xám → thực hiện, tách giờ ghi nhớ/thực hiện, màn luyện riêng phần ghi nhớ | check-bld: dò chu trình đúng, giải OP từ 200 scramble ra khối xong |
| V7 | **Phân tích lời giải** (ghi nước người chơi, tách pha CFOP: chữ thập/F2L/OLL/PLL, TPS từng pha, so tối ưu) + luyện chữ thập (so số nước tối ưu ≤8) + thử thách hằng ngày (scramble theo ngày) | kiểm tách pha trên lời giải mẫu |
| V8 | Cổng cuối: i18n vi/en cho chuỗi mới, check-contrast, check-mobile-layout --real --theme=both, fs1+fs4, gen-shell, ảnh trang Mới chụp lại, 2–3 trang SEO mới (OLL, PLL, bịt mắt) đúng sự thật; **không deploy tới khi user bảo** | cổng mục D |

Để sau (ghi rõ lý do): 2×2/4×4 (phải tổng quát hoá NxN toàn bộ logic + cảnh), khối Bluetooth (không có khối thật để thử, iOS không hỗ trợ Web Bluetooth), quét camera.

## 3. Bàn phím hai ngón cái (V2)
- Chia theo tay thật: tay phải R R' U F F'; tay trái L L' U' D D'. Ngón trỏ phải gạt U, trỏ trái gạt U' → U ở mép trên phải, U' mép trên trái.
- Phím hay dùng (R/R', L/L' ~60% nước CFOP) ngay dưới chỗ ngón cái nghỉ; B B' E S ở lớp Shift (giữ Shift: R→r).
- Mũi tên trên phím chỉ đúng hướng lớp chạy trên màn hình; phím tô theo màu tâm mặt (đọc bộ màu RB.themes).
- Ghi nhận ở `pointerdown`, mỗi phím nhận chạm riêng (multi-touch), rung nhẹ; bấm cùng phím 2 lần liền → băng gộp R2; phím [2] ở giữa.
- Cột giữa: M M' x y [2] [↶]. Tuỳ chọn: thuận tay trái (lật gương), đổi chỗ phím, cỡ S/M/L. Phím ≥44px; chật thì đưa sang lớp Shift, không thu nhỏ.
- Khi mở bàn phím: thanh tab tạm ẩn (ngoại lệ có chủ đích), nút ← thoát. Khối ~45% chiều cao.
```
┌──────────────────────────────┐
│ ←  (R U R' U')   3.10s · 9TPS│
│          [ KHỐI 3D ]         │
│ ┌U'←┐                  ┌→U ┐ │
│ ┌L'↑┐ ┌D ┐  [M][2]  ┌F ┐┌R ↑┐│
│ └L ↓┘ └D'┘  [x][↶]  └F'┘└R'↓┘│
└──────────────────────────────┘
```
- Máy tính: phím thật kiểu cstimer (J/F=U/U', I/K=R/R', D/E=L'/L, H/G=F/F', S/L=D/D', ;=y, A=y', T/Y=x, …), có hình gợi ý.

## 4. Tệp dự kiến (mỗi tệp 1 việc)
js: rb-moves-ext (nếu rb-state quá dài) · rb-keypad.js · rb-keymap.js (máy tính) · rb-speed.js (TPS, chế độ Tốc độ) · rb-swipe-zones.js · rb-algs.js + data/algs.json (sinh bằng scripts/rubik/build-algs.js) · rb-alg-drill.js (Tự bấm theo) · rb-srs.js · rb-course.js (cấp 2–4) · rb-recog.js · rb-bld.js + rb-bld-trainer.js · rb-analyze.js · rb-daily.js. css: rb-keypad.css, rb-algs.css, rb-course.css, rb-bld.css, rb-analyze.css.
scripts/rubik: check-algs.js, check-bld.js, check-analyze.js.
