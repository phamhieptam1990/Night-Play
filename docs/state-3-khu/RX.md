# CÒN SỬA sau khi Opus duyệt R1b (24/12 16:50; R1b đã commit trên máy) — giao 1 agent Sonnet
- [ ] E1. Sửa gốc `placeAgent` (landing/kham-pha/engine/fauna/kp-behavior.js:46): đang lấy quaternion từ ma trận đã nhân tỉ lệ nên con vật méo khi quay; phải tách tỉ lệ ra trước (như hàm `place` ở rung-xanh/js/rx-crowd.js), rồi bỏ bản vá riêng của Rừng Xanh. Không gấp: chỉ rx-crowd.js đang gọi hàm này (đã vá), Đại Dương/Bầu Trời/Lòng Đất không dùng.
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
