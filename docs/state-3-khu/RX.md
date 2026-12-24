# R2: PHIM 45 LOÀI — LÀM TIẾP TỪ ĐÂY (bắt đầu 24/12, chưa commit/deploy)
A1 COMPONENT SẴN SÀNG (24/12): landing/kham-pha/engine/fauna/kp-more.js + css/kp-more.css; cách dùng ở engine/README.md mục "Xem thêm".
- Rừng Xanh: 27 loài luồng chính + 18 "Xem thêm"; kiểm 10 cỡ/fs/theme/vi-en đạt. Phim thêm config.listOf (trước/sau trong nhóm)
- Nền tiêu đề: bỏ mảng bầu dục, sửa ở engine css/kp-cine-title.css (Bầu Trời, Lòng Đất hưởng theo); cổng đã chạy lại sau đó
Lỗi "thẻ Voi châu Á, cảnh là tê tê": gốc ở rx-crowd.rebuild chọn hero theo (bay/nhỏ/giờ/độ cao), không hề biết loài đang chọn
(1 m ban đêm: tê tê active=dem xếp trên voi ca-hai). Sửa: mọi lối vào loài đều mở PHIM của đúng loài đó (không còn thẻ đè lên cảnh).
- Mã: rung-xanh/js/cine/, css/rx-cine.css, engine/cine/kp-cine-narr.js; engine thêm tham số plan.spot, models.custom
- [x] 1. engine + nối trang  - [x] 2. 4 loài mẫu (đất, cành, bay, ảnh)  - [x] 3. đủ 45 + ảnh r2-*  - [x] 4. check-cine, subs, data, contrast, Đại Dương
- Đã đạt: subs vi+en (45 mục, -0,100..-0,045 s); check-cine 375x553 phần 2/2 đạt, phần 1/2 chỉ còn ga-loi (đo sớm, đã sửa phép đo) + 404 R2
- Đại Dương: check-cine-flow mobile+desk FAIL=0, cine-ui không lỗi, cine-shots 8 loài nhìn đúng
- R2 voice.nightplay.vn thiếu giọng ke/ (45×2) và 18 tệp giọng thường vi/en (trang tự lùi về cùng máy chủ) → cần audio-r2 trước deploy
- check-cine 45/45: 375x553 đạt (khung, chủ thể, phụ đề), 667x375 FAIL=0; rò texture đã vá (kp-gltf skeleton.dispose), 3 vòng: 60 texture không đổi
- check-cine-ui mobile/ipad/desk/theme FAIL=0; subs en đã chạy trọn (FAIL=0); bật theme Kính cho Rừng Xanh (rx-theme.css)
- Ảnh: luu-phien-24-12/anh/r2-{45loai,mobile,ipad,desk,theme}.jpg
- Sửa sau khi soi ảnh: kiến/dế vào sát (engine plan.minDist, mặc định giữ 9 cm), lá thấp che rắn lục, ảnh khi điện thoại nằm ngang
- R2 XONG + A1 XONG (chờ Opus duyệt). Cổng lượt cuối: check-cine 45/45 ở 375x553 (--mem) và 667x375 FAIL=0; cine-ui 4 bộ FAIL=0;
  contrast thẻ/phim đạt (chữ trên cảnh: nhìn bằng mắt); check-data đạt; Đại Dương flow mobile+desk FAIL=0, cine-ui không lỗi, cine-shots 3 loài nhìn đúng
- Chưa làm: fps trên iPhone thật; giảm chuyển động chưa thử riêng cho phim rừng; check-mobile-layout/fs-squeeze chưa chạy cho màn phim
- PLAN-LOAI-CHUA-CO-3D: A1 xong

---
# CÒN SỬA sau khi Opus duyệt R1b (24/12 16:50; R1b đã commit trên máy) — giao 1 agent Sonnet
- [x] E1. (R2 đã làm) Sửa gốc `placeAgent` (landing/kham-pha/engine/fauna/kp-behavior.js:46): đang lấy quaternion từ ma trận đã nhân tỉ lệ nên con vật méo khi quay; phải tách tỉ lệ ra trước (như hàm `place` ở rung-xanh/js/rx-crowd.js), rồi bỏ bản vá riêng của Rừng Xanh. Không gấp: chỉ rx-crowd.js đang gọi hàm này (đã vá), Đại Dương/Bầu Trời/Lòng Đất không dùng.
- [x] E2. Nút ✕ của thẻ loài hiện khung vuông xanh ngay khi mở bằng chạm/chuột: chỉ hiện khi dùng bàn phím (:focus-visible), vòng tròn theo nút.
  - XONG: rx-extra.css + rx-ui.js (data-rx-kb): chạm/chuột không vẽ vòng, bàn phím vẽ vòng tròn. Đã kiểm Chrome. E3 XONG.
- [x] E3. Chạy phép còn thiếu: check-mobile-layout, check-fs-squeeze, check-contrast trên thẻ loài; chụp theme kính, iPad theme sáng, fs4 iPad + máy tính, thẻ loài máy tính sau bản vá xoay.
  - XONG: contrast đạt (sáng/tối/kính, fs1+fs4); fs-squeeze đạt sau khi chừa grip khỏi nút ✕; mobile-layout còn 'dải-trống' (sheet nổi trên dock, theo thiết kế). Ảnh anh/r1b-sua.jpg.
  - Còn thấy (chưa sửa): mở thẻ Voi châu Á từ danh sách loài thì cảnh vẫn lấy tê tê làm chủ thể (rx-ui goTo / rx-crowd sort không ưu tiên loài đang chọn).
- Duyệt giữ: nút "Xem ảnh: … +N"; đại bàng ngủ ở tầng cao ban đêm kèm chú thích.

# LÀM TIẾP TỪ ĐÂY (R1b XONG phần chính 16:45, chờ Opus duyệt; chưa commit/deploy)
- Trang chạy được; check-data + check-contrast (375x553, 1440x900, sheet ảnh) đạt. Bản glb cũ: cong-cu/rungxanh/models.bak-truoc-R1b
- Thay glb: te-te, lười (treo), yeng. Thêm: okapi, cong-xanh. Gỡ->ảnh thật: khi-dot-tay, khi-duoi-dai, voọc xám, ga-loi-trang, tuan-loc, ech-cay (+12 loài vốn chưa có glb)
- Sửa gốc: kp-behavior.placeAgent quaternion sai (con quay đầu méo, voi giãn khổng lồ) vá ở js/rx-crowd.js; engine CHƯA sửa (Đại Dương cũng dùng)
- Ảnh: luu-phien-24-12/anh/r1b-{loai,mobile,ipad,desk}.jpg
- docs/RUNGXANH-MODEL-NGUON.md đã cập nhật. Còn: chưa đo fps iPhone thật; check-mobile-layout/fs-squeeze chưa chạy
- Lệnh: export NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules; node cong-cu/rungxanh/shot.js <ra> 375x553 h47n,c-sao-la [fs] [theme] [khu] (server 8123)

## Kết luận soi 30 mô hình (cạnh/trước/chếch)
- ĐẠT: bo-tot, bao-dom, ca-sau (cá sấu Nile, ghi), voi-chau-a, voi-rung-chau-phi (voi savan, ghi), gau-nau, dai-bang-harpy, dai-bang-dau-trang, cu-lon (đứng gốc cây), ech-phi-tieu-nhuom, kien-vang (ghi), de-men (họ hàng, ghi), hong-hoang (bay), vet-do-ara, tu-can-toco (hơi đồ chơi, viền trắng), ran-luc-xanh (tạm, minh hoạ)
- ĐẠT khi chạy clip: tinh-tinh ĐÚNG là tinh tinh, clip walk đi bốn chi (con "cơ bắp đứng thẳng" trong ảnh 10 m là khi-dot-tay, không phải tinh-tinh.glb); ho-siberia cần soi clip Walk; ho-mang-chua IdleLoop ngóc đầu đẹp nhưng là hổ mang đeo kính (Naja), tìm hổ mang chúa hoặc ghi rõ
- SAI, phải gỡ/thay: khi-dot-tay (kiểu King Kong, đi hai chân), khi-duoi-dai (khỉ Nhật/vàng đứng thẳng), voc-cha-va-chan-xam (con non đứng như người), luoi-ba-ngon (hoạt hình đứng thẳng), ga-loi-trang (gà lôi vàng đang bay), tuan-loc (thực ra là hươu đỏ), ech-cay-mep-trang (ếch xanh; Polypedates màu nâu), te-te-java (tím bóng, đây là con "ngả tím" trong ảnh: thay hoặc đổi màu nâu vàng)
- Xem lại: gau-ngua (gấu đen Mỹ, thiếu chữ V trắng: tìm gấu ngựa), yeng (tiêu bản xám: hạ màu đen), soc-bay-lon (sóc bay nhỏ Bắc Mỹ đang lượn: giữ + ghi, cho bay)
- Loài CHƯA có glb đang hiện khối mềm (phải bỏ khỏi cảnh): voc-mong-trang, voc chà vá chân nâu, vượn, cu li x2, sao-la, cong-xanh, khuou, chao-mao, bao-gam, dai-bang-den, vet-amazon, okapi, dai-bang-vuong-mien

## Checklist R1b
- [x] 1. Soi từng mô hình  - [x] 2. Gỡ/sửa tư thế, màu  - [x] 3. Tìm mô hình thay  - [x] 4. Chồng con 10 m đêm, trống 47 m đêm
- [x] 5. Đứng đúng đất/cành  - [x] 6. Ghi công/thẻ/loai/nguon  - [x] Kiểm mọi cỡ màn + ảnh r1b-*.jpg

---
# Rừng Xanh điện ảnh: mốc (pha R1 = look + env) — xong 2026-12-24, chờ Opus duyệt, CHƯA commit
- [x] 1. Tài nguyên CC0: `scripts/rungxanh/{build-env,env-atlas}.js` → `landing/rung-xanh/env/` (1,5 MB); docs/RUNGXANH-ENV-NGUON.md + trang /nguon/
- [x] 2. `js/look/` (sương, bóng lá, tia nắng, trời, hậu kỳ)
- [x] 3. `js/env/` (cổ thụ, cành, dây leo, nền lá mục, bụi + dương xỉ thân gỗ, tán, biển tán, lá tiền cảnh); bỏ rx-trunk/haze/plants
- [x] 4. rx-scene/rx-crowd/rx-shadow: một chủ thể, đóng khung, bóng tiếp xúc, leo mượt, mở thẻ thì nâng chủ thể
- [x] 5. Ảnh: scratchpad ba-khu/rx-{mobile,desk}.jpg; q=low, degrade, contrast, mobile-layout đạt
- [ ] R2: phim 45 loài (voọc/gấu ngựa dùng ảnh thật nếu mô hình không đạt); loài chưa có .glb vẫn là khối mềm
- [ ] Đo fps trên iPhone thật; xem reduceMotion bằng mắt

## API cho R2
- `createLook({THREE,R,scene,camera,quality})` → `{patch(mat), setHeight(pos01, camY), setNight(b), setStill(b), update(dt), render(), params, uniforms, lights:{hemi,key,fill}}`
- `await createEnv({THREE,scene,camera,quality,patch})` → `{setHeight(camY), setNight(b), setX(tx), update(dt,still), heightAt(x,z)|null, groundAt, degrade(d), tris()}`
- `createScene()` trả thêm `look`, `env`; `crowd.hero()` → `{x,y,z,L,fly}`; cành: `js/env/perch.js` (PERCHES, mặt trên đúng y)
- userData vật liệu: `leaf` (đung đưa, xuyên sáng), `cell` (ô atlas theo bản sao, attribute aCell), `moss` (texture rêu), `noAir` (không vá)
