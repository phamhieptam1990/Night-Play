# P3a "Phim từng loài" (nhánh daiduong) — mốc 2026-12-24
Đặc tả: docs/PLAN-DAI-DUONG-DIEN-ANH.md §6 (+ cú đầu lượn 360°). KHÔNG commit/push/deploy/stash/reset.
## Xong (cây chạy được)
- `landing/dai-duong/js/cine/` (cine.js đạo diễn; cine-config.js ghi đè từng loài; shots, rig, stage, subject, wave, photo, photos, story, ui, nav), `css/dd-cine.css`
- Nối: dd-scene.js (`setDirector`, nhóm `life`), dd-ui.js (mọi lối vào mở phim, #id), dd-narration.js (play/progress/CORS), dd-card-extra.js, i18n `dd.cine`
- Lượn 360° + 40/40 loài đã chụp, đã nhìn; luồng click mobile+desk 0 FAIL; UI 375/844×390/iPad/desk, fs1+fs4 đạt nút ≥44px
- Mô hình thay: cá voi nhà táng, manta (forward +z), cá mập trắng, Dumbo, rái cá (mới, `rai-ca-bien.glb`). Ảnh thật `img/cine/` cho 4 loài (mắt thùng, tôm thuỷ nhiệt, amphipod, tảo bẹ); cá heo trắng = cá heo mũi chai tô màu; cá ốc Kermadec dùng mô hình Mariana (bản riêng bị rách lưới)
## Xong thêm (2 yêu cầu của điều phối)
- Ghi công: `js/dd-credits.js` + hàng "Ghi công" trong Cài đặt (dd-ui.js), 67 mục, đã chụp đạt
- Đáy trống khi xoay: `js/env/focus.js` dời 40% vật xa về quanh chỗ quay (tri/lệnh vẽ không đổi), đã chụp 7 loài đạt; sàn abyss/vent `near` nới xa
## VÒNG CUỐI (điều phối giao, đang làm)
[XONG 1-6 (js/dd-idle.js, life/amphipod.js); còn 7 = chạy check + ảnh final/] [XONG 1-4: scripts/daiduong/build-snailfish.js+glb-write.js, models *-dung.glb, applyLook ở cine-subject, deep.js/focus.js đá, mực depth 920] 1 cá ốc (xong) · 2 applyLook cho phim + ba chân chạm đáy · 3 đá env/rocks.js quanh ba chân · 4 nền mực khổng lồ tối hơn · 5 linh vật thành nút tròn nhỏ + thanh tự mờ 4 s · 6 cú máy 80 m/9000 m cảnh chung · 7 chạy lại mọi check + bảng ảnh vào scratchpad/final/ (films-1..4, films-desk, titles, themes). Tối đa 3 Chrome, không commit, báo cáo ≤25 dòng
## Chưa làm
- (xong) TIÊU ĐỀ ĐIỆN ẢNH: js/dd-title.js, css/dd-title.css, fonts/ (Josefin 300, OFL), mở trang/đổi vùng/loài; cá ốc tô hồng (plan.skin), đèn lạnh 6000+ trong phim, độ sâu ghi mét; kiểm: scratchpad title*.jpg. Bước kế: chạy lại check-cine-flow/ui, check-theme, contrast, mobile-layout rồi báo cáo
- (xong) THEME Sáng/Tối/Kính mờ/Tự động: kp-state/kp-settings opt-in, css/dd-theme.css, build-seo.js; kiểm `scripts/daiduong/check-theme.js` mobile+desk đạt (desk còn "lỗi" giả: chữ bị khung cuộn cắt)
- (xong) docs/DAIDUONG-MODEL-NGUON.md + picks.js
- (xong) cổng §D: check-contrast + check-mobile-layout đạt (trước theme; chạy lại cuối); check-console/inclusive chỉ cho Ngoại Ngữ
- (xong) chụp vòng cuối 40 loài đạt; sửa lỗi giun ống đen (env.settle)
## Loài còn xấu
- Chim hoàng đế (ít tam giác, đã làm mịn), mực khổng lồ/mực ma cà rồng (đơn sắc), cá ốc (bản quét loài họ gần, vài vết nứt), giun ống (cụm trên đá, đơn giản); không có bản CC tốt hơn
- Thợ lặn cạnh cá voi trên mobile quá nhỏ, khó thấy
## Lệnh kiểm
`cd landing && python3 -m http.server 8123` (đang chạy sẵn, đừng tắt); `NODE_PATH=<có puppeteer-core> node scripts/daiduong/check-cine-{shots,flow,ui}.js` (cách dùng ở đầu tệp)
`?debug=1` → `__cine.open(id)`, `__cine.shot(i,u)`, `__cine.close()`; build-models.js cần Node ≥20 (nvm v22), TT_TOOLS có @gltf-transform
## Dễ vấp
- `.kp-ui2 button` thắng `[hidden]`; giữ luật `.kp-ui2 .dd-cine [hidden]`
- Cú máy đọc nước qua `look.uniforms.uDdDens/uDdNear` (phải trả uDdNear khi thoát); models.json `forward` sai là quay đuôi
- Mô hình glb của phim nạp riêng bằng `?cine=N`, không đụng holder của crowd; tối đa 2 Chrome
## VÒNG CUỐI 2 (bắt đầu 24/12; 6 sửa: san hô kẹo, cá ốc, bạch tuộc, đồi mồi, moiré đáy, viền nút; rồi check + final2/)
- [x] 1 đá vụn/hải quỳ/san hô tiền cảnh màu trầm, mặt nhám (env/reef-*, materials) · [x] 2 cá ốc mềm, trong mờ (looks sss) · [x] 3 bạch tuộc mới Pigcraft CC BY (build-octopus.js) · [x] 4 đồi mồi hổ phách (tint-turtle.js) · [x] 5 gợn cát fwidth · [x] 6 viền focus chỉ khi bàn phím (html.dd-kb)
- [x] 7 XONG: flow mobile+desk, cine-ui, theme mobile+desk (0 lỗi), life, contrast, mobile-layout đạt; ảnh cuối scratchpad/final2/ (8 tệp). Chờ user duyệt.
