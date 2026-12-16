# Quy tắc layout MOBILE (bắt buộc — chủ site đã báo lặp lại nhiều lần)

Áp cho mọi trang/khu trên điện thoại (Ngoại Ngữ trước, các khu khác khi làm lại). Đọc TRƯỚC khi sửa giao diện ≤600px; kiểm từng dòng trước khi báo xong.
Chi tiết kỹ thuật + API component: docs/AUDIT-NGOAINGU-MOBILE.md (§4–§14).
**Cách LÀM một màn đúng phong cách hiện tại (quy trình, nạp CSS, số đo, thành phần mẫu, bài học): [MOBILE-STYLE-V3.md](MOBILE-STYLE-V3.md) — đọc cùng tệp này.**
**Thẻ từ / Từ điển / slide: 8 luật bất biến ở MOBILE-STYLE-V3.md §7, chạy `scripts/ngoaingu/check-card-layout.js` trước khi báo xong.**

## 1. Chiều dọc là thứ quý nhất
1. Điện thoại có thanh địa chỉ + thanh công cụ trình duyệt: vùng nhìn THẬT chỉ ~375×553 (iPhone SE Safari), 390×664 (iPhone 14), 360×600 (Android).
   Luôn kiểm các cỡ này, không chỉ 375×667/390×844 của DevTools.
2. Mỗi trang vừa **1 màn hình** kiểu app; danh sách dài cuộn TRONG vùng của nó, đáy vùng cuộn sát đáy màn (chừa `--m-fab-safe` cho linh vật). Không dải trống chết.
3. Chiều cao bố cục dùng `100dvh` (có `100vh` fallback đứng trước), không dùng `100vh`/innerHeight cố định. Có `@media (max-height:600px)` siết gọn.
4. Không padding/khoảng trống thừa. Không hàng nào chỉ chứa 1 nút nhỏ (ví dụ một hàng riêng chỉ để nút 🌐) — nút phụ phải ghép vào hàng đã có.

## 2. Không tiêu đề, không thanh thừa
5. Trang chính mobile **KHÔNG có dòng tiêu đề trang** (kể cả thanh 44px). h1 giữ cho SEO bằng visually-hidden (clip), không display:none.
6. **KHÔNG tab bar đáy.** Điều hướng duy nhất = nút linh vật nổi (+ huy hiệu "?") bấm xổ menu; nút ← về, 🔥⚡, cài đặt nằm trong menu đó.
7. Chọn ngôn ngữ học: KHÔNG hàng 3 thẻ English/日本語/한국어 — dùng MỘT nút 🌐 tròn 40px ghép vào hàng đầu nội dung (cạnh ô tìm/hàng lọc) hoặc thanh trên mFs.

## 3. Bấm vào = toàn màn hình, tối giản
8. Bấm vào một mục → mở **toàn màn hình** (`mFs`), không để trang ngoài làm rối. Màn đó chỉ có: thanh trên (đóng + tiêu đề, ⋯), ≤1 hàng điều khiển,
   nội dung chính thấy ngay, ≤2 nút ở dưới. Tiêu đề chỉ xuất hiện ở đây.
9. **Mỗi màn chỉ 1 linh vật.**

## 4. Phẳng nhưng không trơ
10. Giữ **khung thẻ** cho nội dung chính (nền `--panel`, bo 24, bóng nhẹ nhuốm màu nhấn) — bỏ thẻ thì "nhìn chán".
11. Danh sách/cài đặt có ô icon màu (SVG trắng trên ô màu bo 9px, kiểu Cài đặt iOS) + trạng thái nhấn; không danh sách chữ trơn.
12. Một màu nhấn theo bạn đồng hành; không glow/gradient lòe loẹt/viền màu dày.
13. Chữ không bao giờ bẻ giữa từ (từ to dùng clamp + thu nhỏ bằng JS, icon xuống hàng chứ không bẻ chữ). Vùng chạm ≥ 40px.

15. Ít khung lồng: trong một thẻ không đóng hộp từng phần (câu ví dụ, ô JA/KO, nút viền) — dùng vạch/nền nhạt. Hàng icon không được rớt lơ lửng một mình.
16. Nút chuyển ‹ › và bộ đếm (8/20) không chiếm hàng riêng: bộ đếm vào thanh trên, ‹ › nổi ở mép thẻ + vuốt ngang. Liên kết phụ (nguồn, YouGlish…) vào ⋯.
17. Nội dung chính nằm TRỌN giữa thanh trên và thanh dưới ở 375×553 — không cắt đáy, không đè nút dưới.
18. Nội dung ít thì CĂN GIỮA DỌC hoặc giãn thẻ cho cân — không dồn hết lên trên để trống nửa dưới ("vừa 1 màn" ≠ "để trống nửa màn").
19. Công cụ "✓ đạt" chỉ là điều kiện cần. Báo xong khi đã tự NHÌN ảnh 375×553 và trả lời được: có hàng thừa? khoảng trống chết? khung lồng? viền bị cắt?
20. Ẩn header/thanh cũ trên mobile thì phải dời MỌI chức năng của nó ra chỗ thấy được (menu linh vật / sheet Tôi) và bấm thử từng cái —
    đừng "bấm hộ" nút nằm trong vùng đã ẩn (bộ chọn bạn đồng hành từng mở ra kích thước 0). Nút nổi (🌐…) không được đè lên thanh của màn toàn màn hình.

21. Mọi màn phải có đường lui thấy được (‹ của mFs, menu linh vật, hoặc ‹ riêng khi linh vật bị ẩn). Cài đặt đổi tại chỗ, không đóng sheet/màn sau mỗi lần đổi.

## 5. Theme
14. Chọn bạn đồng hành (`ng-rp-persona`) đổi theme → màu CHỈ dùng biến (`--accent`, `--on-accent`, `--panel`, `--line`, `--ink`, `--muted`, `--bg`, `--dk-cta`…).
    Kiểm sáng + tối + ít nhất persona cafe-order. Nút nền màu nhấn ở chế độ tối dùng `--on-accent`/`--dk-cta`.

## 6. Kiểm trước khi báo xong (bắt buộc)
```
NODE_PATH=<puppeteer-core> node scripts/check-mobile-layout.js <trang…> --theme=both [--click=sel] [--ls=ng-rp-persona=cafe-order]
NODE_PATH=<puppeteer-core> node scripts/check-mobile-layout.js <trang…> --w=375,390,360 --h=553,664,600 --theme=both
NODE_PATH=<puppeteer-core> node scripts/check-contrast.js <url…> --theme=both --w=375 [--click=sel]
NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-fs-squeeze.js <đường dẫn…> [--click=sel]… [--eval=js] [--fs=1,2,3,4] --size=375x553,390x664
```
**Chữ lớn (fs 2–4): chạy check-fs-squeeze.js cho MỌI màn (danh sách, màn bài, quiz, kết quả, popup)** — bắt nút bị nén chữ (>2 dòng, rộng <84px, từ bị bẻ), chữ tràn/cắt, chồng nút/linh vật, vùng cuộn <30% màn, vùng chạm <44px. Quy ước: ở fs 2–4 thanh nút đáy xếp DỌC, mỗi nút một hàng.
Kiểm console toàn site (chạy khi sửa JS/mẫu dùng chung; bắt lỗi cú pháp ở js chung làm hỏng mọi trang): `NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-console.js [--only=/cong-cu/]` — mở mọi trang trong landing/ngoaingu + landing/en/ngoaingu ở 375×553, mở thêm menu linh vật + sheet Tôi, báo console.error / pageerror / requestfailed / HTTP ≥400 cùng máy chủ (bỏ API 401/502 do cần đăng nhập/dịch vụ giọng đọc), thoát mã 1 nếu có lỗi. Các check-* tắt hot-reload của máy dev (`/__reload` tải lại trang khi có tệp tĩnh đổi, làm phép đo chập chờn).
Kiểm cả trạng thái mở (menu linh vật, sheet Tôi, mFs, từ điển). Chụp ảnh ở 375×553 và TỰ NHÌN — gọn, cân đối, không hàng thừa mới xong.
Không giấu/xoá tính năng để qua kiểm. Lỗi khó thì giao Agent sửa theo nhóm tệp, không vá tay từng chỗ.
