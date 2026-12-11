# Kế hoạch: Từ điển dùng được bằng 1 tay (mobile ≤600px)

Ngày 2026-12-11. Người duyệt: Opus. Người làm: agent Sonnet. Chưa commit.
Lời người dùng: "page từ điển mình vẫn chưa ưng … ý là 1 tay là không dùng được".

## 1. Hiện trạng (ảnh 375×553)
- Ô tìm + ‹ đóng + 🎤 + 🔍 + 🌐 đều ở **mép trên** → ngón cái không với tới khi cầm 1 tay.
- Gợi ý xổ **xuống** từ trên; **từ khớp đúng ("apple") nằm cuối**, các từ dài hơn (applesauce…) lên đầu.
- Nửa dưới màn (vùng ngón cái) trống.
- Mở từ: nút ♥ 🔊 ở góc trên phải thẻ; bộ đếm ‹ 1/N › dưới thẻ.

## 2. Nguyên tắc vùng ngón cái
Chia màn 375×553: **dưới 45% = dễ chạm**, giữa = tạm, **trên 25% = khó**. Mọi thao tác hay dùng (gõ, đóng, đổi ngôn ngữ, nghe, lưu, chuyển kết quả) phải nằm ở dưới. Phần trên chỉ để **đọc**.

## 3. Thiết kế mới
### 3.1 Thanh tìm đáy (dock)
- Ô tìm chuyển xuống **đáy màn**, cố định, cách đáy 12px + safe-area. Hàng: `‹` (đóng, 44px) · ô nhập · 🎤 · 🌐 (lọc ngôn ngữ, mở tấm chọn như js/m-vocab-filter.js).
- Khi bàn phím bật: dùng `visualViewport` (resize/scroll) để thanh nằm **ngay trên bàn phím**, không bị che, không nhảy.
- Bỏ thanh trên (m-fs-bar) của màn Từ điển; nút nổi "‹" trên cùng (m-bar-peek) không dùng ở màn này (đóng đã ở đáy).
### 3.2 Gợi ý mọc lên
- Danh sách gợi ý **mọc từ thanh đáy lên trên**; mục **khớp nhất nằm sát thanh** (gần ngón cái nhất).
- Xếp hạng: khớp đúng > bắt đầu bằng > chứa; cùng hạng thì từ ngắn/phổ biến trước. (Sửa thứ tự trong js/vocab/vocab-search.js nếu đó là nơi xếp.)
- Mỗi dòng ≥48px; tối đa 5 dòng, hơn thì cuộn trong khung.
### 3.3 Màn trống (chưa gõ)
- Phía trên: linh vật + 1 câu ngắn (đọc). Sát trên thanh đáy: **chip "Tra gần đây"** (≤6, từ localStorage) và "Từ của ngày" — bấm là tra.
### 3.4 Thẻ kết quả
- Thẻ đọc ở trên/giữa (giữ thẻ hiện có, css/m-dict-card-v3.css).
- **Hàng thao tác ở đáy, ngay trên thanh tìm**: 🔊 (to, chính) · ♥ Lưu · ‹ › chuyển kết quả + "1/N". Nút 🔊/♥ trên đầu thẻ ẩn ở màn này (tránh 2 chỗ).
- **Vuốt trái/phải** trên thẻ = chuyển kết quả (đã có băng cuộn ngang; đảm bảo bật).
- 4 ô Cách viết / Luyện nói / Ví dụ / Người thật giữ trong thẻ (vùng giữa, chấp nhận).
### 3.5 Đóng
- `‹` ở thanh đáy + **vuốt xuống từ mép trên thẻ** hoặc nút Back của máy (history) đều đóng.

## 4. Phạm vi tệp
- js/m-dict-fs.js (màn Từ điển nổi, mDict.open), js/vocab/fs-detail.js (tra trong trang Từ vựng), js/vocab/vocab-search.js (gợi ý), js/vocab/deck-pager.js (bộ đếm).
- Tệp mới: `js/m-dict-dock.js` + `css/m-dict-dock.css` (≤400 dòng, dòng ≤~200 ký tự). Nạp cùng chỗ nạp m-dict-fs (mảng CSS trong m-dict-fs.js / build hooks).
- **Không sửa**: js/vocab/vocab-results.js và css/m-compact-list.css (agent khác đang thêm chế độ "Chỉ từ"); css/pn-glass.css, course-theme.css, m-plan-v3.css, m-flat-p4.css (agent khác đang làm kính mờ). Cần đụng thì ghi lại trong báo cáo để Opus gộp.
- Áp cho cả Từ điển mở từ nút nổi (mọi trang) và ô tìm trang Từ vựng (/ngoaingu/tu-vung/, /en/ngoaingu/vocab/).

## 5. Không được
- Không đổi logic tra/lưu/nghe. Desktop (>600px) giữ nguyên.
- Không để 2 nút cùng việc trên màn. Không để bàn phím che ô nhập.

## 6. Kiểm tra
- Ảnh 375×553 + 390×664, sáng/tối, 2 linh vật: trống, đang gõ (gợi ý), 1 kết quả, nhiều kết quả. Ảnh đang gõ: giả lập bàn phím bằng cách thu viewport còn ~300px cao.
- Đo: mọi nút thao tác chính có tâm ở **y ≥ 55% chiều cao màn** (in số đo ra báo cáo).
- `node scripts/check-mobile-layout.js --real <url>` + `node scripts/check-contrast.js <url>` đạt ✓ (/ngoaingu/tu-vung/, /ngoaingu/).
- Bàn phím: Esc đóng, Tab đi đúng thứ tự, ↑/↓ chọn gợi ý.

## 7. Checklist
- [x] D1 Thanh tìm đáy + visualViewport
- [x] D2 Gợi ý mọc lên + xếp hạng khớp đúng trước
- [x] D3 Màn trống: tra gần đây + từ của ngày
- [x] D4 Hàng thao tác đáy (🔊 ♥ ‹ 1/N ›), ẩn nút trùng trên thẻ
- [x] D5 Vuốt chuyển kết quả, vuốt xuống / Back đóng
- [x] D6 Áp cho trang Từ vựng
- [x] D7 Ảnh + số đo vùng ngón cái + check đạt; ghi vào mục 8
- [ ] Opus duyệt ảnh

## 8. Nhật ký

### 2026-12-11 (Sonnet)
- Làm xong D1–D7 (Opus chưa duyệt ảnh). Tệp mới: js/m-dict-dock.js (119 dòng), css/m-dict-dock.css (86 dòng). Sửa: js/m-dict-fs.js, js/vocab/fs-detail.js, vocab-search.js (rankSug + ↑/↓ đảo khi danh sách mọc lên), deck-pager.js (tuỳ chọn mount), js/m-vocab-filter.js (window.mVFilter.attach).
- Theo góp ý reviewer: ‹ ngoài ô (44px), trong ô chỉ 1 nút 🎤/✕ 40px, 🌐 thành pill "🌐 Tất cả ▾" ở dòng đầu bảng (cùng nhãn "Tra gần đây"). Ô nhập ~250px ở 375px.
- Vùng ngón cái (tâm nút / chiều cao màn, 375×553): ‹ 93%, ô nhập 92%, 🎤/✕ 92%, 🔊 ♥ ‹ 1/N › 84%, chip gần đây 82%, gợi ý sát ô 73%. 390×664: 93–95% / 85–87% / 77–84%. Tất cả ≥55%.
- check-mobile-layout --real (/ngoaingu/, /ngoaingu/tu-vung/, /en/ngoaingu/vocab/) đạt; check-contrast đạt. Ảnh: scratchpad/pn/L/g-*.png.
- Bỏ nút 💬 góp ý khỏi màn Từ điển (thanh trên ẩn). Chưa kiểm: bàn phím iOS thật.
