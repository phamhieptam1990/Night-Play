# Dựng bài Tin học lớp 1 (landing/tinhoc/be/). Đọc tệp này + docs/PLAN-TINHOC-LOP1.md là đủ.

## Thêm một bài `be/bNN/` (6 việc)
1. `index.html`: chép `be/b05/index.html`, đổi `<title>`. `main.js`, `loi.js`, `canh-*.js` (mỗi tệp ≤ 400 dòng).
2. `main.js`: `createLesson({ n, topic, title, loi: LOI, bome: BOME, start: "play"|"call", scenes: [s1..s5], prize })`; `prize()` trả mô hình 3D (mở bài + màn kết).
3. `loi.js`: `LOI = { khoá: ["Câu đọc đầy đủ.", "Chữ ≤ 6 từ"] }`, bắt buộc: `mo` (hoặc `goi`), `khen1..3`, `nghi`, `lam`; `BOME = { hoc, hoi, lam }` (chữ cho bố mẹ).
4. `core/items.js`: thêm `ITEMS[n]` (món đồ ở lại trong nhà). Đã có 1-13; phòng 5 bài đã có chỗ đứng sẵn.
5. `lop-1/config.js`: thêm n vào `READY`; chạy `node scripts/ngoaingu/build-tinhoc.js lop-1` và `check-tinhoc-config.js`.
6. `scripts/ngoaingu/be/plans/bNN.js`: kịch bản robot (có nhánh chọn lệch), rồi chạy walk.

## Một cảnh
```js
export function s1(ctx) {
  const tall = ctx.portrait;                              // máy dựng dọc (cả iPad): xếp 2-3 hàng, pitch cao, trải theo chiều sâu
  ctx.frame([x0,y0,z0, x1,y1,z1], { yaw: 0, pitch: 0.5, lift: 0.22 }, true);  // hộp bao; phòng tự dựng quanh hộp
  const st = ctx.mem("s1", () => ({ n: 0 }));              // BẮT BUỘC: việc bé đã làm, còn nguyên khi xoay máy
  const o = ctx.add(monitor(), x, y, z);                  // thêm vào cảnh (tự huỷ khi sang cảnh)
  ctx.say("s1");                                          // đọc + chữ
  ctx.touch.add({ key, obj: o, label, r: 0.7, off: [0, 0.8, 0], tap() {} });
  ctx.touch.hint(() => [key, toKey]);                     // bàn tay chỉ sau 4 giây đứng yên; null = không chỉ
  ... ctx.done();                                         // đủ rồi: khen, hoa giấy, hiện nút tiếp (đồ vẫn chơi được)
}
```
- **Xoay máy**: cảnh được dựng lại. Ghi việc vào `ctx.mem`/`ctx.keep` NGAY khi bé làm (trước hoạt hình), dựng lại thì đặt đồ về đúng trạng thái; lời dẫn tự im.
- **Phòng** (`core/phong.js`): sàn ở y = -0.75, tường sau hộp bao. `ctx.frame(..., { san: true })` = ngoài sân; `{ trong: true }` = không treo cửa sổ; `{ khong: true }`.
  `table()` mặc định chân chạm sàn. Tối = buổi tối có đèn. `ctx.dim(0..1)` làm tối phòng.
- `touch.add`: `r` bán kính (đơn vị thế giới, nút ≥ 64px tự lo), `off` tâm chạm trong toạ độ vật; `tap()`; `drop(khoáĐích, đãKéo)` = vật mang đi được
  (kéo-thả hút gần + chạm-rồi-chạm có sẵn), trả `false` thì tự bay về; `target: true` = chỗ nhận; `move(điểm)`/`moveEnd()` = kéo tự do; `bob: false` = không tự nhún.
- Vùng chạm tự tách để không đè nhau (≥ 64px); bảng nền nằm dưới vật khác đặt `under: true`. Nhãn `label` phải khác nhau (đánh số).
- `ctx.probe(() => điểm màn)` cho robot kéo theo đường cong. Chờ bằng `ctx.sleep/later/voiceDone` (robot đếm để biết lúc nào rảnh).
- `touch.off(key)`, `touch.get(key)`. Vật `bob` bị đổi `scale`: hoạt hình co giãn riêng thì đặt `bob: false` hoặc bọc bằng `wrap()`.
- **Khung dọc**: hẹp bề ngang thì xếp nhiều hàng. KHÔNG kéo giãn hình để lấp màn (sách, mặt trời giữ đúng tỉ lệ; vẽ tròn theo `min(W,H)`).
- **Không che nhau**: walk đo hình chiếu thật của hai vật chạm (> 18% là hỏng). Bỏ qua `under`, `target`, `chong: true` (cặp cố ý lồng nhau).
  Nhìn nghiêng thì chiều sâu z bị ngắn lại: hàng trước/sau cách xa hơn bề cao của phím.
- **Trang trí tường** tự dời hoặc ẩn khi bị vật, bảng, nút che (`arrange` trong `core/phong.js`); cảnh không phải làm gì thêm.
- `ctx.listen(type, fn)` nghe phím/chuột ở cửa sổ, tự gỡ khi sang cảnh. `touch.add({ box: [rộng, cao] })` vùng chạm chữ nhật lớn, `under: true` nằm dưới.
- Xoay máy giữa lúc chờ: dựng lại mà đã đủ điều kiện thì gọi `ctx.done()` ngay, không chỉ dựa vào `later/await` cũ.
- Mẫu điều khiển: `b06/man.js` (chuột thật + chuột 3D), `b07/phim.js` (phím to + phím vật lý theo `event.code`), `b08/giay.js` (vẽ canvas, tô loang, hoàn tác).
- ctx: `tween(ms, fn(k, raw), ease)`, `ease`, `fly(o, [x,y,z], ms, cao)`, `squash`, `tick(f(dt,t))`, `later(ms, f)`, `await sleep(ms)`, `alive()`,
  `voiceDone()`, `sfx`, `bit.mood("happy"|"wow"|"sleepy", ms)`, `bit.cheer()`, `burst()`, `state`. Sau `await` phải kiểm `ctx.alive()`.

## Đồ dựng sẵn
- `core/world.js`: `shape(b => b.box/ball/cyl/cone/torus(...))` (gộp 1 lưới, 1 lệnh vẽ), `group`, `at`, `panel(w,h,vẽ)`, `ghostColor`.
- `core/models-pc.js`: monitor, tower, keyboard, mouse, desktop, laptop, tablet, phone, speaker, printer, CASE; màn: `o.userData.show(vẽ)`.
- `core/models-things.js`: teddy, watch, vacuum, washer, ball, block, cloth, photo, palette, clapper, gift, table, sticker.
- `core/models-more.js`: roundButton, person, chair, deskLamp, cup, plant, bird, bubble, fish, pond, bee, hive, flower. Bit trong cảnh: `core/bit-canh.js` (`sceneBit`).
- Chuột máy tính: `core/mouse3d.js` (`mouseModel(màu)` có `userData.press/wheel`, `corded(màu)`, `cord(điểm)`); dùng chung cho mọi bài.
- **Sân robot (b10-b13)**: `core/robot.js` (`robotModel`, `makeRobot(ctx, chỗ, cỡ)`: `hop, bump, spin, jump, shake, cheer`), `core/san.js`
  (`makeSan(ctx, {cols, rows, water})`: `pos(c,r), inside, wet, light`; `prize("hoa"|"tao"|"pin"|"nha")`, `spot`),
  `core/lenh.js` (`yard(ctx, {queue, dpad, water})` đặt khung và sân; `arrows`; `queue(ctx, at, list, {max, onRun, say})`; `drive(...)` trả
  `"toi"|"nuoc"|"tuong"|"chua"`), `core/nut3d.js` (`key3d(w,h,màu,vẽ,nghiêng)`, `arrowArt, playArt, textArt`), `core/vong.js` (`ring`, `dial` số vòng 1-5).
  Sân ngoài trời: `ctx.frame(box, view, true, { san: true, gon: true })`; mặt đất `G = -0.73`.
- `core/do-neu.js`: `umbrella(màu, màu)` (`userData.open(0..1)`), `sunHat`, `cloud`, `sunny` (`userData.rays`). `core/bo.js`: `bug()`
  (`userData.wiggle(t)`; nhìn từ trên thì nghiêng `rotation.x = -0.5`), `magnifier()`.
- Luật "nếu... thì..." (b12): `b12/noi.js` chuỗi chấm nối điều kiện với việc (`set, run`), thẻ hình `the()`; `b12/hinh.js` hình trên thẻ.
- Hàng lệnh có lỗi (b13): `b13/bang.js` (ô sửa được, chấm vàng đường cần đi, `walk` đi chậm và dừng ở bước lệch). `yard({ back, front })` lùi hàng lệnh, đặt mép khung phía bé.
- `ctx.dim(a, [x, y, r])`: tối phòng nhưng chừa quầng sáng quanh một điểm trên màn (đèn đang bật).
- `core/draw2d.js`: off, smile, bitFace, grandma, drawing, film, love, letters, pointer, clock, heart, star, powerIcon, battery, speakerIcon, boot.
- Khung: `core/lesson.js` (mở/5 cảnh/kết), `chrome.js` (nút, góc bố mẹ), `bit.js`, `touch.js`, `voice.js`, `house.js` + `rooms.js` + `items.js`.

## Luật
- AN TOÀN ĐIỆN: không có phích, ổ, dây sạc để bé thao tác hay nhắc bé rút/cắm; chỉ nút nguồn, việc sạc luôn gọi người lớn.
- Bé chưa đọc: mọi việc có giọng; không đỏ, không X, không "sai"; chọn lệch thì có phản ứng vui. Mỗi cảnh ≥ 2 kiểu thao tác hoặc đồ chơi thật.
- Không khung viền bao vật, không hộp sau chữ. Không link ra ngoài. Ghi "chương trình làm quen do Học Vui biên soạn".
- Không sửa `luot/core` (34 bài lớp 10 dùng chung); cần thì thêm tuỳ chọn, mặc định giữ nguyên.
- Giọng: mp3 chưa sinh, đang dùng giọng máy; bộ sinh đọc `be/bNN/loi.js` + `core/house-loi.js` (câu = phần tử đầu). b09-b11 đã đủ mp3 trên R2 (xem STATE); b12-b13 chưa có.

## Kiểm
```sh
python3 scripts/ngoaingu/serve-tinhoc.py 8124          # phục vụ cả /learn/ (voice.js)
export NODE_PATH=<thư mục puppeteer-core>  OUT=<thư mục ảnh>
node scripts/ngoaingu/be/walk.js b01,b02,b03,b04,b05 375x553 1,4 light,dark      # thêm 414x896 896x414 768x1024 1280x800
node scripts/ngoaingu/be/walk.js b05 414x896 --xoay      # giữa mỗi cảnh xoay máy rồi xoay lại, việc đã làm phải còn
node scripts/ngoaingu/be/walk.js nha 375x553             # căn nhà
node scripts/ngoaingu/be/khung.js b06 414x896,768x1024   # % khung, vật nhỏ nhất, ảnh từng cảnh
```
Một Chrome, 4 trang song song (`--n=`). Đạt khi mọi ca "đạt". MỞ ảnh ra xem. Gỡ nhanh: `/tinhoc/be/bNN/?canh=3`.
Thêm: check-contrast, check-fs-squeeze (`?canh=1..5`), check-inclusive, check-tinhoc-config.
