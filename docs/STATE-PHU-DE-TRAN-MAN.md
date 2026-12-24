# Phụ đề tràn màn (Titanic + Vũ Trụ) — worktree game-titanic, nhánh phu-de-tran-man. CẤM commit/push/deploy, không bump sw.js.

## LÀM TIẾP TỪ ĐÂY
- XONG phần chính (16:43), Opus duyệt ảnh, đã commit trên máy (nhánh phu-de-tran-man), chưa push/deploy.
- Đạt: giong-ke, beh 0 hỏng, tương phản ảnh 12-21:1, check-contrast (trừ 2 chữ màn "Đang tải" sáng), smoke (chỉ 404 do server riêng).
- Còn hỏng: check-hud diện tích >15% khi đi bộ (320x568 fs1 17.4%/fs4 34%; nightwalk 375 fs1 17.8%/fs4 31%, 568x320 fs1 22.6%). Muốn đạt: chữ đi bộ nhỏ hơn / 1 dòng.
- CÒN SỬA (giao 1 agent Sonnet, một lượt nhỏ, làm trước khi deploy):
  - [ ] S1. Đi bộ/đi ban đêm: phụ đề 1 dòng ngắn hoặc chữ nhỏ hơn, nằm sát trên cụm điều khiển, không giữa màn (fs4); check-hud ≤15% ở fs1, fs4 không tệ hơn bản cũ.
  - [ ] S2. Vũ Trụ, màn quốc gia trên điện thoại dọc: nhãn "Quần đảo Hoàng Sa (Việt Nam)" và "Quần đảo Trường Sa (Việt Nam)" bị cắt ở mép phải (lỗi có từ trước). Phải hiện ĐỦ chữ: kẹp nhãn trong màn hoặc xuống dòng, fs1+fs4; phụ đề không chạm nhãn/mũi Cà Mau.
  - [ ] S3. Phim Titanic: dòng nguồn ảnh rớt một chữ "cộng" xuống dòng 2 trên iPad/máy tính: cho rộng hơn hoặc text-wrap: balance.
- Chưa kiểm: iPhone/iPad thật, trình đọc màn hình thật. Khi deploy: bump sw.js (tệp mới/đổi ở dưới). Server 8125/8126 đã tắt.

## Checklist
- [x] 1. Chụp hiện trạng (anh/pd-tmp/truoc-*.jpg)
- [x] 2. Phụ đề không nền hộp
- [x] 3. Tự mờ 2,5 s / hiện lại (chạm, chuột, phím, reduceMotion)
- [x] 4. Thanh phim -> nút tròn
- [x] 5. Cân vùng nhìn (vt-main band, vt-scene-earth frame)
- [x] 6. Mọi cỡ, 3 theme, fs1+fs4 (iPad/desktop/ngang theo yêu cầu bổ sung)
- [x] 7. check-hud / giong-ke / smoke / contrast
- [x] 8. Bảng ảnh anh/pd-{titanic-mobile,vutru-mobile,ipad,desk,fs4}.jpg, tắt server, báo cáo

## Tệp mới
- landing/giong-ke/tran-man.{js,css} (lõi ẩn/hiện + kiểu chữ) · titanic/js/tt-tran-man.js, css/tt-tran-man.css · vu-tru/js/vt-tran-man.js · scripts/tran-man/ (kiểm)
## Tệp đổi (deploy: bump sw.js; shell.json + modulepreload đã sinh lại)
- titanic: index.html, shell.json, css/{tt-archive,tt-audio,tt-hud,tt-voyage}.css, js/{tt-archive,tt-main,tt-narrate,tt-narrate-ui,tt-voyage-ui}.js
- vu-tru: index.html, css/{vt-ui-card,vt-ui-voice}.css, js/{vt-main,vt-scene-earth,vt-ui-voice}.js · scripts/titanic/gen-shell.js
