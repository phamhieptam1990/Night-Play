# Trạng thái: đợt UI Ngoại Ngữ 2026-12-11 (tiếp tục khi hết quota)

Người duyệt: Opus. Agent làm: Sonnet. TẤT CẢ CHƯA COMMIT/PUSH (chỉ commit khi user bảo).
Dev server: `DEV_RELOAD=1 node server/server.js` (:3000). Puppeteer: NODE_PATH=/private/tmp/claude-501/s/508709064730/scratchpad/pp/node_modules,
Chrome "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; goto waitUntil domcontentloaded + timeout 8000 + catch.

## Đã xong (đã duyệt ảnh)
- Theme Neon Glass theo linh vật + thẻ kính mờ mục #7 (docs/NGOAINGU-PERSONA-NEON.md, docs/AUDIT-NGOAINGU-CARDS.md).
- Chế độ "Chỉ từ" (docs/PLAN-NGOAINGU-CARD-COMPACT.md) — còn: icon 🔊 dòng gọn là emoji → đổi icon SVG; "Chỉ từ" trong menu ⋯ trùng icon "Danh sách".
- Từ điển 1 tay (docs/PLAN-NGOAINGU-DICT-ONE-HAND.md): dock đáy, gợi ý mọc lên, thẻ giữa, ô hành động chia đều (:has), nút linh vật ở hàng đáy trang Từ vựng.
- Thanh đáy thay header thu gọn (css/m-bar-bottom.css, js/m-bar-bottom.js; MOBILE-STYLE-V3 §4 "THANH ĐÁY").
- Menu linh vật: thêm "Học", rộng 360px. Menu ⋯ rộng theo chữ. Ô cấp A1–C2 ẩn "10 chương" trên mobile.
- Từ điển: nghĩa Việt từ bộ CEFR (js/vocab/cefr-vi.js + scripts/ngoaingu/gen-cefr-vi.js).

## Đang chạy / bước tiếp
1. **Inclusive design giai đoạn A** (docs/PLAN-NGOAINGU-INCLUSIVE.md): agent đã viết scripts/ngoaingu/check-inclusive.js, ảnh ở
   /private/tmp/claude-501/s/085587375100/scratchpad/pn/M/. Cần: docs/AUDIT-NGOAINGU-INCLUSIVE.md (bảng P1/P2/P3).
   - Nếu tệp audit CHƯA có: giao 1 agent Sonnet mới (brief ngắn) đọc plan + ảnh/json trong pn/M rồi viết audit (không đo lại từ đầu nếu json đủ).
   - Nếu đã có: Opus duyệt (A3), báo user top lỗi, rồi giao agent sửa P1 (B1) → P2 (B2) → B3–B5.
2. Lỗi tồn: Lộ trình — nút linh vật đè chip "7 ngày" góc dưới phải (đưa vào audit).
3. Cuối đợt: chụp contact sheet sáng/tối cho user duyệt; chưa commit.

## Quy tắc khi chạy lại
- ≤2–3 agent song song, gom góp ý 1 tin/vòng; agent lịch sử dài → giao agent mới brief ngắn (memory feedback-agent-quota-cost).
- Thiết kế: tự quyết, không hỏi user (memory feedback-mobile-layout-taste). Dùng 1 tay = tiêu chí chính.

## Cập nhật tối 2026-12-11 (quota reset 2:00 sáng 12/12)
Xong (chưa commit): inclusive B1–B5 (chỉ còn đo 3G sau deploy); cỡ chữ áp mọi lớp (font-size-layers.css, thanh đáy + dock tối đa 1.25);
Chữ dễ đọc (easy-read.css); CEFR/IELTS đã học + Chỉ từ + phân trang (cefr-*.js, m-cefr.css); màn ôn 150% (m-vocab-review-inline.css);
iPad chế độ điện thoại = iframe cột 450px (js/tablet-phone.js). Đã duyệt, làm sau: docs/PLAN-NGOAINGU-CONG-CU.md; Học Vui Chương trình học bố cục app (chờ user chọn thứ tự).
Đang chạy lúc hết quota (nếu agent chết thì giao lại agent mới, brief ngắn):
- A. Giao diện rộng 601–1440 khi chữ lớn: css/inclusive-wide.css; trang Từ vựng bỏ menu trái dùng picker "Tổng quan ▾" khi chật. Ảnh: scratchpad/wide/.
- B. Chế độ tập trung iPad: html.ng-focus, js/focus-mode.js + css/focus-mode.css, header chỉ icon, bỏ breadcrumb/mô tả, footer 1 dòng + ⋯, công tắc trong ☰. Ảnh: scratchpad/focus/.
Việc nhỏ còn: căn giữa từ trên thẻ trượt ở 150% (font-size-layers.css cuối tệp); ẩn thanh "Tổng quan" khi đang ôn thẻ.
