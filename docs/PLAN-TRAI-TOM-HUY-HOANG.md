# PLAN: web Trại Tôm Giống Huy Hoàng
Lập 25/12/2026. CHƯA code, chờ user duyệt và trả lời §10.

## 1. Trại và mục tiêu
- Theo biển hiệu: **Trại Tôm Giống Huy Hoàng**, Vĩnh Thuận, Vĩnh Thạnh, Lấp Vò, Đồng Tháp. ĐT 0376 337 151. Logo tròn: tôm đỏ, chữ HH, sóng xanh dương.
- Địa chỉ hành chính: từ đợt sắp xếp 2025, xã Vĩnh Thạnh gộp vào **xã Lấp Vò** [6]. Web ghi địa chỉ quen thuộc như biển, kèm tên xã mới (chờ trại xác nhận).
- **Loài: giả định là tôm càng xanh** (*Macrobrachium rosenbergii*), vì trại ở vùng nước ngọt. Phải hỏi trại trước khi code. Nếu là tôm thẻ/sú thì phần 3D, số liệu và công cụ tính đều phải đổi.
- Khách chính: bà con nuôi tôm ao và ruộng lúa ở miền Tây, xem bằng điện thoại ngoài nắng, mạng yếu.
- Web phải làm được 3 việc: (1) khách **gọi/nhắn Zalo đặt giống** trong 1 chạm; (2) tin trại vì thấy rõ quy trình và ảnh thật; (3) quay lại vì có hướng dẫn và công cụ tính dùng được.

## 2. Sơ đồ trang
| Trang | Nội dung | Việc chính |
|---|---|---|
| `/` Trang chủ | Phim cuộn 3D "Từ trứng tới ao" (§3), con giống đang có, cách đặt, ảnh trại, bản đồ | Gọi / Zalo |
| `/tom-giong/` | Loại giống (cỡ, toàn đực hay thường), cách chọn giống khoẻ, giá do trại nhập hoặc "Gọi để biết giá" | Đặt giống |
| `/cham-soc/` | Chăm tôm con: nước, cho ăn, thay nước, lịch từng ngày | Đọc, in, lưu |
| `/van-chuyen/` | Chở tôm con, tôm giống lớn, tôm bố mẹ; thả giống; công cụ tính số bao | Tính số bao |
| `/lam-ao/` | Ao đất, ruộng lúa, ao ương; cải tạo, bón vôi, gây màu nước; ao 3D cắt lớp | Tính vôi, số con |
| `/benh/` | Tra bệnh theo dấu hiệu nhìn thấy, có ảnh | Gọi hỏi trại |
| `/lien-he/` | Bản đồ, chỉ đường, giờ làm việc, mẫu đặt giống | Gửi |
Thanh đáy ở điện thoại: Trang chủ · Kỹ thuật · Tính nhanh · **Gọi**. Màn chật thì chỉ còn icon.

## 3. Hiệu ứng tôm 3D
Một cảnh 3D chạy suốt trang chủ, cuộn tới đâu tôm lớn tới đó. Mỗi chặng một câu ngắn và một nút sang trang chi tiết.
1. **Mở màn:** nước xanh ngọc, nắng xuyên. Tôm càng xanh bơi từ xa tới sát màn hình, râu quét ngang, càng vươn ra. Tên trại và nút Gọi hiện ngay, không chờ 3D.
2. **Tôm mẹ ôm trứng:** máy quay hạ xuống bụng tôm. Trứng đổi màu cam → nâu → xám nâu trước khi nở [1].
3. **Ấu trùng:** hàng trăm chấm sáng trôi, thân lộn ngược; 11 giai đoạn trong nước lợ 12‰ [1][2]. Kéo thanh để xem từng giai đoạn.
4. **Hoá tôm con (PL):** lật người, bắt đầu bò và bám đáy; dài khoảng 7–8 mm [1].
5. **Lên đường:** tôm con vào bao, bơm oxy, xếp thùng xốp, xe chạy.
6. **Thả ao:** bao nổi trên mặt ao, miệng bao mở, tôm bơi ra; ao cắt lớp thấy bùn, giá thể, quạt nước.
7. **Trưởng thành:** tôm lớn càng xanh, lột xác một lần, dừng ở nút Đặt giống.

**Chạm để nghịch:** xoay tôm; chạm từng bộ phận (chuỳ, râu, càng, chân bơi, đuôi quạt) hiện tên và công dụng; rải thức ăn thì tôm bò tới; chạm nhẹ thì tôm búng đuôi lùi lại.

**Mô hình đã tìm được:**
- Tôm lớn: "Macrobrachium Rosenbergii" của BlueMesh, Sketchfab, **CC BY**, 55.688 tam giác, có 1 chuyển động [7]. Đã xem ảnh: đẹp, đúng loài. Phải ghi tên tác giả. Chưa tải về, chưa xem chuyển động có hợp cảnh bơi không.
- Dự phòng: 10 bản quét tôm càng sông Nhật Bản, CC0 (ffish.asia), 205–1.128 nghìn tam giác. Khác loài, chỉ dùng tham khảo.
- Tự dựng: ấu trùng, tôm con, trứng, bao, thùng xốp, ao. Dựa theo hình trong cẩm nang FAO, không chép hình.

**Chuyển động tự làm bằng code:** sóng chân bơi, râu đong đưa, búng đuôi, lột xác (vỏ mờ tách khỏi thân). Nếu xương của mô hình không cho làm thì dùng chuyển động có sẵn.

**Máy yếu, mạng yếu, hoặc bật giảm chuyển động:** thay 3D bằng ảnh tĩnh từng chặng; nội dung vẫn đủ.

## 4. Nội dung kỹ thuật: số liệu đã có nguồn
Trang nào cũng ghi nguồn. **Người của trại phải đọc duyệt trước khi đăng**; số của trại khác nguồn thì ghi theo trại và nói rõ là kinh nghiệm trại.

### 4.1 Ương tôm con
| Việc | Số liệu | Nguồn |
|---|---|---|
| Nước ương | mặn 12‰, 28–31°C, pH 7,0–8,5, kiềm 80–120 mg/L, oxy > 5 mg/L | [2] |
| Khí độc | TAN < 1,5 mg/L; N-NO2 < 0,2 mg/L | [2] |
| Mật độ ấu trùng | 150–200 con/L | [2] |
| Cho ăn | Artemia từ ngày 2; thức ăn tổng hợp từ ngày 9–10; Moina từ ngày 12–14 | [2] |
| Thay nước | từ ngày 8–9, mỗi 2 ngày thay 20–30% | [2] |
| Thời gian, tỷ lệ sống | trung bình 24 ngày; 51–53% tới PL12 | [2] |
| Ngọt hoá | xả nước ngọt từ từ trong 12 giờ, không chuyển đột ngột | [1] |

### 4.2 Tôm bố mẹ (giống toàn đực)
- Tôm bố 60–80 g; tôm mẹ là "cái giả", ghép khi đạt 15–20 g; tỷ lệ 1 đực : 3 cái; 5 con/m² sau khi ghép [2].
- Tôm phải xét nghiệm âm tính virus MrNV (bệnh đục cơ) [2].
- Ấp trứng: độ mặn từ 5‰ tăng dần tới 10‰; tôm có trứng cùng màu thì ấp chung bể [2].

### 4.3 Vận chuyển
| | Tôm con (PL) | Nguồn |
|---|---|---|
| Bao | 2 lớp, 1/3 nước, 2/3 oxy, bo góc bao để tôm không kẹt | [1] |
| Mật độ | 250–400 con/L; bao 45×80 cm chứa 8 L: khoảng 2.000–3.000 con | [1] |
| Nhiệt độ | chuyến dưới 6 giờ: 20–25°C; dài hơn: 20–22°C | [1] |
| Thời gian | tới ít nhất 16 giờ đường bộ | [1] |
| Nước trong bao | lấy chính nước bể đang giữ; nước lạ làm tôm lột xác và ăn nhau | [1] |
| Tuổi | PL 7 ngày chịu đường xa tốt hơn hẳn PL 1 ngày | [1] |
- **Thả giống:** sáng sớm hoặc chiều mát, ngâm bao 15–20 phút rồi cho nước ao vào từ từ [3]. pH ao lệch quá 0,5 thì phải tập cho tôm quen trong một ngày [1]. Lệch mặn từ 5‰ trở lên thì thuần, trung bình 4‰ mỗi giờ [3].
- **Tôm giống lớn (tôm lóng) và tôm bố mẹ:** CHƯA có số mật độ bao đúng loài. Lấy từ trại hoặc giáo trình Đại học Cần Thơ (mục "Vận chuyển tôm giống", tr. 96; lần này tải không được). Không điền số đoán.

### 4.4 Làm ao
| Việc | Số liệu | Nguồn |
|---|---|---|
| Ao nuôi 2 giai đoạn | giai đoạn 1: 500–2.000 m²; giai đoạn 2: 2.000–5.000 m²; có ao lắng | [3] |
| Đáy ao | bùn còn 15–20 cm, phơi 5–7 ngày tới nứt chân chim | [3] |
| Vôi | phơi được đáy: 7–10 kg/100 m²; không phơi được: 15–20 kg/100 m², ngâm 3–5 ngày rồi xả | [3] |
| Nước trước khi thả | pH 7–7,5; kiềm 80–120 mg/L; trong 30–40 cm; màu xanh vỏ đỗ | [3] |
| Ngưỡng khi nuôi | 28–31°C; pH 7,0–8,5; oxy 3–7 mg/L; dưới 12°C chết, trên 35°C stress | [1] |
| Mật độ ương giai đoạn 1 | 150 con/m² | [3] |
| Ruộng lúa | mương bao rộng 3–4 m, sâu 0,8–1 m; lưới rào 0,5–0,7 m; 2–3 con/m² | [4] |

**Các nguồn chưa khớp, phải hỏi trại:** lượng vôi (FAO 1.000 kg/ha đá vôi, tức 10 kg/100 m²; ruộng lúa ở [4] chỉ 10–15 kg/1.000 m²); độ kiềm (FAO 20–60, Việt Nam 80–120); có phơi đáy ở đất phèn hay không ([4] dặn không phơi quá khô).

### 4.5 Bệnh
- Từ [2]: đục cơ (MrNV/XSV), đốm đen, ăn mòn phụ bộ, đen mang, nguyên sinh động vật bám.
- Đục cơ: chết có thể tới 100% ấu trùng trong 2–3 ngày, **thuốc không hiệu quả**, chủ yếu phòng [2].
- Trang bệnh chỉ nêu dấu hiệu, cách phòng và "gọi cán bộ thú y". Không ghi liều kháng sinh/hoá chất cho khách tự pha.

### 4.6 Chọn giống khoẻ
Đều cỡ trên 90%, bám thành bể, lội ngược dòng, ruột đầy [3]. Thử ở nhà: xoáy nước trong thau, tôm khoẻ không bị cuốn vào giữa [4].

## 5. Công cụ tính (chạy trên máy khách, không cần mạng)
1. **Số bao cần chở:** số con + số giờ đi → số bao, nhiệt độ, nhắc đá lạnh. Ví dụ 50.000 con, 2.000–3.000 con/bao: 17–25 bao.
2. **Số con cần mua:** diện tích × kiểu nuôi (ruộng lúa, ao ương).
3. **Vôi:** diện tích × tình trạng đáy → khoảng kg.
4. **Thuần mặn:** độ mặn bao và ao → số giờ.
5. **Thức ăn tháng đầu:** theo 100.000 con: ngày đầu 1,2 kg, sau đó tăng dần theo tuần [3].
Kết quả luôn là một khoảng, có nguồn, và nút "Gửi kết quả qua Zalo cho trại".

## 6. Giao diện
- Màu từ biển và logo: xanh lá đậm + vàng kem; đỏ tôm chỉ để nhấn; xanh nước cho cảnh 3D. Vẽ lại logo thành SVG (ảnh biển quá nhỏ), cần trại duyệt.
- Chữ to, câu ngắn, tiếng Việt miền Tây dễ hiểu: "tôm con" đứng trước, "PL" trong ngoặc. Nền sáng, tương phản cao vì xem ngoài nắng.
- Nút Gọi luôn nằm ở vùng ngón cái, không che nội dung.
- Điện thoại 375×553: mỗi chặng một màn. iPad dọc: cảnh trên, chữ dưới; iPad ngang và máy tính: cảnh một bên, chữ một bên. Chật thì đổi bố cục, không ép nén.

## 7. Kỹ thuật
- **Dự án và tên miền riêng**, không nằm trong nightplay.vn: đây là web kinh doanh của trại, để chung thì khách lẫn với game và Google khó hiểu. Dùng lại cách làm của Vũ Trụ/Titanic (three.js, nén mô hình, tự hạ độ nét, bộ kiểm).
- HTML tĩnh trên Cloudflare Pages. Mỗi trang một thư mục; HTML ≤ 300 dòng, JS/CSS ≤ 400. Giá và loại giống nằm ở một tệp `du-lieu/giong.json`.
- Đặt giống bản đầu: nút gọi và Zalo soạn sẵn nội dung, không lưu dữ liệu khách. Mẫu đặt có lưu trữ để pha sau.
- Ngân sách: chữ và nút Gọi hiện dưới 2,5 giây ở 4G chậm; toàn trang chủ ≤ 4 MB kể cả 3D (mô hình gốc 31 MB, phải nén ảnh vân xuống 1K và nén lưới); iPhone thường ≥ 50 hình/giây; 3D chỉ tải sau khi phần chữ đã hiện.
- Tìm kiếm: trang riêng cho "tôm càng xanh giống Đồng Tháp", "mật độ thả", "cách chở tôm giống"; dữ liệu LocalBusiness, bản đồ; hướng dẫn trại lập Google Business.

## 8. Các pha
| Pha | Làm gì | Đạt khi |
|---|---|---|
| T0 | Trại trả lời §10, gửi ảnh thật; tải và thử mô hình tôm trong một trang trống | Tôm bơi đẹp trên iPhone, nén ≤ 2 MB |
| T1 | Trang chủ tĩnh + tôm mở màn + gọi/Zalo + bản đồ | **Đưa lên web dùng được ngay** |
| T2 | Phim cuộn đủ 7 chặng, chạm bộ phận | Bạn xem ảnh/video và duyệt |
| T3 | Trang chăm sóc, vận chuyển, làm ao, bệnh + 5 công cụ tính | Trại duyệt từng con số |
| T4 | Ao 3D cắt lớp, lột xác, rải thức ăn | ≥ 50 hình/giây |
| T5 | Tìm kiếm, tốc độ, đủ cỡ máy | Điện thoại, iPad, máy tính, dọc/ngang, chữ lớn đều đạt |
Mỗi pha: agent Sonnet code, Opus xem ảnh thật và duyệt.

## 9. Rủi ro
- Ghi sai kỹ thuật làm bà con mất tiền: mọi số có nguồn, trại duyệt, công cụ trả về khoảng.
- Không tự viết "sạch bệnh", "toàn đực 100%", "đạt chuẩn" khi trại chưa có giấy tờ chứng minh.
- Cơ sở sản xuất/ương giống cần giấy chứng nhận đủ điều kiện [5]; chở giống ra khỏi tỉnh có quy định kiểm dịch, đã sửa nhiều lần. Đọc bản đang hiệu lực trước khi viết phần này.
- Không có ảnh thật thì web kém tin cậy; không dùng ảnh trại khác hoặc ảnh AI giả làm trại.

## 10. Cần chốt
1. Trại bán **tôm càng xanh** phải không? Toàn đực, thường, hay cả hai? Có bán loài khác không?
2. Web riêng, tên miền riêng (đề xuất), hay để tạm trong nightplay.vn?
3. Số trên biển có dùng Zalo không? Có công khai giá không?
4. Có ảnh/video thật của trại, bể ương, lúc đóng bao, và file logo gốc không?
5. Trại đã có giấy chứng nhận, phiếu xét nghiệm nào để đưa lên?
6. Bao đóng thường chứa bao nhiêu con, chở xa nhất mấy giờ? Tôm giống lớn và tôm bố mẹ chở thế nào?

## Nguồn
[1] FAO, *Farming freshwater prawns*, Technical Paper 428 (2002): https://www.fao.org/4/y4100e/y4100e.pdf
[2] Cục Thủy sản / Viện NCNTTS II (2024), quy trình sản xuất giống tôm càng xanh toàn đực: https://khuyennongvn.gov.vn/data/documents/0/2024/11/20/hangweb/tomcangxanh-toanduc-quytrinh.pdf
[3] Tạp chí Thủy sản Việt Nam (4/2022): https://thuysanvietnam.com.vn/quy-trinh-nuoi-tom-cang-xanh-toan-duc-hai-giai-doan/
[4] Tép Bạc, nuôi tôm càng xanh trong ao đất: https://tepbac.com/technical/full/351/mot-so-luu-y-ky-thuat-khi-nuoi-tom-cang-xanh-trong-ao-dat
[5] Cổng dịch vụ công, thủ tục 1.003821 (mới đọc qua kết quả tìm kiếm): https://dichvucong.gov.vn/p/home/dvc-chi-tiet-thu-tuc-hanh-chinh.html?ma_thu_tuc=1.003821
[6] Nghị quyết 1663/NQ-UBTVQH15 (mới đọc qua kết quả tìm kiếm): https://thuviennhadat.vn/phap-ly-nha-dat/cap-nhat-ten-xa-phuong-moi-tinh-dong-thap-va-tien-giang-sau-sap-nhap-tinh-xa-tai-nghi-quyet-1663-687032.html
[7] Mô hình tôm: https://sketchfab.com/3d-models/none-fbeca11a9b524df0b43f341d4152cc69
Bản lưu: /Users/lap60775/a4b/luu-phien-24-12/trai-tom/ (ảnh biển, quy trình [2], ảnh mô hình).

## 11. CHỐT 25/12 (user) - thay các mục trên nếu khác
- Đặt TẠM ở `nightplay.vn/tomgionghuyhoang` cho user thử. Thư mục `landing/tomgionghuyhoang/`, nhánh `tom-giong`, worktree `/Users/lap60775/a4b/game-tom`. Không gắn vào menu/sitemap/trang Mới nào của nightplay; `noindex`. Không nút Góp ý, không linh vật, không chữ "nightplay" trên trang.
- **Trang CÓ MENU RIÊNG của trại** (user sửa lại 25/12); chỉ là nightplay không gắn liên kết tới đây. Làm nhiều trang con đúng §2: `/tomgionghuyhoang/` (trang chủ, phim cuộn 3D) + `tom-giong/ cham-soc/ van-chuyen/ lam-ao/ benh/ lien-he/` + `tinh-nhanh/` (5 công cụ).
  - Điện thoại: thanh đáy 5 mục Trang chủ · Kỹ thuật · Tính nhanh · Liên hệ · **Gọi** (nổi bật). Bấm Kỹ thuật mở tấm trượt: Tôm giống, Chăm sóc, Vận chuyển, Làm ao, Bệnh. Màn chật/cỡ chữ lớn thì chỉ còn icon.
  - iPad ngang + máy tính: thanh đầu trang có logo, đủ mục, nút Gọi. Mục đang xem được đánh dấu. Zalo ở Liên hệ, cuối mỗi trang và cuối phim.
- Loài: **tôm càng xanh TOÀN ĐỰC** (user xác nhận 25/12, thay giả định ở §1 và câu 1 của §10). Không viết giá, chứng nhận, "sạch bệnh", "100% toàn đực", số năm kinh nghiệm: chưa có thì để câu "Gọi trại để hỏi". Không dùng ảnh trại giả.

### Hợp đồng 3D <-> nội dung
`js/tom3d/index.js` (module, three.js nạp từ `/vu-tru/lib/three.module.min.js`):
`export async function mount(canvas, { reduced, onPart, onReady, onFail }) -> { setProgress(p), setActive(bool), resize(), flick(), feed(xNdc, yNdc), highlight(partId|null), stage(), dispose() }`
- `p` số thực 0..6 (7 chặng §3: 0 mở màn, 1 tôm mẹ ôm trứng, 2 ấu trùng, 3 hoá tôm con, 4 lên đường, 5 thả ao, 6 trưởng thành). Phần lẻ = tiến độ chuyển chặng. Cuộn ngược cũng đúng.
- `onPart({ id, x, y })` khi chạm bộ phận; id: chuy, rau, cang, chan-bo, chan-boi, duoi, mat, giap.
- Vùng an toàn chữ: phần 3D để trống 38% dưới ở màn dọc, 42% bên TRÁI ở màn ngang (chủ thể nằm phần còn lại).
- Nền cảnh do 3D vẽ (nước). Không WebGL/`reduced`: gọi onFail, nội dung tự hiện ảnh tĩnh `img/canh-0..6-{doc,ngang}.webp` do agent 3D chụp từ chính cảnh.
- Chia tệp: agent 3D chỉ sửa `js/tom3d/`, `models/`, `img/canh-*`, `thu-3d.html` (trang thử, không đưa vào build), `scripts/tomgiong/3d/`. Agent nội dung sửa phần còn lại.

## 12. HƯỚNG MỸ THUẬT (user 25/12: "layout hiện đại, đừng làm web sinh viên")
Cảm giác: phim tài liệu thiên nhiên + trang sản phẩm cao cấp. Nước sâu, ánh nắng, con tôm là ngôi sao; chữ ít, to, tự tin.
**Chữ:** hai cỡ tương phản mạnh. Tiêu đề lớn (điện thoại 36–44px, máy tính 72–120px, đậm vừa, dòng khít 1.0–1.1, đủ chỗ dấu tiếng Việt), thân 17–19px dòng 1.6, dài tối đa 65 ký tự. Căn TRÁI là chính. Con số quan trọng rất lớn (vd "20–22°C") đi với một câu ngắn.
**Màu:** nền chia theo chương: nước xanh rêu đậm (#06251c quanh đó) ở phim và chương nhấn; nền sáng ngà ấm cho phần đọc; vàng kem của biển hiệu cho nút chính và số; đỏ tôm chỉ vài chấm. Không quá 1 màu nhấn trên một màn.
**Bố cục:** lưới 12 cột ở máy tính, lệch có chủ ý (hình tràn mép một bên, chữ một bên), mỗi chương một kiểu khác nhau, khoảng thở rộng (96–160px máy tính, 56–72px điện thoại). Hình minh hoạ lớn chiếm nửa màn trở lên, không phải icon nhỏ. Chuyển chương bằng đổi nền/đường mực nước, không bằng khung.
**Chuyển động:** ít, có nghĩa: mực nước dâng, số đếm khi tới, hình kỹ thuật vẽ dần theo cuộn, nút nhấn phản hồi. Không hiện từng khối kiểu trượt lên hàng loạt.
**Trang con:** mở bằng hình minh hoạ lớn + một câu trả lời thẳng điều bà con cần, rồi các bước. Ví dụ Vận chuyển: bao tôm lớn cắt lớp giữa màn, cuộn thì nước/oxy/tôm/đá lần lượt được chỉ tên. Làm ao: mặt cắt ao tràn ngang màn. Chăm sóc: dòng 24 ngày kéo ngang/dọc với tôm lớn dần.
**Tính nhanh:** như một công cụ thật: chọn việc, thanh trượt/ô số lớn, kết quả cập nhật ngay bằng số rất to + hình (vd số bao xếp ra).

**CẤM (dấu hiệu web sinh viên/mẫu có sẵn):** hàng 3–4 thẻ bo góc bằng nhau có icon; banner chữ giữa + 2 nút; băng chuyền ảnh; chữ căn giữa cả đoạn; viền + bóng đổ khắp nơi; gradient cầu vồng/tím; emoji làm icon; nhãn chữ hoa nhỏ trên mỗi tiêu đề; chữ chạy; số liệu khoe khoang; chân trang 4 cột đầy link; ảnh kho; nhiều phông; bo góc quá tròn mọi thứ; mọi chương cùng một khuôn.
**Tự chấm:** nhìn ảnh đen trắng thu nhỏ vẫn thấy rõ đâu là chính; che logo vẫn nhận ra là trại tôm; không có hai chương liền nhau cùng khuôn.
**Cổng duyệt:** làm Trang chủ (có nền nước tạm nếu 3D chưa xong) + Vận chuyển ở 390x844 và 1440x900 TRƯỚC, gửi Opus xem; đạt mới làm trang còn lại.

## 13. NÂNG TRANG CON (user 25/12: "các trang khác ngoài trang chủ chưa đạt kỳ vọng")
**Chẩn đoán:** trang chủ là phim 3D nước sâu; trang con là tôm vẽ phẳng kiểu clip-art, mảng vàng/ngà trơn xếp chồng, chữ nhỏ trong khoảng trống lớn, chương nào cũng "tiêu đề + khối". Nhìn như hai trang web khác nhau.
**Nguyên tắc:** mọi trang cùng một thế giới với phim. Hình chỉ còn 2 loại: (a) ảnh kết xuất từ chính mô hình 3D, (b) ảnh thật của trại. BỎ hết tôm vẽ phẳng. SVG chỉ dùng cho đường chỉ dẫn, số đo, biểu đồ đặt ĐÈ LÊN hình (a)/(b).
**Nền:** nước xanh đậm có chiều sâu (ảnh nền kết xuất, tia nắng) là chính; ngà chỉ cho đoạn đọc dài; vàng kem chỉ cho nút, số lớn và kết quả, không làm nền cả chương. Chuyển chương bằng mực nước/độ sâu tối dần.
**Bố cục:** màn đầu mỗi trang là MỘT hình tràn màn, tiêu đề đè lên vùng tối của hình. Mỗi trang có một khoảnh khắc chính dính màn theo cuộn (sticky), phần còn lại ngắn. Bớt khoảng trống: khoảng cách chương máy tính ≤ 120px, điện thoại ≤ 56px. Chữ phụ ≥ 16px điện thoại, ≥ 18px máy tính. Mọi khối theo cùng một lề lưới.
**Khoảnh khắc chính từng trang:**
- tom-giong: con tôm con (PL) lớn trong suốt, cuộn thì soi lần lượt: ruột đầy, đều cỡ, bám thành, lội ngược dòng (đường chỉ mảnh + chữ ngắn), rồi ảnh thật ca/thau tôm tràn màn. Toàn đực: tôm đực càng xanh kết xuất lớn.
- cham-soc: một dòng nước chảy dọc 24 ngày; ấu trùng lớn dần thành tôm con (kết xuất từng giai đoạn), mốc ngày bám theo; ảnh thật ca ấu trùng; thông số nước thành thước đo.
- van-chuyen: bao tôm 3D giữa màn, cuộn thì chỉ nước, oxy, tôm, đá; ảnh thật bao và thùng xốp; bước thả ao dùng cảnh ao 3D.
- lam-ao: mặt cắt ao 3D tràn ngang, các mốc đo đặt trên hình; cải tạo ao là một ao đổi trạng thái theo 5 bước; ruộng lúa cùng kiểu.
- benh: con tôm 3D xoay được (dùng js/tom3d, chỉ trang này nạp 3D), chạm chỗ có dấu hiệu thì máy quay tới; không WebGL thì ảnh tĩnh. Dấu hiệu bệnh vẽ minh hoạ phải ghi "hình minh hoạ".
- lien-he: ảnh cổng trại tràn màn, số gọi, chỉ đường, mẫu tin Zalo gọn.
- tinh-nhanh: nền nước đậm, bộ nhập một bên, kết quả rất to; hình kết quả là bao/tôm/vôi kết xuất đổi theo số.
**Cổng:** làm tom-giong TRƯỚC, Opus xem ở 390x844 + 1440x900 rồi mới làm trang còn lại. Đặt cạnh trang chủ phải thấy cùng một bộ phim.
**Nhẹ:** trang con ≤ 1,5 MB ảnh ở điện thoại (trừ benh), webp, lazy, có srcset.
- **Nửa dưới trang chủ** cũng theo §13: thay thau tôm vẽ phẳng ("Bắt giống, nhìn bốn điều") bằng ảnh thật thau tôm hoặc hình kết xuất, bỏ nền vàng nguyên chương ở "Chở mấy bao?".
- Menu nổi + chân trang ảnh cổng trại: Opus đã duyệt 25/12, giữ. Còn chỉnh nhỏ: đường sóng không che đèn trên biển hiệu.
- **Thương hiệu và mạng xã hội (user đưa 25/12):** TikTok chính https://www.tiktok.com/@phuocthanhvlute (tên "TÔM CÀNG XANH GIỐNG HUY HOÀNG", trùng số trại), Facebook https://www.facebook.com/phuoc.thanh.890007. Đưa hai liên kết này cạnh YouTube ở Liên hệ và chân trang. Tên trên biển vẫn là "Trại Tôm Giống Huy Hoàng"; dòng phụ dưới tên: "Tôm càng xanh giống Huy Hoàng".
- **Ảnh thật đợt 2** (sạch, không dấu chèn, 540x960): luu-phien-24-12/trai-tom/anh-that/goc/tt-*.jpg. Ưu tiên hơn đợt 1: cổng trại ban ngày, khu tôm mẹ, bể ương, bao in tên trại, mẫu tôm con, tôm trong nước cạn, hoàng hôn trên sông. Ảnh rõ mặt người chỉ dùng khi trại đồng ý.
- Bao 3D nên in chữ hồng như bao thật của trại (tt-bao-in-ten-trai), không in mã QR.
- Địa chỉ: biển ghi "Vĩnh Thuận, Vĩnh Thạnh, Lấp Vò"; bao mới in "Ấp Hoà Thuận, Lấp Vò, Đồng Tháp". **Chốt 25/12: theo biển hiệu.**
- **Chốt 25/12 (user):** chỉ đường tới ghim "Trại Tôm Giống Huy Hoàng 2" https://maps.app.goo.gl/hyxo5xbfige7etDc9; ảnh có người (kéo lưới, lựa tôm mẹ) được dùng, thay câu "chỉ dùng khi trại đồng ý" ở trên.
- **Mờ viền (user 25/12):** mọi ảnh tan dần vào nền tự nhiên, không ảnh cắt vuông, không bo góc/viền/bóng. Dùng lớp chung css/mo-vien.css (.mo, .mo-2, .mo-duoi/-tren/-trai/-phai); biển hiệu, mặt người, con tôm luôn nằm trong vùng rõ.
- **Màu biển hiệu thật (user 25/12):** nền XANH DƯƠNG, chữ TRẮNG. Xanh lá/chữ vàng ở ảnh tối là do đèn (§6 suy màu từ ảnh đó là sai). Ảnh ban ngày: xanh ngọc ngả xanh dương, chữ trắng. Lời văn: "biển xanh chữ trắng".

## 14. MÀU TRANG CHỌN ĐƯỢC (user 25/12) - thay phần màu ở §6, §12, §13
Mặc định **duong** (bộ 3). Khách chọn 1 trong 4, áp cho TOÀN BỘ trang, nhớ ở localStorage `tom-mau`. Ảnh thử: luu-phien-24-12/trai-tom/anh/chon-mau.jpg.
| id | Tên hiện | --sau | --rung | --nga | --giay | --muc | --muc2 | --nuoc | --sang | --sang2 | --nhan (chữ nhấn trên nền đậm) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| duong | Xanh dương | #06203d | #0e3d6b | #e9f1f9 | #f8fbfe | #0a2340 | #41566e | #1766a8 | #f4f9ff | #bdd2e8 | #8cc8ff |
| ngoc | Xanh ngọc | #04262e | #0b4650 | #e8f3f4 | #f7fbfb | #0b2830 | #3d5a61 | #0f7285 | #f2fafa | #bcd8db | #8fe0dc |
| la | Xanh lá | #06251c | #0d3b2a | #f5efdd | #fbf8ee | #10261d | #43564c | #1d6f86 | #f5efdd | #c3d6cb | #f2d98b |
| dem | Đêm đỏ tôm | #0a1a2f | #173252 | #f3efe9 | #fbf9f6 | #0f2036 | #4a5767 | #1d5c8f | #f8f6f2 | #c3ccd8 | #ff9c80 |
`--kem` #f2d98b giữ ở cả 4 bộ, CHỈ cho nút Gọi và nút chính. Số lớn/chữ nhấn trên nền đậm dùng --nhan. Được tinh chỉnh nhẹ nếu tương phản không đạt.
**Hợp đồng kỹ thuật**
- `<html data-mau="duong|ngoc|la|dem">`, đặt bằng đoạn script rất ngắn trong head trước CSS (không chớp màu). Giá trị lạ thì về duong. Đổi màu: đặt data-mau, lưu, phát `window` event `doi-mau` (detail = id); các tab khác theo event storage. meta theme-color đổi theo.
- Mọi màu nằm trong css/mau.css. Tệp CSS/SVG khác KHÔNG ghi mã màu cứng cho nền, chữ, đường kẻ, lớp phủ; dùng var() và color-mix.
- 3D: js/tom3d có `setMau(id)`, đổi màu nước, tia nắng, sương, đáy; con tôm, bao, cảnh trên bờ GIỮ màu thật. mount đọc data-mau lúc đầu; trang gọi setMau khi có `doi-mau`.
- Ảnh tĩnh có nước, mỗi màu một bản: `img/canh/<id>/canh-N-{doc,ngang}.webp`, `img/kit/<id>/{nen-*,dan-bam-thanh}*.webp`; chỉ tải bản đang dùng. Nền nước gọi qua biến CSS trong mau.css.
- Ảnh thật của trại không đổi màu theo bộ.
**Chỗ chọn:** nút giọt màu nhỏ ở góc phải trên (điện thoại, trôi theo trang) và trên thanh đầu (máy tính); mở bảng 4 chấm màu có tên, bấm là đổi ngay, đánh dấu bộ đang dùng. Thêm một hàng "Màu trang" ở chân trang. Dùng được bằng bàn phím, vùng chạm ≥ 44px.

## 15. TÍNH NHANH - bố cục mới (user 25/12: "layout lại")
**Lỗi bản cũ:** kết quả nằm dưới, bị thanh nổi che ở 390x844; 5 nút khung vuông chiếm nửa màn; ô nhập như tờ khai; chữ lặp (nút "Chở mấy bao" rồi tiêu đề "Chở mấy bao?").
**Ý chính:** một công cụ, một màn, không cuộn. KẾT QUẢ ở trên, thật to, có hình; TAY CHỈNH ở dưới, trong tầm ngón cái. Nền nước theo bộ màu, không khung, không mảng màu trơn.
**Điện thoại (vừa đủ 375x553 và 357x700, trên thanh nổi), từ trên xuống:**
1. Dòng chọn việc: tiêu đề lớn chính là nút, "Chở mấy bao? ⌄"; bấm mở tấm trượt nền đậm liệt kê 5 việc (hình kit nhỏ + tên + một dòng tả). Vuốt ngang ở vùng kết quả cũng đổi việc; có 5 chấm nhỏ báo vị trí.
2. Kết quả: số rất to (72–96px) + đơn vị, một câu đọc được ngay ("50.000 con, đi 4 giờ: giữ mát 20–25°C"). Phía sau/cạnh là hình kết xuất đổi theo số.
3. Tay chỉnh: tối đa 2 đại lượng, mỗi cái một hàng: nhãn, nút −, số (chạm để gõ, bàn phím số), nút +, thanh kéo dày dễ bắt. Lựa chọn (ao đất/ruộng, phơi được/không) là 2–3 nút chữ liền nhau.
4. Nút "Gửi trại qua Zalo" và chữ nhỏ "Nguồn, cách tính" mở tấm trượt.
**iPad dọc:** như điện thoại, nới rộng. **Máy tính/iPad ngang, một màn:** trái là 5 việc xếp dọc bằng chữ lớn (đang chọn: đậm --nhan, không nền, không khung); giữa-phải là sân khấu: hình + số khổng lồ (140–200px); tay chỉnh nằm một dải ngang dưới sân khấu.
**Hình theo từng việc:** số bao = các bao kit xếp hàng, thêm bớt theo số (trên 24 bao thì gộp "x N"); số con = đàn pl-nho dày/thưa dần trên đáy ao; vôi = đống voi-cuc/voi-bao lớn nhỏ theo kg; thuần mặn = hai mực nước màu khác nhau tiến lại gần theo giờ; thức ăn = đường tăng 28 ngày, kéo ngày trên đường đó.
**Phản hồi:** số chạy mềm ≤ 200 ms, hình đổi cùng lúc; giảm chuyển động thì đổi tức thì. Đọc màn hình: aria-live nói câu kết quả sau khi dừng chỉnh.
**Giữ:** công thức và hàm tính trong js/tinh/*.js, kết quả là khoảng, nguồn, địa chỉ #so-bao/#so-con/#voi/#thuan-man/#thuc-an, bản không JS.
**§15b. Dãy chọn việc (user 25/12: 5 ô khung "hơi chán") - thay phần chọn việc ở trên:**
- Năm việc là NĂM VẬT THỂ 3D nổi trên một đường mực nước chạy ngang màn: bao tôm (chở) · đàn tôm con (mua) · đống vôi (vôi) · hai lớp nước mặn/ngọt (thuần) · sàng ăn (cho ăn). Không ô, không khung, không nền.
- Việc đang chọn: vật trồi lên khỏi mặt nước, to khoảng 1,8 lần, sáng rõ, có vòng sóng loang; tên đậm --nhan. Bốn vật kia nhỏ, chìm nửa dưới nước, mờ dịu, tên nhỏ --sang2.
- Đổi việc: vật cũ chìm xuống, vật mới trồi lên (khoảng 350 ms, transform/opacity), rồi chính vật đó thành hình kết quả ở sân khấu: đổi việc và kết quả là một cảnh liền, không phải tab + nội dung.
- Máy tính: mực nước ngang hết màn, 5 vật rải theo nhịp không đều. Điện thoại: vật đang chọn ở giữa, hai vật kề ló ở hai mép, vuốt ngang để đổi; tiêu đề "Chở mấy bao? ⌄" vẫn mở danh sách cho ai không vuốt.
- Bàn phím: mũi tên trái/phải; vai trò tablist đúng chuẩn; vùng chạm ≥ 44px; tên việc luôn hiện chữ, không chỉ hình. Giảm chuyển động: đổi tức thì.

## 16. CHẤT LIỆU (user 25/12: "mấy card 1 màu thêm hiệu ứng cho sang lên")
Không còn khối/chương/nút nào là một màu phẳng. Dùng css/chat-lieu.css, mọi màu lấy từ biến §14:
- `.cl-nuoc` (nền chương, sân khấu): chuyển sắc theo độ sâu từ --rung xuống --sau, quầng sáng mềm lệch một góc, vân sáng mặt nước (caustic) rất mờ 4–8% trôi chậm, hạt nhiễu mịn 2–3% để không bị sọc màu.
- `.cl-kinh` (bảng nổi, vùng tay chỉnh, tấm trượt, ô nhập): kính nước, nền trong pha --rung, mép trên bắt sáng một nét mảnh sáng dần rồi tắt, trong lòng hơi sáng ở trên, bóng mềm sâu bên dưới. Không viền đều bốn phía.
- `.cl-sang` (nền sáng): ngà/xanh rất nhạt có ánh nước loang, không trắng bệt.
- `.cl-nut` (nút chính): chuyển sắc nhẹ cùng tông, mép trên sáng, rê chuột có vệt sáng lướt một lần, nhấn thì lún nhẹ. Nút phụ: kính, không viền trắng đều.
- Máy tính: quầng sáng nghiêng nhẹ theo chuột trên .cl-kinh lớn. Điện thoại: không.
Tiết chế: một màn tối đa 2 lớp hiệu ứng động; không cầu vồng, không neon, không viền phát sáng, không bóng đổ khắp nơi. Chữ luôn đạt tương phản ở điểm sáng nhất của nền. Giảm chuyển động thì đứng yên. Không blur trên phim 3D; cuộn giữ ≥ 50 fps; ảnh vân ≤ 25 KB, lặp được.
Khối nào không cần là khối thì BỎ khối, để nội dung nằm thẳng trên nền nước.

**Nhịp nền (25/12, thay luật "chỉ một đoạn ngà" nếu có):** trắng ↔ màu trang XEN KẼ từng phần, mối nối là mực nước lượn. Lớp dùng chung css/tang-nen.css: tang-trang (kèm cl-sang), tang-sau, tang-mat, tang-song. Màu --mat, --mat-day, --mat-nhan ở css/mau.css (đủ 4 bộ). Đã áp trang chủ, Tôm giống.

## 17. BIỂU ĐỒ VÀ SƠ ĐỒ (user 25/12: "biểu đồ và sơ đồ cũng change luôn")
Không còn thanh màu phẳng, cột màu trơn, ô chữ nhật, sơ đồ hộp nối mũi tên. Biểu đồ là MỘT PHẦN CỦA CẢNH: nước, ống thuỷ tinh, mặt cắt ao, hình kit.
**Kiểu chung**
- Chất liệu thuỷ tinh/nước (§16), nét mảnh 1–1,5px, vạch chia nhỏ như dụng cụ đo thật. Một màu nhấn --nhan cho vùng đúng; phần ngoài mờ dịu. Không dùng riêng màu để phân biệt: luôn có chữ hoặc hình.
- Số quan trọng to và nằm ngay tại chỗ trên hình, không chú giải riêng, không lưới, không trục thừa.
- Vẽ dần khi cuộn tới (một lần, ≤ 900 ms); chạm/rê vào mốc thì hiện giá trị theo kiểu đường chỉ mảnh. Giảm chuyển động hoặc không JS: hiện sẵn đủ. Có câu mô tả cho trình đọc màn hình. Tỷ lệ phải đúng số liệu.
**Thay từng cái**
| Trang | Cũ | Mới |
|---|---|---|
| van-chuyen | thanh nhiệt 20/22/25° | nhiệt kế thuỷ tinh ngang lớn, cột lỏng dâng tới vùng đúng; bật "dưới 6 giờ / lâu hơn" thì vùng đổi 20–25 ↔ 20–22 |
| cham-soc | bảng thông số nước | dãy ống/dụng cụ đo cắm trong nước: nhiệt độ, độ mặn, pH, oxy, kiềm; vùng an toàn sáng lên |
| cham-soc, tinh-nhanh | cột thức ăn 4 tuần | một đường cong mặt nước dâng dần 28 ngày, kéo ngày thấy số kg, đàn tôm dưới nước lớn theo |
| lam-ao | ô vuông 2 giai đoạn | hai ao và ao lắng nhìn nghiêng từ trên, diện tích đúng tỷ lệ, dòng nước nối nhau |
| lam-ao | thanh nhiệt 12/28–31/35° | nhiệt kế đứng cắm trong ao: dưới 12° chết, 28–31° vừa, trên 35° sốc |
| lam-ao | mặt cắt ruộng SVG | cảnh ruong-lua của kit, số đo đặt trên hình |
| tom-giong | sơ đồ 1 đực : 3 cái | giữ hình tôm kết xuất, bỏ dấu hai chấm khô cứng, nối bằng một vệt nước |
| trang chủ | dãy icon bao | bao kit xếp trên mặt đất, gộp khi nhiều |
Phần dùng chung (nhiệt kế, đường cong nước, ống đo): css/bieu-do.css + js/bieu-do.js + scripts/tomgiong/bieu-do.js, do agent Chăm sóc/Vận chuyển viết.
**§17b. HIỆN ĐẠI (user nhấn 25/12) - ưu tiên hơn chữ "dụng cụ thật" ở trên:** không giả đồ vật (không bầu thuỷ ngân, ống nghiệm, vân gỗ, vạch chia dày). Tinh thần: màn hình đo của app sức khoẻ/thời tiết đời mới, đặt trong cảnh nước.
- Nhiệt độ: một dải ngang/dọc bo tròn, mảnh, chuyển sắc mềm lạnh → vừa → nóng theo bộ màu; vùng đúng dày và sáng hơn, một điểm trượt được, số rất to chạy theo điểm. Tối đa 3 mốc chữ.
- Thông số nước: các vòng cung mảnh (270°) cỡ khác nhau xếp lệch nhịp, số lớn ở giữa, vùng an toàn sáng; không xếp lưới đều.
- Thức ăn 28 ngày: đường cong mượt, vùng dưới là nước chuyển sắc trong dần, một điểm sáng kéo được, số kg to theo điểm; không cột, không lưới, chỉ ghi ngày 1, 7, 14, 21, 28.
- Sơ đồ: hình kết xuất lớn + đường chỉ mảnh + chữ to. Nhiều khoảng trống có chủ ý, chữ số dạng bảng (tabular-nums), chuyển động mềm kiểu lò xo nhẹ.

## 18. TRANG "TÀI LIỆU VÀ VIDEO" (user duyệt 25/12: "có")
Đường dẫn `/tomgionghuyhoang/tai-lieu/`, tệp `trang/tai-lieu.html`. Tên menu: "Tài liệu và video", nằm cuối nhóm Kỹ thuật và trong dãy liên kết chân trang.
**Bố cục (một mạch, không lưới thẻ, theo §13, §16):**
1. Mở đầu: video của trại chiếm sân khấu lớn, dưới là dải ảnh các video khác nối liền; chọn cái nào thì cái đó lên sân khấu.
2. Video dạy nuôi: nối theo đường nước 1 Làm ao, 2 Tôm giống, 3 Vận chuyển, 4 Chăm sóc, 5 Bệnh (dùng lại kiểu Cẩm nang). Mỗi video: ảnh bìa, tên, TÊN KÊNH, một câu.
3. Sách và tài liệu: danh sách chữ lớn, mỗi cuốn: tên, nơi phát hành, năm, ngôn ngữ, PDF/trang web, dung lượng, một câu đọc để làm gì. Mở bản gốc ở tab mới. KHÔNG chép lại, KHÔNG để tệp PDF trên máy chủ mình.
4. Cuối: chưa rõ thì Gọi/Zalo; {{nguonGon}}.
**Video:** ban đầu chỉ có ảnh bìa lưu sẵn (webp, trong img/) + nút phát; bấm mới nhúng youtube-nocookie.com. Tắt JS: bấm mở YouTube. Kiểm CSP/_headers của site có cho khung youtube-nocookie không; phải sửa ngoài thư mục trại thì báo Opus trước.
**Đã dò 25/12 qua oEmbed của YouTube (còn sống, đúng tên và kênh). CHƯA AI XEM NỘI DUNG**: YouTube chặn đọc tự động. Vì vậy câu mô tả chỉ được nói điều có trong TÊN video, không bịa nội dung, không viết "đã kiểm chứng".
- Của trại: pAtPcEOjQQQ Tôm càng xanh bố mẹ | GHylXj5Scd4 Giai đoạn ấu trùng | i3S8tlxs69c Ấu trùng ở trại | UDujM3PWX-o Post tôm càng xanh toàn đực | lKaYTVbeupQ Tôm giống càng xanh toàn đực. (mMc1RBlcQRk, 47A8TwuopuM, ihM3_Yw4X3c tên chỉ là ngày: đặt tên theo ảnh bìa, xem anh-that/goc/NGUON.md)
- Chung cách nuôi: f2mcHuGk3j8 Làm thế nào để nuôi tôm càng xanh hiệu quả (Truyền Hình Đồng Tháp) = video nổi bật.
- 1 Làm ao / ruộng: KN-QiWX7emk Nuôi trong ruộng lúa, Khuyến nông 29/6/2021 (Truyền Hình Đồng Tháp) | BbG-WFZvoWE Nuôi trong ao lót bạt (Truyền hình Tây Ninh) | QfJ11QHnvkA Vùng tôm - lúa (STV, kênh Cần Thơ - Tiếng Dân tộc)
- 2 Tôm giống: 9VMbb8LTrLE Tôm càng xanh toàn đực (Miền Tây THĐT2) | BZjxY3J76wQ Hướng đi mới từ nuôi tôm càng xanh toàn đực (VTC16)
- 3 Vận chuyển: chưa có video tôm càng xanh từ nguồn tin cậy. Ghi "Trại chưa có video phần này", dẫn sang trang Vận chuyển. Không lấp bằng video tôm khác.
- 4 Chăm sóc: dùng f2mcHuGk3j8 (dẫn lại, không lặp thẻ).
- 5 Bệnh: 7yYSVrP8nHU Phòng trị một số bệnh thường gặp trên tôm (VTC16), PHẢI ghi "nói về tôm nói chung, không riêng tôm càng xanh".
- ĐÃ BỎ Evb63CoIt9E (Nông nghiệp Phú Thọ, 25/12): bìa ghi sai đơn vị (oxy hoà tan ">40 lít", NH3 "<0,1 kg/lít"); thay bìa chỉ che lỗi, bà con mở ra vẫn thấy số sai.
- Không dùng: video bán giống trại khác, bán thuốc, tựa đề hứa lợi nhuận (ofSlV_hGJnw, qBYR859iO14, 8EcbmkiYGn4), WNiONbKhUII (đã mất).
**Tài liệu (liên kết đã trả 200 ngày 25/12):**
- Kỹ thuật sản xuất giống và nuôi giáp xác, Đại học Cần Thơ, giáo trình tiếng Việt, PDF 7 MB; mục 4.2 (từ trang 173 theo mục lục tìm thấy) là nuôi tôm càng xanh trong ruộng và ao: https://sdmd2045.ctu.edu.vn/images/maic/books/7%20-%20GT%20-%20Ky%20Thuat%20SXG%20v%C3%A0%20Nuoi%20Giap%20xac.pdf (mở bằng Chrome kiểm lại bìa, tác giả, năm, số trang trước khi ghi)
- Quy trình sản xuất giống tôm càng xanh toàn đực, Viện NCNTTS II, 2024, PDF 1,5 MB (nguồn 2 trong build.js)
- Quy trình nuôi hai giai đoạn, Tạp chí Thủy sản Việt Nam, 4/2022 (nguồn 3)
- Lưu ý khi nuôi trong ao đất, Tép Bạc (nguồn 4)
- Farming freshwater prawns, FAO 428, 2002, TIẾNG ANH, PDF 4,9 MB (nguồn 1)
**Trong trang con:** Làm ao, Tôm giống, Chăm sóc, Bệnh mỗi trang thêm 1-2 video đúng chủ đề, cùng thành phần video này; không ghép vào Vận chuyển.

## 19. BỐN CAM KẾT (user 25/12 đưa mẫu 4 tiêu chí, muốn có trên trang)
Chữ user đưa: Giống sạch bệnh / An toàn, khoẻ mạnh · Công nghệ hiện đại / Quy trình khép kín · Tư vấn tận tâm / Hỗ trợ 24/7 · Đồng hành lâu dài / Cùng bà con phát triển.
- Vị trí: trang chủ, ngay sau phim con tôm, trước "Tại trại"; bản rút gọn ở trang Tôm giống, trước phần gọi trại.
- ĐỔI CHỮ (user duyệt 25/12 chiều): 2 "Đóng bao kỹ / Bơm oxy, giữ mát khi chở" (icon giọt nước), 3 "Gọi là có người chỉ / Điện thoại hoặc Zalo" (bấm gọi trại), 4 "Thả rồi vẫn hỏi được / Cho ăn, nước, bệnh". Bỏ hẳn "24/7". Ba dòng chữ user đưa ở trên không còn dùng.
- Mục đầu TẠM ghi "Giống khoẻ mạnh / Chọn kỹ trước khi giao" cho tới khi user xác nhận trại có phiếu xét nghiệm; để sẵn một hằng số để đổi thành "Giống sạch bệnh / An toàn, khoẻ mạnh" một chỗ là đổi hết.
- Hình thức: KHÔNG làm thanh trắng chia bốn ô như mẫu (trái §16). Bốn mục nằm trên một mặt nước, cùng một mạch, có icon đặc cùng nét, không số thứ tự (đây không phải các bước), không vạch chia, không thẻ.

## 20. PHẢN HỒI KHI RÊ CHUỘT (user 25/12: "hình như thiếu hover")
Đo 1440 trên 8 trang (scratchpad/hv.js): phần lớn thứ bấm được không đổi gì khi rê. Thiếu: tên trại góc trái, nút giọt nước chọn màu, nút vàng/Zalo (chỉ có vệt sáng lướt qua), đầu mục 1-5, câu hỏi "Bà con hay hỏi", "Nguồn số liệu", video, nút − +, thanh kéo, ô chọn màu ở vài trang.
Một tệp chung css/re-chuot.css, trong `@media (hover: hover) and (pointer: fine)`:
- Nút vàng: sáng lên nhẹ, nhấc 2px, bóng sâu hơn, giữ vệt sáng. Nút Zalo/viền: nền kính sáng hơn, chữ --nhan.
- Chữ/liên kết: đổi --nhan; mũi tên nhích 4px. KHÔNG gạch chân, KHÔNG nền sau mục menu.
- Đầu mục 1-5: số sáng lên, gợn nước nhỏ quanh số, tên sáng hơn. Mục đang chọn thì không cần đổi.
- Câu hỏi: chữ --nhan, dấu + xoay nhẹ hoặc sáng. Video: ảnh phóng 1,03, nút phát sáng. Thanh kéo: núm to 1,15 và quầng sáng. Tên trại: logo sáng nhẹ.
- Mọi thứ bấm được có cursor:pointer; vật 3D kéo xoay được có grab/grabbing.
- Chạm (điện thoại): không dính hover; thay bằng :active lún nhẹ. Bàn phím: :focus-visible có vòng rõ. 150-250ms, chỉ transform/opacity/màu/bóng; reduced-motion thì chỉ đổi màu.
