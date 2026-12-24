# CÒN 1 LỖI (24/12 20:01): S4. check-hud rov 568x320 fs1: phụ đề tt-sub chồng nút tt-rbtn "Đến" 1212px². Sửa xong chạy lại check-hud cảnh rov mọi cỡ, beh.js. S1-S3 Opus đã duyệt, commit.

# Phụ đề tràn màn (Titanic + Vũ Trụ) — worktree game-titanic, nhánh phu-de-tran-man. CẤM commit/push/deploy, không bump sw.js.

## LÀM TIẾP TỪ ĐÂY
- XONG phần chính (16:43), Opus duyệt ảnh, đã commit trên máy (nhánh phu-de-tran-man), chưa push/deploy.
- Đạt: giong-ke, beh 0 hỏng, tương phản ảnh 12-21:1, check-contrast (trừ 2 chữ màn "Đang tải" sáng), smoke (chỉ 404 do server riêng).
- Còn hỏng: check-hud diện tích >15% khi đi bộ (320x568 fs1 17.4%/fs4 34%; nightwalk 375 fs1 17.8%/fs4 31%, 568x320 fs1 22.6%). Muốn đạt: chữ đi bộ nhỏ hơn / 1 dòng.
- CÒN SỬA (giao 1 agent Sonnet, một lượt nhỏ, làm trước khi deploy):
  - [x] S1. XONG: đi bộ fs1 12-15% (riêng đêm 568x320 17%, trước 20%); fs4 dọc 15,6-18,5% (bản cũ 19,7-20,6%). Sửa tt-tran-man.css, tt-narrate.js, tt-hud.js; check-hud thêm cờ --area.
  - [x] S2. XONG: nhãn đảo đủ chữ (xuống 2 dòng), nằm trên chấm đảo, 320x568/375x553/390x844 x fs1/fs4 x đang kể/nút hiện 12/12 đạt. Sửa vt-globe-pins.js, vt-scene-earth.js (khung ôm 2 quần đảo + chừa phụ đề), vt-ui-country.js (thu thẻ khi hết chỗ), vt-ui-country.css. Ảnh anh/pd-sua.jpg.
  - [x] S3. XONG: css/tt-archive.css (balance, rộng 520px từ 700px).
- Kiểm sau sửa: beh 0 hỏng, giong-ke đạt, contrast 10-21:1, smoke chỉ 404 môi trường + ho-chieu lỗi click (chưa đối chiếu bản cũ). Chạy lại nếu sửa tiếp (server: cd landing && python3 -m http.server 8125 --bind 127.0.0.1).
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
