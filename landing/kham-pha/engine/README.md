# Engine "Khám Phá" (copy-tách, không sửa landing/vu-tru và landing/titanic)

Tiền tố `kp-`. Chạy thử mô hình: `demo.html`. Trang dùng engine: `landing/dai-duong/`.

| Tệp | Lấy từ |
|---|---|
| lib/three.module.min.js, three.LICENSE.txt | landing/vu-tru/lib |
| css/kp-tokens.css | vu-tru/css/vt-ui-tokens.css (bỏ theme Kính mờ, đổi tiền tố, thuộc tính data-kp-*) |
| css/kp-sheet.css | vu-tru/css/vt-ui-sheet.css (segmented cao 44px) |
| css/kp-dock.css | vu-tru/css/vt-ui-dock.css (bỏ nút scene cũ, con quay) |
| css/kp-card-sheet.css | vu-tru/css/vt-ui-card.css (sheet 3 nấc) |
| css/kp-resp.css | viết lại gọn từ vu-tru/css/vt-ui-resp.css |
| css/kp-card.css, kp-journal.css | mới (thân thẻ loài, sổ tay, toast) |
| js/kp-dom.js, kp-cells.js, kp-sheet.js, kp-detent.js | vu-tru/js/vt-ui-dom, -cells, -sheet, -detent (icon thay bộ riêng) |
| js/kp-state.js | vu-tru/js/vt-ui-state.js (từ điển nhiều tệp gộp, khoá lưu theo thế giới, thêm chế độ bé) |
| js/kp-dock.js, kp-settings.js | vu-tru/js/vt-ui-dock.js, vt-ui-settings.js (tổng quát hoá) |
| js/kp-quality.js | titanic/js/tt-quality.js (bỏ hậu kỳ, thêm số cá theo bậc) |
| js/kp-renderer.js, kp-camera.js | mới, theo cách dựng của Vũ Trụ (vt-camera) |
| js/kp-bus.js | sự kiện chung `vt:media-play` |
| i18n/vi.json, en.json | chuỗi chung của engine |
| fauna/* | mới: kp-species, kp-card, kp-journal, kp-models, kp-motion, kp-boids, kp-behavior |

Chưa tách: vt-share-* (máy ảnh/chia sẻ), tt-walk/joystick (cần cho X3 khi có khu đi bộ).

## Quy ước dùng engine cho cảnh lặn (Đại Dương, cập nhật 2026-12-24)
- Bố cục xa–gần nằm ở lớp thế giới (`dai-duong/js/dd-lanes.js`), không nằm trong engine: mỗi vật một làn (z, dải y) riêng, không vật nào gần camera hơn z = -2,2; vật ≥ 4 m bơi ngang theo lượt, mỗi lần một con.
- `makeAgent` nhận `bounds` riêng từng vật (làn hẹp), không dùng chung một hộp.
- Kích thước hiển thị phải là hàm đơn điệu tăng theo chiều dài thật (không nén căn bậc hai theo từng loài); loài nhỏ không to hơn loài lớn.
- Âm lượng: mọi `<audio>` đi qua `GainNode` (`dai-duong/js/dd-audio.js`, giống Vũ Trụ/Titanic), không dùng `element.volume` (iOS bỏ qua).
- Loài chưa có .glb: dùng thể tích mềm có đổ bóng (`dd-fallback.js`, kp-motion 'swim' + viền sáng + quầng), không dùng khối low-poly phẳng; có .glb (models.json, kể cả `tho-lan`) thì tự dùng.

## Cho thế giới trên cạn (Rừng Xanh, gộp 2026-12-24)
- Icon `tree`, `sun`, `moon`, `pin` trong `kp-dom.js`; `.kp-srcs a` cao ≥ 44px trong `kp-card.css`.
- Từ điển theo thế giới: `initState({ dicts })` gộp engine + thế giới, chuỗi của thế giới thắng (ví dụ `settings.themeNote`, `card.depth` = "Độ cao"); engine có sẵn `move.climb`, `move.glide`.
- `depthRange()` đọc thêm `height` (độ cao, m) nên thẻ/danh sách loài không cần gán lại `depth`.
- `kp-motion`: `climb` dùng bộ đổ bóng `walk4`, `glide` dùng `fly` (`motionKind()`).
- `kp-camera`: `setHeight(y)` đổi độ cao máy quay leo/lặn; `makeEase(rate)` làm mượt độ cao (dt ≤ 50 ms, `snap()` bỏ qua chuyển mượt để kiểm bằng máy).

## Cho thế giới trên không (Bầu Trời, 2026-12-24)
- Icon `bird` trong `kp-dom.js`. Còn lại không đổi engine: dùng `kp-motion` (`makeMotionMaterial`, `makeInstanced`), `kp-gltf` (`staticGeometry` cho đàn), `kp-behavior.basis`, `kp-camera.makeEase`; quỹ đạo bay, mây, mặt đất, chế độ bay nằm ở `landing/bau-troi/js/`.
- Thang độ cao phi tuyến: 5 tầng chiếm 20% thanh mỗi tầng; độ lệch độ cao → toạ độ y của cảnh bằng `comp(d) = 7·ln(1 + |d|/12)` (bt-zones.js).
