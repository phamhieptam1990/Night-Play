# T2: PHIM 39 LOÀI — LÀM TIẾP TỪ ĐÂY (bắt đầu 24/12, chưa commit/deploy)
Mã: landing/bau-troi/js/cine/, css/bt-cine.css, data/photos.json + img/loai/; dùng engine/cine (chỉ đọc), kp-cine-narr.js.
Ý chính: máy quay luôn nhìn về -z, xoay CẢ THẾ GIỚI + con vật (đất dạng quạt chỉ có phía trước).
- [x] 1. ảnh thật 25 loài (scripts/bautroi/build-photos.js + photo-picks.js, 8,8 MB)
- [x] 2. js/cine + nối trang  - [x] 3. 4 loài mẫu  - [x] 4. đủ 39 đã mở và nhìn (375x553), sửa cỏ/đất sát đất
- [x] 5. T1b (ruộng/đất, mobile đêm, Kính mờ)  - [x] 6. check-cine/subs/data/contrast  - [ ] 7. ảnh t2-* (chụp lại sau sửa)
- [x] 8. Góp ý Opus trên 4 loài: bỏ mảng tối sau tên; vườn hoa nhiều lớp (bt-cine-garden.js) thay đất phẳng; đêm trăng + sương; ảnh thật tan mép
- [x] 9. A2 "Xem thêm": đã nối (kp-more), check-cine kiểm cả danh sách + trước/sau theo nhóm
- [x] 10. kiểm lại sau engine mới (bỏ phủ tối riêng), nối 3 mô hình mới (đại bàng biển, sếu đầu đỏ, sóc bay; 17 loài 3D, 22 ảnh); sửa forward, xoay sóc bay sang tư thế lượn
- [x] 11. nối cò trắng, cò thìa (đứng ở nước nông: js/cine/bt-cine-wade.js, species.json `stand`; không bay/đàn); đại bàng, sếu lượn; ghi công ảnh tham khảo; 19 loài 3D; check-data đạt
- [x] 12. check-cine 39/39 FAIL=0 (375x553 --mem, 667x375), phụ đề vi+en FAIL=0; chụp lại t2-39loai, t2-thietbi. T2 XONG, CHỜ DUYỆT, chưa commit.
  Điểm yếu: cò trắng còn gờ nhỏ ở cổ ở vài góc; sóc bay xấp xỉ, đuôi có vài lỗ tối; đại bàng/sếu/sóc là mô hình tĩnh; chưa thử máy thật.

---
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
