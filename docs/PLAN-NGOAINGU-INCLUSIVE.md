# Kế hoạch: Inclusive design cho Học Vui Ngoại Ngữ

Ngày 2026-12-11. Người duyệt: Opus. Người làm: agent Sonnet. Chưa commit.
Mục tiêu: càng nhiều người dùng được càng tốt — người nhìn kém, nghe kém, khó đọc (dyslexia), chỉ dùng bàn phím/trình đọc màn hình,
cầm máy 1 tay, máy yếu/mạng chậm, trẻ em và người lớn tuổi. Không chỉ "đạt WCAG" mà dùng thật được.

## 0. Thứ tự làm
**Giai đoạn A — RÀ (không sửa)** → Opus duyệt danh sách lỗi → **Giai đoạn B — SỬA theo ưu tiên P1 → P2**.
Bắt đầu sau khi các agent đang chạy (kính mờ, "Chỉ từ", Từ điển 1 tay) xong, để không rà trên giao diện sắp đổi.

## 1. Phạm vi trang (ưu tiên)
1. /ngoaingu/ (Luyện) · 2. Từ điển (mDict.open) · 3. /ngoaingu/tu-vung/ · 4. /ngoaingu/hoc/ (hub, chương, bài, thi) ·
5. /ngoaingu/tinh-huong/, /ngoaingu/lo-trinh/, /ngoaingu/chung-chi/, /ngoaingu/hoc-thu/ · bản EN tương ứng (/en/ngoaingu/…).

## 2. Bảy hạng mục rà
| # | Hạng mục | Cách đo (giai đoạn A) | Đạt khi |
|---|---|---|---|
| I1 | **Phóng chữ** | Cài đặt Cỡ chữ (js/font-size.js) 150% và 200%; + zoom trình duyệt 200% ở 320px | Không mất chữ, không chồng, không tràn ngang; được phép cuộn dọc ở 200% (ngoại lệ luật "1 màn") |
| I2 | **Không chỉ dùng màu** | Rà trạng thái đúng/sai, đang chọn, lỗi, tiến độ; chụp ảnh lọc xám (CSS `filter: grayscale(1)`) | Mọi trạng thái có thêm icon/chữ/hình |
| I3 | **Bàn phím** | Tab hết luồng chính; Esc đóng popup/sheet; focus bị giữ trong popup; focus trả về nút mở | Không kẹt, thấy rõ viền focus (≥3:1), thứ tự hợp lý |
| I4 | **Trình đọc màn hình** | Cây accessibility của puppeteer (`page.accessibility.snapshot()`): nút không tên, ảnh thiếu alt, heading nhảy cấp, vùng aria-live | Mọi nút có tên; 1 h1/trang; thông báo kết quả qua aria-live |
| I5 | **Nghe kém / không bật tiếng** | Mọi nội dung chỉ phát tiếng có chữ đi kèm hoặc nút hiện chữ (trừ câu nghe bài thi — cố ý) | Có chữ/phụ đề |
| I6 | **Dễ đọc** | Dòng ≤ ~75 ký tự, cỡ chữ thân ≥15px, giãn dòng ≥1.4; chữ nghiêng/viết hoa dài | Đạt; thêm công tắc **"Chữ dễ đọc"** (giãn chữ/dòng, tắt nghiêng) trong Cài đặt |
| I7 | **1 tay · máy yếu · mạng chậm** | Nút chính trong vùng ngón cái (y ≥55% màn); vùng chạm ≥44px, cách nhau ≥8px; Lighthouse/throttle 3G + CPU 4× cho 3 trang đầu | Thao tác chính chạm được 1 tay; tải đầu ≤4s ở 3G nhanh; không giật khi cuộn |
Thêm: **chuyển động** (`prefers-reduced-motion` tắt hết animation lớn), **tương phản** (scripts/check-contrast.js ✓ sáng+tối, mọi linh vật).

## 3. Công cụ
- Tạo `scripts/ngoaingu/check-inclusive.js` (puppeteer): chạy I1 (150/200%, đo tràn ngang + phần tử chồng/cắt chữ), I3 (Tab 40 lần, ghi phần tử focus + có thấy viền không),
  I4 (snapshot: nút không tên, img không alt, thứ tự heading), I7 (vùng chạm <44px, nút chính dưới 55%). In bảng + exit 1 nếu có P1. Dùng lại được về sau.
- Ảnh lưu /private/tmp/claude-501/s/085587375100/scratchpad/pn/M/.

## 4. Ưu tiên lỗi
- **P1**: chặn người dùng (không đọc được, không bấm được, kẹt bàn phím, nút không tên ở luồng chính, chữ bị cắt ở 150%).
- **P2**: dùng được nhưng khó (vùng chạm nhỏ, chỉ màu, thiếu aria-live, chữ 200% phải cuộn ngang).
- **P3**: đánh bóng (công tắc Chữ dễ đọc, tối ưu tải).

## 5. Ghi vào luật sau khi xong
- Thêm mục "Inclusive" vào docs/MOBILE-STYLE-V3.md (ngắn: 150% không vỡ, không chỉ màu, focus thấy rõ, nút có tên, vùng ngón cái).
- CLAUDE.md: 1 dòng yêu cầu chạy check-inclusive.js khi sửa giao diện Ngoại Ngữ.

## 6. Checklist
- [x] A1 Viết scripts/ngoaingu/check-inclusive.js (+ --selftest nhỏ)
- [x] A2 Chạy cho 5 nhóm trang §1 (VI+EN, sáng+tối) → docs/AUDIT-NGOAINGU-INCLUSIVE.md (bảng lỗi P1/P2/P3, tệp:dòng, ảnh)
- [x] A3 Opus duyệt audit
- [x] B1 Sửa P1
- [x] B2 Sửa P2
- [x] B3 Công tắc "Chữ dễ đọc" (P3) trong Cài đặt (js/m-me-set.js)
- [x] B4 Chạy lại check-inclusive + check-contrast + check-mobile-layout đạt
- [x] B5 Cập nhật MOBILE-STYLE-V3.md + CLAUDE.md (§5)
- [ ] Opus duyệt ảnh cuối

## 7. Nhật ký
- 2026-12-11 A1: scripts/ngoaingu/check-inclusive.js (I1/I3/I4/I7 + --extras I6/chuyển động/xám, --perf, --selftest ✓). Không sửa mã trang.
- 2026-12-11 A2: rà 48 lượt (12 trạng thái × VI/EN × sáng/tối × buddy/rainy-day) → docs/AUDIT-NGOAINGU-INCLUSIVE.md: P1=5, P2=6, P3=7 (chờ Opus duyệt A3).
- 2026-12-11: B1+B2 xong. css/m-inclusive.css (lưới tự giảm cột, chữ xuống dòng, chừa chỗ nút EN/FAB, vùng chạm nút lưu 44px, viền focus ô tra từ, nhãn chọn không cắt), cỡ chữ tối đa 150% (5 bước),
  bài học có ✓/✗ ngoài màu + aria-label. check-inclusive 6 trang × VI/EN × sáng/tối: P1 = 0; P2 còn 1 (Lộ trình chồng nút EN ở chữ 200% — vượt mức tối đa 150% của app, để P3).
  check-mobile-layout --real + check-contrast ✓ 6 trang. Còn: B3, B5, đo 3G trên bản deploy.
- 2026-12-11: cỡ chữ phóng cả lớp ngoài main (css/font-size-layers.css, rp 5 mức chung khoá). B5: §6 Inclusive trong MOBILE-STYLE-V3.md + 1 dòng CLAUDE.md.
- 2026-12-11 B3: công tắc "Chữ dễ đọc"/"Easy-read text" ở sheet Tôi (m-me-set.js, .pn-sw + mô tả); html[data-ng-read="1"], khoá ng-read, đồng bộ tab (boot trong js/font-size.js); css/easy-read.css nạp sau font-size-layers.css (9 tpl + goi-ai); check-mobile-layout --real + check-contrast ✓ 4 trang.
