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
