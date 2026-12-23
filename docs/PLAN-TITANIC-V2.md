# PLAN — Khám Phá Titanic v2

Ngày: 2026-12-23 · Trạng thái: **đã duyệt ("start titanic v2", 2026-12-23), W0a xong 2026-12-23 (20/30 khu có ảnh chuẩn, 5 khu ưu tiên đã chấm 1–2/5, xem TITANIC-REF-SCORE.md); W0b đang làm (2 agent: cầu thang+tiếp đón+vật liệu chung / phòng ăn+hút thuốc+café; ngoại thất sau)** · Mặc định §6: làm đủ W0–W8; H chỉ thống kê; mp3 lên R2 ở W2 · Opus điều phối, Sonnet làm (≤2 agent song song, tệp riêng; chế độ tiết kiệm quota khi chạy qua đêm).
Nền: v1 đã deploy (T0–T8, xem PLAN-KHAM-PHA-TITANIC.md, STATE-KHAM-PHA-TITANIC.md). Tuân GAME_RULES.md, MOBILE-AGENT-GATE.md, VUTRU-UI-IOS-RULES.md, luật tệp (JS/CSS ≤400 dòng, dòng ≤200 ký tự).
Nguyên tắc nội dung giữ nguyên v1: đúng sự thật có nguồn, tôn trọng người đã mất, không giật gân, tài sản chỉ CC0/CC-BY/phạm vi công cộng hoặc tự dựng.

## 1. Mục tiêu v2 (một câu)
Từ "xem một con tàu đẹp" thành **"sống một chuyến đi"**: chọn một người trên tàu, đi theo hành trình của họ, chạm tay vào máy móc thật của tàu, hiểu vì sao tàu chìm bằng thí nghiệm tự làm, và rời đi với một cuốn sổ hành trình của riêng mình. Mượt trên iPhone thật.

## 2. Những gì v1 còn thiếu (từ STATE + checklist v1)
- Chưa có **tour theo vai** (plan v1 §5.2) và chưa có **người** trên tàu (bóng người §4.3): tàu đẹp nhưng vắng.
- Đêm định mệnh: xuồng còn trên giá, nội thất không trượt; thiếu "xem từ vị trí khác" theo nhân chứng.
- Xác tàu: chỉ so sánh 4 điểm; hình xác đuôi thô; thanh trượt 1912↔2026 chưa có ở mọi khu.
- Hiệu năng: LCP ~9,7 s (giả lập); 34 khu chưa đi tay thử va chạm; mp3 3,3 MB còn trong dist.
- Lỗi nhỏ tồn: `?lang=en` chưa đọc, 4 chuỗi cứng i18n, 210 dòng >200 ký tự, đồng hồ Đêm đè phụ đề khi đi bộ, sao chưa đối chiếu vt-ephem, bến cảng thô, giọng chưa nghe duyệt.
- Màn rộng (iPad ngang/máy tính) chưa có bố cục riêng như Rubik v2.

## 3. Nội dung v2

### 0. Giống ảnh thật (ƯU TIÊN SỐ 1 — user 2026-12-23: "các khu hiện tại chưa giống hình thật")
- Mỗi khu có **ảnh chuẩn**: ảnh lịch sử phạm vi công cộng (Titanic hoặc tàu chị em Olympic cùng thiết kế, ảnh Bedford Lemere/H&W 1911–12, Wikimedia Commons, Library of Congress), lưu `docs/titanic-ref/<khu>.jpg` + nguồn. Không có ảnh thì dùng bản vẽ/tranh quảng cáo 1912 công cộng.
- Mỗi ảnh chuẩn ghi **góc máy** (vị trí, hướng, FOV ước lượng). Script `scripts/titanic/shot-ref.js` chụp khu 3D đúng góc đó → ảnh ghép **cạnh nhau** (chuẩn | 3D) để so.
- Sửa theo bảng kiểm từng khu: (1) bố cục/tỉ lệ phòng và vị trí đồ lớn, (2) chi tiết kiến trúc đặc trưng (vd Cầu thang lớn: mái vòm kính sắt uốn, đồng hồ "Honour and Glory crowning Time", lan can sắt uốn, tượng cherub, ốp gỗ sồi; phòng ăn: trần thạch cao trắng hoa văn, ghế da xanh, cửa sổ chì; Café Parisien: giàn mắt cáo + dây leo, ghế mây), (3) vật liệu (gỗ sồi/gụ, thạch cao, gạch men Minton, đồng, da) bằng texture PBR CC0 + màu đúng, (4) ánh sáng đèn 1912 và ánh sáng cửa sổ như ảnh.
- **Chấm điểm**: Opus xem ảnh ghép và chấm 1–5 mỗi tiêu chí; khu đạt khi ≥4 cả 4 tiêu chí. Lưu bảng điểm ở `docs/TITANIC-REF-SCORE.md`.
- Thứ tự khu: Cầu thang lớn → phòng ăn hạng nhất → phòng hút thuốc → phòng tiếp khách → Café Parisien/Verandah → đài chỉ huy → boong thuyền → B-52 → gym → bể bơi/tắm Thổ → phòng chung hạng ba → phòng ăn hạng ba → nồi hơi → khoang máy → các khu còn lại. Ngoại thất (thân tàu, ống khói, màu sơn đúng: thân đen, dải vàng, ống khói vàng bò đầu đen) so với ảnh Southampton 10/4/1912.
- Mô hình mua/sẵn có chỉ CC0/CC-BY; còn lại tự dựng theo ảnh + bản vẽ.

### A. Hành khách của bạn — tour theo vai (trọng tâm)
- Lúc vào: chọn **thẻ lên tàu** (boarding pass) 1 trong 5 vai: hành khách hạng nhất, hạng nhì, hạng ba, thợ đốt than, nhân viên vô tuyến. Mỗi vai là **người tổng hợp** dựa trên số liệu thật (không bịa người thật; ghi rõ "nhân vật đại diện"), kèm 1–2 nhân chứng có thật được trích lời khai công khai.
- Mỗi vai có lộ trình 8–12 điểm qua các khu đã dựng (cabin → nơi ăn → nơi làm việc/giải trí → đêm 14/4 ở đâu → lên xuồng nào hoặc không), lời kể vi/en mp3, thẻ sự thật + nguồn.
- Kết thúc vai: số phận theo **tỉ lệ sống sót thật của nhóm đó** (hiện số liệu, không kịch tính hoá), mở khoá vai tiếp.
- Cùng một sự kiện (23:40 va chạm) xem từ 5 góc khác nhau → "Xem từ vị trí khác" trong Đêm định mệnh dùng lại lộ trình này.

### B. Con tàu có người
- Bóng người stylized (silhouette Edwardian, không mặt) theo giờ trong ngày: phòng ăn đông lúc tối, boong dạo buổi chiều, buồng nồi hơi luôn có thợ. Instancing + LOD, tắt ở nấc chất lượng thấp.
- Âm thanh đám đông nhẹ theo khu (CC0), im dần khi đêm muộn.

### C. Chạm vào máy móc (tương tác có giáo dục)
- **Đài chỉ huy**: điện báo máy (engine telegraph) gạt được → tiếng chuông + kim; bánh lái; giải thích lệnh "Hard a-starboard" (lệnh lái kiểu cũ, ghi chú tranh cãi).
- **Phòng Marconi**: bàn phím Morse — gõ CQD/SOS thật, nghe tiếng, thấy chữ; danh sách tàu nhận tin đêm đó (số liệu thật).
- **Tổ chim**: chuông 3 tiếng + điện thoại lên đài.
- **Buồng nồi hơi**: xúc than theo nhịp (mini tương tác), đồng hồ áp suất.
- **Khoang kín nước**: nút đóng cửa kín nước, thấy nước dừng ở vách.
Mỗi tương tác ≤30 s, chơi bằng chạm trên điện thoại, có thẻ "điều thật sự xảy ra".

### D. Phòng thí nghiệm "Tại sao tàu chìm?"
- Mô hình cắt dọc 16 khoang: người dùng chọn **số khoang thủng (1–6)**, **tốc độ**, **va thẳng vs va sượt**, **đủ xuồng hay không** → mô phỏng nước tràn đơn giản (dựa flood.json) cho kết quả "nổi / chìm sau X giờ" + giải thích. Đúng thiết kế: tàu chịu được 4 khoang đầu ngập; thực tế 5–6.
- Ghi rõ đây là mô phỏng minh hoạ, không phải tính toán kỹ thuật.

### E. Đêm định mệnh 2.0
- Xuồng hạ thật theo giờ hạ ghi nhận (thứ tự + số người theo nguồn, dải khi tranh cãi); số người trên xuồng hiện trên bản đồ boong.
- Đồ đạc nội thất nghiêng/trượt theo góc tàu ở các khu chính; nước dâng trong hành lang khi đi bộ.
- Góc nhìn nhân chứng (từ mục A); tàu Californian thấy đèn ở xa; Carpathia bình minh có xuồng cập mạn.
- Giữ "chế độ nhẹ nhàng" và lời nhắc nội dung nhạy cảm.

### E2. Tàu cứu hộ RMS Carpathia (user 2026-12-23: "dựng thêm tàu cứu hộ giống với lịch sử")
- **Mô hình 3D đúng ảnh lịch sử** (ảnh công cộng 1903–1912, Library of Congress/Wikimedia; đối chiếu như §0): tàu Cunard 1903, dài ~165 m (541 ft), rộng ~19,7 m, ~13.600 GRT; **1 ống khói** màu đỏ cam Cunard đầu đen có các vòng đen; thân đen, thượng tầng trắng; 4 cột buồm; xuồng trên boong. Tỉ lệ so với Titanic (269 m) phải đúng khi đứng cạnh nhau. Ghi rõ là tái dựng.
- **Đêm 14–15/4 theo mốc** (ghi nguồn biên bản điều tra; giờ trên Carpathia khác giờ Titanic vài phút, ghi chú):
  - ~00:20–00:25: nhân viên vô tuyến Harold Cottam nhận CQD; thuyền trưởng Arthur Rostron đổi hướng ngay.
  - Chạy ~58 hải lý (ước tính) về phía tín hiệu, vượt tốc độ thường (~14 hải lý) lên ~17 hải lý: tắt sưởi/nước nóng dồn hơi cho máy, thêm người canh, chuẩn bị chăn, đồ uống, phòng y tế, cáp/túi kéo người lên.
  - Pháo hiệu bắn để xuồng biết tàu đang tới.
  - ~04:00 tới hiện trường; xuồng số 2 được đón đầu tiên (~04:10), xuồng 12 cuối cùng (~08:30); bình minh lộ ra nhiều tảng băng xung quanh.
  - Đón **705 người** sống sót (một số nguồn 705–712, ghi dải); thuyền trưởng Rostron tổ chức lễ tưởng niệm ngắn; về New York tối 18/4.
- **Cảnh trong app**: (1) trong Đêm định mệnh có thể chuyển sang góc nhìn Carpathia (đài chỉ huy, phòng vô tuyến) lúc nhận tin và lúc lao tới; (2) cảnh bình minh: Carpathia dừng giữa băng, xuồng Titanic cập mạn, người lên bằng thang dây/ghế đu (bóng người, không cảnh đau thương); (3) bản đồ khoảng cách Carpathia ↔ Titanic ↔ Californian theo giờ; (4) thẻ "Số phận Carpathia": bị tàu ngầm U-55 đánh chìm 17/7/1918, xác tìm thấy năm 2000.
- **Trạng thái 2026-12-23 (v1062):** đã có mô hình thủ tục `js/tt-carpathia.js` (165 m, ống khói đỏ gạch Cunard, dải trắng, 4 cột có cờ, đèn, pháo hiệu), tới ~03:20, dừng ~04:00, xuồng chèo tới mạn, thẻ vi/en ở mốc 04:00 và 08:30 (`tt-carpathia-i18n.js`). Ảnh tham khảo `docs/titanic-ref/carpathia-*.jpg`. **Còn phải làm (W6):**
  - [x] (làm 2026-12-23, ảnh ghép chưa chấm lại) Thượng tầng bớt vuông vức theo ảnh Malta/New York: boong dạo có mái chìa + cột, lan can, ống thông gió cổ ngỗng, nhà buồng lái có cửa sổ; thân có tấm tôn/đinh tán nhẹ; chấm lại ảnh ghép ≥4/5 cả 4 tiêu chí (bỏ vệt bọt trắng ở mép nước nếu còn).
  - [x] Chạm vào Carpathia trong cảnh 3D (raycast) mở thẻ thông tin, ở mọi mốc tàu đang hiện; vùng chạm đủ lớn trên điện thoại.
  - [x] Cảnh người lên tàu: xuồng cập mạn, thang dây/ghế đu và túi bạt kéo trẻ em (theo lời khai), bóng người stylized, không cảnh đau thương; góc máy gần mạn lúc bình minh.
  - [x] Góc nhìn từ buồng lái Carpathia: lúc ~00:20 nhận CQD (phòng vô tuyến, Cottam), lúc lao tới (thuyền trưởng Rostron, canh băng, pháo hiệu), lúc tới nơi thấy pháo sáng xuồng số 2 và băng lúc rạng sáng.
- Tàu Californian (Leyland Line) giữ dạng ánh đèn xa như v1; có thể thêm mô hình đơn giản ở bản đồ.
- Xuồng cứu sinh Titanic cũng chỉnh đúng loại: 14 xuồng gỗ tiêu chuẩn, 2 xuồng cấp cứu (cutter), 4 xuồng gấp Engelhardt (A–D).

### F. Xác tàu 2.0
- Thanh trượt **1912 ↔ 2026 ở mọi khu có trong xác tàu** (không chỉ 4 điểm): cầu thang, đài chỉ huy, mũi, boong thuyền, ống khói 1, đuôi.
- Nhiệm vụ ROV: tìm 8 hiện vật (giày, đồng hồ, bồn tắm thuyền trưởng, mỏ neo dự phòng…) theo ảnh NOAA; chụp ảnh lưu vào sổ.
- Dòng thời gian xác tàu 1985 → nay: các chuyến thám hiểm lớn (Ballard 1985/86, quét 3D 2022–2023), tốc độ phân huỷ (Halomonas titanicae), hiệp ước bảo vệ 2012/2019. Ghi nguồn, ghi chú điều chưa chắc.
- Tinh chỉnh hình xác đuôi.

### G. Sổ hành trình (tiến trình + ghi nhớ)
- Sổ hộ chiếu đóng dấu mỗi khu đã đến (68 địa điểm), mỗi vai đã đi, mỗi tương tác, hiện vật ROV; ảnh chụp trong game lưu ở sổ.
- Câu đố ngắn 5 câu sau mỗi vai (đúng sự thật, có giải thích) — không điểm thua.
- Chia sẻ thẻ "Tôi đã đi Titanic với vai …" (ảnh sinh trên máy, không gửi dữ liệu).

### H. Tưởng nhớ
- Trang danh sách theo nơi xuất phát/hạng/vai trò, chỉ từ nguồn công khai (đối chiếu 2 nguồn), có tìm kiếm; không bình luận cá nhân. Nếu dữ liệu nguồn không chắc giấy phép thì chỉ hiện số liệu thống kê, không danh sách.

### I. Hoàn thiện kỹ thuật
- Hiệu năng iPhone thật: KTX2 texture, chia khu nhỏ hơn, tải trước khu kế tiếp trên lộ trình; mục tiêu LCP ≤4 s (4G), 30 fps đi bộ. mp3 Titanic lên R2 (như giọng Học Vui).
- Đi tay kiểm va chạm 34+ khu (script tự đi quanh tường + báo kẹt).
- Màn rộng: 2 cột (cảnh trái, bảng/sheet phải) như Rubik v2; điện thoại ngang.
- Sửa nợ v1: `?lang=en`, 4 chuỗi cứng, ngắt 210 dòng dài, đồng hồ Đêm đè phụ đề, sao theo vt-ephem, bến cảng, nghe duyệt giọng (Opus nghe mẫu 10 câu).
- Nhớ trạng thái + thẻ "Tiếp tục" (vai đang đi, khu đang đứng), hướng dẫn lần đầu 3 bước — dùng lại mẫu Rubik v2.

## 4. Các pha
| Pha | Nội dung | Kiểm |
|---|---|---|
| W0a | Ảnh chuẩn + góc máy cho mọi khu (Haiku tìm ảnh công cộng, ghi nguồn), script shot-ref, chấm điểm ban đầu | bảng điểm hiện trạng |
| W0b | Làm lại 5 khu "wow" đầu (Cầu thang lớn, phòng ăn, hút thuốc, tiếp khách, Café Parisien) + ngoại thất | mỗi khu ≥4/5 cả 4 tiêu chí |
| W0c | Các khu còn lại theo thứ tự §0 (2–3 khu/agent) | bảng điểm đủ, không khu nào <3 |
| W1 | Nợ v1 (mục I phần sửa) + nhớ trạng thái + hướng dẫn lần đầu | check-data/i18n, cổng mobile D, console sạch |
| W2 | Hiệu năng: KTX2, chia khu, tải trước, mp3 lên R2, script đi tay va chạm | LCP/fps đo, 0 khu kẹt |
| W3 | Tour theo vai A (5 vai, dữ liệu roles.json + lời kể + giọng) | đi hết 5 lộ trình tự động, nguồn đủ |
| W4 | Con tàu có người B | fps không tụt quá nấc, ảnh 4 khu |
| W5 | Máy móc tương tác C + phòng thí nghiệm D | mỗi tương tác chạy bằng chạm 375×553 |
| W6 | Đêm định mệnh 2.0 E + tàu cứu hộ Carpathia E2 (mô hình theo ảnh, cảnh nhận tin, lao tới, đón xuồng lúc bình minh) | kiểm từng mốc, thứ tự xuồng khớp nguồn; ảnh Carpathia ghép cạnh ảnh lịch sử ≥4/5 |
| W7 | Xác tàu 2.0 F + Sổ hành trình G + Tưởng nhớ H | ảnh so sánh, nhiệm vụ ROV xong được |
| W8 | Màn rộng/ngang + cổng cuối (mọi check, 3 theme, fs1+fs4, SEO trang mới: vai, phòng thí nghiệm, xác tàu 2.0) | rồi bump sw.js + deploy |

Ưu tiên nếu muốn rút gọn: W0 → W1 → W2 → W3 → W5 → W8 (bỏ B/E/F/G/H sang v3).

## 5. Rủi ro
- **Nội dung nhạy cảm**: vai và số phận dùng số liệu nhóm, không gán số phận cho người thật; trích lời khai đúng nguyên ý, ghi nguồn.
- **Dữ liệu danh sách người** (H): giấy phép nguồn chưa rõ → mặc định chỉ thống kê.
- **Hiệu năng** khi thêm người + tương tác: tất cả gắn nấc chất lượng, tắt được.
- **Quota**: làm 1–2 pha mỗi lần (như v1), mỗi pha 1 agent.

## 6. Cần user chốt
1. Làm đủ W1–W8 hay bản rút gọn (W1, W2, W3, W5, W8)?
2. Có làm mục H (Tưởng nhớ) không?
3. Mp3 Titanic chuyển lên R2 được không (giống giọng Học Vui)?
