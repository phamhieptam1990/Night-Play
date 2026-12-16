# TRẠNG THÁI đợt 2026-12-16 (Ngoại Ngữ) — đọc FILE NÀY ĐẦU TIÊN khi tiếp tục (quota reset 14:29)
Chưa commit/deploy gì (chủ site chưa yêu cầu). Đã có tệp kế hoạch/checklist riêng cho từng mảng:
- Ảnh + đồng/trái nghĩa: docs/CHECKLIST-NGOAINGU-ANH-DONG-TRAI-NGHIA.md (A xong 13.358 từ + 926 mục soạn tay; C xong = 2 mục menu ⋯ Hình ảnh/Đồng-Trái nghĩa; B ảnh: ĐANG làm lại bằng ảnh Wikipedia vì bản Openverse sai nghĩa ~50%, chỉ CC0/PD/CC-BY; D: shell.json + sw.js còn)
- Nghe/Đọc/Kiểm tra trình độ: docs/CHECKLIST-NGOAINGU-NGHE-DOC-XEP-LOP.md (N1–N5 xong; N6 kiểm cuối còn). Trang sinh từ mẫu tpl-listen/read/place (ONLY=<khoá> build.js), KHÔNG sửa tay HTML.
- Nút loa chung + giọng thật: docs/CHECKLIST-NGOAINGU-NUT-LOA-CHUNG.md (P1, P2 xong; P3 trang mới ĐANG chạy; P4 kiểm + chủ site nghe thử tai nghe với máy chủ giọng thật)
- Mù màu: xong (css/colorblind.css, js/colorblind.js, công tắc sheet Tôi + popup Aa). Bộ icon nét mới: scripts/ngoaingu/gen-ui-icons.js → js/icons.js (76 icon). Menu linh vật pro: m-nav.js + css/m-nav-flat.css.
## Agent đang chạy lúc ghi (nếu phiên đứt, kiểm git status rồi giao lại agent MỚI brief ngắn)
1. Ảnh Wikipedia (scripts/ngoaingu/build-images.js, data/images.json, assets/words) 2. P3 nút loa trang mới 3. Dọn tồn đọng (cong-cu inclusive, vùng chạm <44, ghim 2 nút đáy menu fs lớn, mù màu tối, link nguồn ảnh, công tắc Giọng thật vào mọi mẫu + build toàn site có so baseline, check-console.js)
## Việc còn sau đó (N6)
Duyệt bảng ảnh minh hoạ (script ghép: scratchpad/cs/sheet.js) → D: gen-shell.js + bump sw.js khi deploy; chạy scripts/ngoaingu/check-console.js, check-fs-squeeze.js (fs1–4), check-mobile-layout --real, check-contrast, check-inclusive (P1:0 P2:0), check-i18n; xem git diff thẻ từ (card.js/say-active.js) không đổi giao diện; dòng >200 ký tự ở l-i18n.js/r-i18n.js; hỏi chủ site commit/deploy. Quyết định đã chốt: en dùng neon-card-light*; không thêm Pixabay/Pexels; icon nét outline.
