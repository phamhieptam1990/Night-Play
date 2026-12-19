# Tin học 10: phong cách "pro" + chuyển động 3D

Chỉ lấy NGÔN NGỮ THIẾT KẾ của ảnh mẫu TikTok, không chép ảnh/chữ. Màu luôn lấy từ biến theme (`--accent --on-accent --panel --line --ink --muted --bg --ok`), sáng và tối đều đạt tương phản.

## 1. Ngôn ngữ thiết kế
- Tiêu đề hai tông: phần đậm (`--ink`) + phần nhấn (`--accent`), `.th-t2 > span + em`; dòng phụ `.th-sub` màu muted. Dữ liệu: `def.head = [đậm, nhấn]` (sân chơi), `TH.INTRO[n].t` (màn mở đầu), tiêu đề Lab ở `th-lab.js`.
- Nền: lưới lục giác rất mờ (`img/hex.svg`, opacity .06) + quầng sáng góc (`.th-app::before/::after`, `th-pro.css`).
- Thẻ kính `.th-glass` bo 20-24px; thẻ kiến thức có huy hiệu ruy-băng `.th-rib` (icon sách, nền accent, gấp góc).
- Tối đa 3 ý mỗi màn, hình lớn hơn chữ, khoảng thở rộng, font Inter đậm.
- Trục nhiệm vụ dọc `.th-pips`: đường gradient, nút tròn đánh số; nút hiện tại có vòng sóng lan, nút xong là ★; chỉ hiện nút trước/hiện tại/sau để vừa một màn.
- Màn mở đầu chủ đề `th-open.js` + `lop-N/intro.js`: chia đôi (mặt sáng / mặt tối răng cưa), thẻ kính giữa chứa câu dẫn dắt, kéo thanh chia hoặc chạm nửa để xem hai mặt. Hiện lần đầu mỗi phiên (`sessionStorage th10-open-N`).
- Cỡ chữ lớn (fs3/4 hoặc --ng-fs >= 1.4): ẩn mô tả/chú thích/ảnh phụ, giữ tiêu đề và nút, không cắt chữ.
- Ô ảnh hero: `def.hero` (đường dẫn WebP <= 60KB, hiện ở thẻ chiến thắng); chủ đề dùng ảnh Fluent trong `th-objects.js` (`T.objSrc`). Muốn đổi ảnh chỉ thay tệp/đường dẫn, không sửa UI.

## 2. Chuyển động 3D (th-motion.js + th-motion.css)
CSS 3D (perspective, rotateX/Y, translateZ) + Canvas 2D nhẹ, không thư viện 3D.
- Lab: hạt dữ liệu 0/1 (canvas, <= 30 hạt) trôi chậm; kéo ngón trên cảnh thì cả cảnh nghiêng +-8 độ, các lớp (hạt, vật) dịch ngược nhau theo `--tx/--ty` (parallax), nhả tay trả về mượt; mỗi vật lơ lửng + thở lệch pha, bóng đáy co giãn; chạm vật thì các vật khác mờ, vật xoay 360 độ 600ms rồi zoom vào bàn.
- Bàn chủ đề: bộ phận mở khoá có vòng sóng lan; tia sáng quét qua kính (`.th-bbox::after`, chỉ transform).
- Sân chơi: công tắc bit là phím 3D (nhấn lún), LED + tia sáng khi bật, số `+2^k` bay lên cộng vào tổng, tổng cuộn như odometer; hạt trong ống có vệt đuôi, máy lật 3D, kết quả nở; thẻ kiến thức lật 3D từ ngoài vào có bóng đổ; xong nhiệm vụ thì nút trục số bung pháo hạt (<= 40 hạt) và Cyber Fox (nút nổi) nhảy; sai thì rung +-4px và nghiêng đầu; hoàn thành thì pháo + vẫy.
- API: `TH.motion.{mode,full,set,tick,particles,tilt,spin,count,burst,react,fox}`; `TH.fx.{flip,fly(có vệt đuôi)}`.

## 3. Luật hiệu năng (cứng)
- Chỉ animate `transform/opacity` (không box-shadow/filter/width/height liên tục). `th-halo` cũ (box-shadow) đã thay bằng vòng sóng `th-wave`.
- Một vòng rAF chung (`motion.tick`, ~30fps), dừng khi tab ẩn (`visibilitychange` + class `th-fx-pause`) hoặc phần tử rời trang.
- Công tắc "3D" ở đầu Lab: Đầy đủ / Giảm (`localStorage th-fx`). Mặc định Giảm nếu `prefers-reduced-motion`, `deviceMemory<=2` hoặc `hardwareConcurrency<=2`. Giảm = tĩnh, bỏ hạt/nghiêng/xoay, mọi hàm `T.fx.*` trả về ngay.
- Không buồn nôn: biên độ nhỏ, không chớp > 3Hz.

## 4. Cổng kiểm
fs1-4 x sáng/tối x 375x553/390x664: `check-fs-squeeze` (Lab, #t1, #t4, #b01, #b04, #b13), `check-inclusive` (P1:0 P2:0), `scripts/check-contrast.js`. Vùng chạm >= 44px (công tắc bit xếp 2 hàng x 4 cột).

## 5. Âm thanh + cảnh Lab + thẻ huy hiệu (vòng 3)
- `js/th-sfx.js`: `T.sfx(kind)` tap/ok/no/flip/whoosh/tick/unlock (WebAudio, gain <= 0.2, throttle 40ms, im khi tab ẩn / `ng-rp-mute` / `th-sfx`=0). Nghe chung mọi nút/ô/tab/thanh kéo trong #thApp qua uỷ quyền sự kiện; nút ♪ cạnh nút 3D ở Lab.
- Lab = BẢN ĐỒ HỆ MẶT TRỜI (`css/th-lab.css` + `th-iso.css`; hình `js/th-objects.js`, hình học `th-lab-pos.js`, zoom/xoay `th-map-zoom.js`): mỗi chủ đề là một hành tinh thật theo thứ tự từ Mặt Trời (Thủy…Hải Vương, SVG tự vẽ, sáng theo hướng Mặt Trời), đường bay mảnh mờ, Bit đứng ở hành tinh đang học, xong thì có sao + vệ tinh sáng. Phone: đường chữ S dọc; web/iPad (khung ≥560px) hoặc khi bấm nút xoay: quỹ đạo elip quanh Mặt Trời (kéo nền để xoay/nghiêng, chụm/cuộn để phóng 1–4×). Cỡ chữ lớn: danh sách dọc. Bàn chủ đề: hành tinh to bên trái, thẻ bài (mặt trăng + số + tên đủ chữ + trạng thái) cột phải cuộn riêng; phone: hành tinh thành dải trên cùng.
- Thẻ huy hiệu: `js/th-infos.js`, dữ liệu `tabs[i].info = [{t, x, sel}]` (<= 3 thẻ, tiêu đề <= 8 chữ); ẩn khi --ng-fs >= 1.3.

## 6. Quy tắc: bố cục bị nén thì ĐỔI bố cục (chủ site, 2026-12-18)
Khi thiết kế cũ bị nén/chật/cắt (cỡ chữ lớn, màn nhỏ, nhãn dài) thì đổi kiểu bố cục (xếp dọc, 2 cột thành 1 cột, pill thành danh sách, thu gọn thành icon, tách tầng), KHÔNG ép nén làm chữ ngắt xấu, nút bé hay ẩn nội dung. Đã áp dụng: thẻ huy hiệu thành danh sách dọc trong vùng cuộn của sân chơi (`th-big.css`, JS đặt `th-scroll`/`th-big` theo `--ng-fs >= 1.3` hoặc khung < 300px); dải tiến độ Lab thành một dòng gọn; hàng nút của widget bit tự xuống dòng; Lab trở lại lưới 2 cột. Bản tối: `css/th-dark.css` (khối nổi, kính chéo, phím bit neon, glow tiêu đề); bộ nút chung: `css/th-ui.css`.
