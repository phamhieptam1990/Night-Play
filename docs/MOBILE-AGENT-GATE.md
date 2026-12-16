# Luật bắt buộc cho agent khi sửa giao diện mobile (đọc TRƯỚC khi làm)

Mục đích: không phát sinh lỗi giao diện mới. Mỗi mục dưới đây là một lỗi ĐÃ XẢY RA (2026-12-16) và cách tránh. Đọc cùng `docs/MOBILE-LAYOUT-RULES.md` và `docs/MOBILE-STYLE-V3.md`.

## A. Trước khi sửa
1. **Tìm họ lỗi, không chỉ một chỗ.** Lỗi ở một nút/thẻ thì grep mọi nơi dùng cùng class/component (nút loa `spk-on`, nút tim, tab, chip, `button[aria-pressed]`, `.on`, `.speaking`). Sửa ở NGUỒN CHUNG (component/CSS gốc), rồi kiểm từng nơi dùng. Cấm vá riêng một trang bằng selector dài hoặc `!important` nếu có thể sửa gốc.
2. **Đọc tệp ngay trước khi sửa** (agent khác có thể vừa sửa cùng tệp). Không sửa tệp được giao cho agent khác.
3. **Biết luật nào đang thắng.** Trước khi thêm CSS, tìm luật chung có thể ghi đè (vd `button[aria-pressed="true"]` trong `dark.css`/`m-flat.css`, `filter: brightness(0)` trong `speak-btn.css`, `vc-menu.css`). Dùng `:not(...)` hoặc sửa chính luật đó, đừng chồng thêm.

## B. Màu và trạng thái (nguồn lỗi nhiều nhất)
4. **Chỉ dùng biến theme**: `--accent --on-accent --panel --line --ink --muted --bg --ok --dk-cta`. Cấm màu cứng, trừ màu NGỮ NGHĨA có biến riêng: tim = `--heart` (ĐỎ), cảnh báo/lỗi/thành công có biến riêng. Nếu chưa có biến, tạo một lần ở gốc rồi dùng chung.
5. **Mọi trạng thái bật/chọn/đang đọc phải định nghĩa trọn bộ**: nền, chữ, **mọi chữ con** (nhãn nhỏ, phiên âm, dịch), **icon**, viền. Nền accent sáng ⇒ chữ và icon tối (`--on-accent`). Chữ trắng trên nền cyan = lỗi. Kiểm ở: nghỉ, hover/focus, active/pressed, đang đọc (`.speaking`).
6. **Icon có màu ngữ nghĩa không dùng filter đen/trắng.** Tim bật = đỏ đặc; tim nghỉ = viền theo `--ink`. Icon thường dùng `currentColor`. `brightness(0)`/`invert` chỉ cho icon đơn sắc trên nền accent, không cho tim/cảnh báo.
7. **Tương phản**: chữ thường ≥4.5:1, chữ lớn/icon/viền điều khiển ≥3:1, ở sáng VÀ tối, ≥3 linh vật (đổi accent).

## C. Layout
8. **Một nguồn lề**: lề trang mobile = `--m-page` (16px). Không cộng thêm padding ở lớp con (đã từng cộng 14+14 → 37px ở fs4). Khi thêm padding, đo tổng lề trái/phải từ mép màn.
9. **Không tính chỗ chừa hai lần** (vd `padding-top:44px` chừa nút nổi + gap của grid). Đo khoảng cách thật ở fs1 và fs4.
10. **Không để hai thanh cùng vị trí** (thanh đáy `.m-fs-bar` và dock đáy; nút ngôn ngữ ở hàng trên rồi dời xuống đáy). Phần tử sẽ bị dời/ẩn phải ẩn bằng CSS NGAY từ lúc tạo, và JS dời chạy đồng bộ trong MutationObserver (trước khi vẽ), không `setTimeout`/debounce.
11. **Vùng chạm ≥44px**, không chữ bị cắt/tràn ở cỡ chữ 1–4 (nút xếp dọc ở fs≥3 nếu cần, nhãn được ngắt dòng). Không chồng nút linh vật `#m-dict-btn`.
12. **Một nút một vai trò, không trùng chức năng**: hàng nút loa/tim/⋯ ở dock thì ẩn bản ở đầu thẻ (1 thẻ); nhiều thẻ thì giữ ở từng thẻ.

## D. Cổng kiểm BẮT BUỘC trước khi báo xong
Chạy và dán kết quả ngắn (chỉ lỗi) vào báo cáo; không báo "xong" nếu một mục đỏ hoặc chưa chạy (ghi rõ mục nào chưa chạy và vì sao):
- `scripts/ngoaingu/check-active-contrast.js` (trạng thái active/đang đọc, tim, loa)
- `scripts/check-contrast.js`
- `scripts/ngoaingu/check-fs-squeeze.js` (fs 1–4; thêm `--click=` để mở màn con)
- `scripts/ngoaingu/check-inclusive.js` (P1:0 P2:0)
- `scripts/ngoaingu/check-console.js`
- `scripts/ngoaingu/check-card-center.js` nếu đụng thẻ/danh sách; `check-card-layout` 8 luật nếu đụng thẻ từ
- Ảnh trước/sau: **375×553 và 390×664, sáng + tối, fs1 và fs4**. Theme sáng phải THẬT sự sáng: đo màu nền ảnh/`getComputedStyle(body).backgroundColor`, nếu tối thì thiết lập theme sai, làm lại.
- Phải TỰ NHÌN ảnh. Ảnh tối fs1 không đủ.

## E. Báo cáo của agent phải có
Nguyên nhân gốc; danh sách MỌI nơi dùng cùng component và đã kiểm; tệp sửa; kết quả từng check; ảnh trước/sau; việc chưa làm/chưa chắc. Không giấu lỗi có sẵn nhưng cũng không tự sửa ngoài phạm vi được giao.

## F. Cấm
Màu cứng thay biến; `!important` để thắng luật mà không sửa luật; `setTimeout` để che nháy; sửa HTML sinh tay; vá một trang khi lỗi thuộc component chung; báo xong khi chưa chạy cổng D; commit/deploy (việc của Opus khi user yêu cầu).

## Brief mẫu (Opus dán đầu mọi việc giao diện mobile)
> Đọc `docs/MOBILE-AGENT-GATE.md`, `docs/MOBILE-LAYOUT-RULES.md`, `docs/MOBILE-STYLE-V3.md` trước. Tìm họ lỗi cùng gốc và sửa ở component chung. Chạy cổng mục D. Báo theo mục E. Việc: …
