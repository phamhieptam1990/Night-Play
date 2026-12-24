# Bầu Trời điện ảnh: mốc (pha T1 = look + env) — xong phần dựng 2026-12-24, CHỜ DUYỆT, CHƯA commit
- [x] 1. Rà mô hình (bảng cận cảnh scratchpad ba-khu/bt-loai.jpg), thay chuồn chuồn, thêm bói cá, cá chuồn, quạ núi
- [x] 2. `js/look/` (trời, khí quyển, hậu kỳ)
- [x] 3. `js/env/` 5 tầng
- [x] 4. bt-scene/bt-crowd: máy là một con chim, một chủ thể/đàn, "Bay như chim" trên cảnh mới
- [x] 5. Kiểm: contrast, layout 3 cỡ x 2 theme (fs1 và fs4), q=low, reduceMotion, 0 lỗi JS

Chưa có / chưa kiểm: phim từng loài (pha sau); máy thật iPhone/Android (mới đo Chrome máy Mac); đêm từ 700 m trở lên không có loài nào (hiện dòng báo trống).

## Dùng ảnh thật (chưa có mô hình đúng, KHÔNG thả vào cảnh)
buom-phuong-polytes, buom-phuong-agamemnon, ran-bay, en-nha, yen-hang, yen-himalaya, yen-thuong, hai-au-lon, soc-bay-lon, co-trang,
dai-bang-bien-bung-trang, dieu-hau-den, ken-ken-griffon, sau-dau-do, co-thia-mat-den, choat-moi-thang-duoi-van, choat-lon-mo-vang,
re-mo-thia, seu-co-dau, ken-ken-himalaya, ken-ken-rau, ken-ken-ruppell, thien-nga-hu (23 loài; 16 loài có mô hình).
`doi-la-mui-lon`, `doi-duoi-tu-do` dùng chung mô hình dơi nâu (chỉ minh hoạ).

## T1b (2026-12-24) — xong phần dựng, CHỜ DUYỆT, chưa commit
- [x] 1. Mây mềm (đám mây nướng từ mật độ 3D, `img/env/puffs.png`), biển mây ba lớp nhiễu xoay lệch + uốn toạ độ (`env/sea.js`)
- [x] 2. Địa hình thật (Terrain Tiles: Hoàng Liên Sơn ở tầng giữa, vùng Everest ở tầng cao/kỷ lục), đá/rêu/tuyết CC0 chiếu ba mặt (`env/mount-glsl.js`), sương khe núi, đất xa tới 1200
- [x] 3. Bướm vua: mô hình đúng Danaus plexippus (cánh sau không có vạch ngang), hiện tốt trong cảnh; "ô trống" là do công cụ chụp bảng lấy khung bao bind pose
- [x] 4. Đại bàng 45 → 8 lệnh vẽ (SkinnedMesh bám cứng, `bt-merge.js`); pháp tuyến lông được sửa nên hết mảng đen
- [x] 5. Đêm không có loài: máy ngẩng lên, chòm Lạp Hộ đúng toạ độ J2000 + gợi ý tự mờ sau 9 giây (`env/stargaze.js`)
- [x] 6. fs3/fs4 điện thoại: số liệu thành 3 cột, nút Bay một dòng (`css/bt-fs.css`); iPad/màn rộng: nút cỡ vừa, số liệu không ngắt dòng
- [x] 7. Dựng lại trang loai/ (`build-seo.js`, `build-nguon.js`)
- [x] 8. Kiểm: 5 tầng ngày/đêm, iPad 4 cỡ + máy tính 1280/1920, contrast, fs1+fs4, bay như chim, q=low, giảm chuyển động
- Thêm: thẻ loài mở thì khung máy dời để chủ thể nằm giữa phần cảnh còn thấy (`js/bt-frame.js`)

Chưa có / chưa kiểm: máy thật iPhone/iPad/Android; theme Kính mờ (Bầu Trời chưa bật `glass` từ trước, chỉ Sáng/Tối/Tự động); phụ đề hộp đen giữ nguyên chờ bộ phim chung.
