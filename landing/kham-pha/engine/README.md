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
| cine/*, css/kp-cine*.css, fonts/josefin-300-* | dai-duong/js/cine (tách dùng chung, xem mục cuối) |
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

## Loài chưa có 3D: "Xem thêm" (`fauna/kp-more.js` + `css/kp-more.css`, dùng chung mọi khu)
Loài không có mô hình không nằm trong luồng chính (danh sách chính, trước/sau của phim); cuối danh sách có hàng "Xem thêm N loài (ảnh thật)" mở lưới ảnh.
Sổ tay và link `#id` vẫn mở mọi loài. Khu chỉ cần làm 4 việc (mẫu: `rung-xanh/js/rx-ui.js`, `rung-xanh/js/cine/rx-cine.js`):
1. Nạp `css/kp-more.css` sau `css/kp-sheet.css`.
2. `const more = createMore({ species, has3d: (sp) => <có mô hình>, photo: (sp) => <{ src } | null> })`.
3. Danh sách loài: liệt kê `more.main`, cuối thêm `more.row(() => more.open({ opener, back: { label, fn }, onPick }))`.
4. Phim: `createCine(ctx, { ..., listOf: (sp) => more.groupOf(sp) })`.
Chuỗi `more.row/title/note` nằm ở `i18n/` của engine. `has3d` tính từ dữ liệu, thêm mô hình là loài tự về luồng chính.

## Phim từng loài (`cine/`, `css/kp-cine.css`, `css/kp-cine-title.css`, tách từ Đại Dương 2026-12-24)
Engine lo: trình tự (màn mờ → tiêu đề → lời kể), cú máy (`kp-cine-shots`, `-rig`), sân khấu (`-stage`), chủ thể 3D (`-subject`), phim ảnh thật (`-photo`),
phụ đề theo mốc câu (`-story`, `-subs`), nút tự mờ (`-chrome`), tiêu đề (`-title`), lịch sử/phím tắt (`-nav`). Mẫu đầy đủ: `dai-duong/js/cine/`.

Trang của khu phải:
1. Nạp `css/kp-cine.css`, rồi (sau CSS thẻ/đáp ứng) `css/kp-cine-title.css`; có `#kp-canvas`, `.kp-ui2`, thẻ loài `initCard`; chạy server ở `landing/`.
2. Gọi `createCine({ root, scene, species, narr, card, extras? }, config)` → `open(sp)`, `step`, `close`, `active`, `setReact`, `hit`, `caption`, `debug`.
   - `scene`: `{ R: { THREE, scene, camera, quality, onTick }, store: { meta }, env?: { heightAt(x, z), focus?(o) }, setDirector(d) }`.
     Khi có director, khu gọi `director.update(dt, now)` mỗi khung thay cho máy quay của mình (và tự ẩn đám sinh vật chung).
   - `narr`: `has, text, textIn, marks, play, prime, playing, progress, stopIf` (như `dai-duong/js/dd-narration.js`).
   - `extras`: `has(sp), toggle(sp), sounding(), stop(), setFilmCredits(list, note)` (tiếng thật + ghi công); bỏ trống được.
3. `config`:

| Khoá | Nội dung |
|---|---|
| `ns` | tiền tố lớp riêng: mỗi phần tử có cả `kp-cine-*`/`kp-title*` và `<ns>-cine-*`/`<ns>-title*`; `<html data-<ns>-cine>` khi đang phim |
| `historyKey`, `event`, `muteKey`, `narrPrefix` | khoá history.state, sự kiện `{ on, id }`, khoá localStorage tắt tiếng, tiền tố id lời kể |
| `strings` | `{ cine: '<tiền tố khoá>', hello?, soundStop, model3d }`; khoá con: label back info prev next stop again listen real mute photo photoLabel (+ khoá khu tự dùng) |
| `planOf(sp)` | `{ depth (số "tầng" của khu), seq: [tên cú máy], wave, floor, hover?, calm?, host?, scaleRef?, model?, pitch?, rot?, len?, school?, clip?, tint?, rough?, smooth?, light?, nearFloor?, note? }` |
| `titleLine(plan, sp)`, `veilText(plan, sp)` | dòng phụ của tiêu đề; chữ trên màn mờ |
| `models` | `base, idOf(sp, plan), lengthOf(sp, store, meta)`; tuỳ chọn `deform, dress, react, scaleRef: { model, length, rot, place(len, box) }` |
| `stage` | `motes: { color, opacity }, light(depth), ceiling(depth, len)`; tuỳ chọn `hosts` (vật làm tổ, giao diện ghi ở đầu `kp-cine-stage.js`) |
| `photos` | `{ id: [{ src, author, license, cover, note?, sourceUrl }] }` cho loài không có mô hình |
| `world` | móc vào cảnh của khu: `remember, reset, enter(plan, sp), floorReady(plan, alive), ready(plan), glow(plan, sp), camera(dist, plan), leave, restore` |
| `home` | tuỳ chọn: `{ fov, near, far }` máy quay trả lại khi thoát (mặc định 55, 0.1, 400) |

Ví dụ tối thiểu (khu mới, chỉ phim 3D trên cạn):
```js
import { createCine } from '../../kham-pha/engine/cine/kp-cine.js';
const nothing = () => {};
export const createFilm = (ctx) => createCine(ctx, {
  ns: 'rx', historyKey: 'rxCine', event: 'rx:cine', muteKey: 'rx-cine-mute', narrPrefix: 'sp-',
  strings: { cine: 'rx.cine', soundStop: 'rx.soundStop', model3d: 'rx.model3d' },
  planOf: (sp) => ({ depth: sp.height || 0, seq: ['explore', 'head', 'wide'], wave: 'none', floor: true }),
  titleLine: (plan) => `${plan.depth} m`, veilText: () => '',
  models: { base: 'models/', idOf: (sp) => sp.model, lengthOf: (sp) => sp.size.len_m },
  stage: { motes: { color: 0xfff2c0, opacity: 0.3 }, ceiling: (d) => d + 50,
    light: () => ({ key: 1.2, rim: 1, keyColor: 0xfff4de, rimColor: 0xd8f0c0 }) },
  world: { remember: nothing, reset: nothing, enter: nothing, floorReady: async () => {}, ready: nothing, glow: () => 0, camera: nothing, leave: nothing, restore: nothing }
});
```
`rx.cine.dive`/`rx.cine.*` nằm trong từ điển của khu. `kp-narr-subs.js` dùng chung bộ tách câu `cine/kp-cine-subs.js`.
