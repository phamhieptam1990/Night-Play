# PLAN — "Khám Phá Titanic" (tái dựng 3D điện ảnh, đi đến mọi địa điểm, cảnh chìm tàu)

Ngày: 2026-12-21 · Trạng thái: **chờ user duyệt** · Opus điều phối, Sonnet làm · Trang mới `landing/titanic/` (cùng họ với `landing/vu-tru/`, dùng lại khung 3D, máy quay, âm thanh, giao diện iOS).
Tuân: GAME_RULES.md, MOBILE-LAYOUT-RULES.md, MOBILE-STYLE-V3.md, MOBILE-AGENT-GATE.md, VUTRU-UI-IOS-RULES.md, luật cấu trúc tệp (JS/CSS ≤400 dòng, HTML ≤300).

## 1. Mục tiêu trải nghiệm (một câu)
Bước lên boong RMS Titanic đêm 10/4/1912, đi khắp con tàu như thật (từ đài chỉ huy tới buồng nồi hơi), rồi **sống lại 2 giờ 40 phút của đêm 14 rạng 15/4/1912** theo từng phút, và cuối cùng lặn xuống 3.800 m xem xác tàu thật.

Đây là nội dung lịch sử – giáo dục, giọng tôn trọng: có 1.500+ người đã mất. Không giật gân, không máu, không "game over".

## 2. Bốn chế độ (mỗi chế độ một màn, mobile không cuộn)
1. **Chuyến đi đầu tiên** (phim mở đầu 60–90 s): Belfast hạ thuỷ → Southampton → Cherbourg → Queenstown (Cobh) → biển Đại Tây Dương. Máy quay bay quanh tàu, khói ống khói, tiếng còi.
2. **Tham quan tự do** (trọng tâm): đi bộ góc nhìn thứ nhất + bản đồ tàu cắt dọc; chạm địa điểm là "dịch chuyển điện ảnh" tới đó (§5).
3. **Đêm định mệnh** (đồng hồ thời gian thực tua nhanh, §6): tua được, xem từ nhiều nơi trên tàu hoặc theo 5 nhân chứng.
4. **Xác tàu 2026** (§7): robot lặn, đèn pha, tuyết biển; so sánh "trước / sau" cùng một địa điểm (ví dụ cầu thang lớn 1912 ↔ hiện nay).

Lối vào: thẻ trên trang chủ + tab bar nổi (Tham quan · Đêm định mệnh · Xác tàu · Bản đồ · Cài đặt), giống Vũ Trụ.

## 3. Sự thật lịch sử cần đúng (nguồn: biên bản điều tra Mỹ & Anh 1912 — phạm vi công cộng; Harland & Wolff; Encyclopedia Titanica để đối chiếu, KHÔNG chép nguyên văn)
- Dài ~269 m, rộng 28 m, cao tới boong thuyền ~18 m (từ mặt nước ~53 m tới đỉnh ống khói); 46.328 GRT; 4 ống khói (ống thứ 4 là giả để thông gió); 3 chân vịt; 29 nồi hơi; 16 khoang kín nước.
- Rời Southampton 10/4/1912 → Cherbourg → Queenstown 11/4 → Đại Tây Dương.
- **Đêm 14/4 (giờ tàu):** ~23:40 đâm tảng băng; ~00:05 lệnh chuẩn bị xuồng; 00:15 phát tín hiệu SOS/CQD; 00:45 xuồng đầu tiên hạ; ~02:05 mũi tàu ngập hẳn, đuôi nhô lên; ~02:18 đèn tắt, tàu gãy; **02:20 (15/4)** chìm hoàn toàn. Carpathia tới ~04:00, cứu 705 người.
- 2.224 người trên tàu; ~1.500 người mất (số liệu nguồn khác nhau, ghi dải 1.490–1.517); 20 xuồng, sức chứa 1.178.
- Xác tàu phát hiện 1/9/1985 (Ballard), sâu ~3.800 m, cách Newfoundland ~600 km; hai nửa cách nhau ~600 m.
- Mọi con số/giờ trong app phải có ghi chú nguồn + mức chắc chắn ("chắc chắn / ước tính / còn tranh cãi") ở trang `nguon/`. Chỗ tranh cãi (tàu gãy lúc nào, ban nhạc chơi bài gì) ghi rõ là tranh cãi, không khẳng định.

## 4. Tái dựng 3D chân thực (kỹ thuật)
### 4.1 Nguồn dữ liệu
- Bản vẽ gốc Harland & Wolff (general arrangement, mặt cắt), ảnh 1911–1912 (Wikimedia Commons, Library of Congress, Belfast): phạm vi công cộng → dựng mô hình theo đó.
- Ảnh xác tàu: chỉ dùng ảnh công cộng/NOAA (NOAA 1986–2004, phạm vi công cộng của chính phủ Mỹ) hoặc giấy phép tự do; ghi nguồn `img/NGUON.md`.
- **titanichg.com (Titanic: Honor and Glory)**: footer "© 2024, Vintage Digital Revival, LLC. All rights reserved", không công bố giấy phép tái sử dụng → chỉ ĐỌC để tham khảo cách bố trí phòng; KHÔNG lấy mô hình/ảnh/video/đoạn demo. Muốn dùng phải xin phép bằng văn bản (form liên hệ của họ có mục licensing).
- **Không** dùng mô hình/ảnh/âm nhạc từ phim "Titanic" (1997) hay bất kỳ tài sản có bản quyền; không dùng mô hình Sketchfab trừ khi giấy phép CC0/CC-BY và ghi nguồn.

### 4.2 Quy trình dựng
- Dựng bằng Blender (script hoá được) hoặc sinh theo thủ tục từ số đo bản vẽ → xuất **glTF + Draco + KTX2** (texture). Thân tàu, boong, ống khói, xuồng, cột buồm, cầu thang, phòng.
- Ánh sáng nướng sẵn (baked AO + lightmap) cho nội thất → mượt cả điện thoại; ngoại thất dùng PBR + HDR biển đêm.
- **Hai bản mô hình**: nguyên vẹn 1912 và xác tàu 2026 (quét theo ảnh NOAA: gỉ "icicles" rusticles, mũi sụp, đuôi xoắn).
- Bậc chất lượng tự động 3 mức (đã có ở Vũ Trụ): điện thoại ≤150k tam giác/khung, iPad ≤400k, máy tính ≤1M; tải theo từng khu (streaming) để không vượt RAM iPhone.
- Biển & băng: shader nước đêm (phản chiếu sao + đèn tàu), tảng băng dựng riêng (mô hình vết nứt, phần chìm thấy mờ dưới nước), sương mù băng, trời đầy sao thật (đã có `vt-fx-stars`).

### 4.3 Trang phục & con người
- Hành khách/thủy thủ là **bóng người stylized** (silhouette) với đồ thời Edwardian, chuyển động lặp; KHÔNG cố gắng mặt thật (tránh "thung lũng kỳ lạ" và tránh tả người thật). Nhân chứng được kể bằng giọng + ảnh lịch sử công cộng, không dựng mặt.

### 4.4 Ngày và đêm (user yêu cầu 2026-12-21)
- **Công tắc Ngày / Hoàng hôn / Đêm** ở mọi chế độ tham quan, cộng thanh trượt giờ trong ngày (06:00 → 24:00), tuỳ chọn "Tự động theo giờ hành trình".
- **Ngày:** nắng + bầu trời xanh/mây (shader khí quyển, mặt trời đúng hướng), biển phản chiếu trời, bóng đổ mềm, ống khói nhả khói, nội thất sáng bằng cửa sổ + đèn.
- **Hoàng hôn/bình minh:** giờ vàng, tia nắng xuyên cửa sổ, sương mỏng.
- **Đêm:** sao thật (đã có `vt-fx-stars`) và Ngân Hà, trăng; đèn điện của con tàu là điểm nhấn: dãy cửa sổ/đèn boong/đèn đỉnh cột, đèn chùm Cầu thang lớn, đèn hành lang, ánh sáng ấm 1912 (đèn sợi đốt, nhiệt độ màu ~2400K, hơi nhấp nháy); phản chiếu xuống mặt biển; bloom/lens flare; sương băng.
- **Nhìn ra ngoài từ tàu:** từ cửa sổ cabin, boong dạo, đài chỉ huy, tổ chim: thấy trời + biển đúng giờ đã chọn, kể cả khi đi trong nội thất (cửa sổ/cửa kính mái vòm lấy sáng thật).
- Thiên văn đúng sự thật cho đêm 14/4/1912 ở ~41°43'N 49°56'W: nhân chứng mô tả trời quang, biển phẳng như gương, không trăng; vị trí sao/trăng tính lại bằng `vt-ephem` cho đúng ngày giờ, đối chiếu lời khai rồi mới chốt (không khẳng định khi chưa kiểm), ghi chú nguồn.
- Nhất quán với chế độ Đêm định mệnh: mốc 02:18 đèn tàu tắt thật sự (từ điện sáng → chỉ còn sao).
- Hiệu năng: chỉ 3 bộ ánh sáng nướng (ngày/hoàng hôn/đêm) cho nội thất, hoán đổi mượt; bậc chất lượng tự giảm bloom/flare trên điện thoại.

## 5. "Di chuyển đến tất cả địa điểm"
### 5.1 Danh sách địa điểm (tối thiểu, mỗi cái 1 cảnh có đi lại + thẻ thông tin + ảnh lịch sử)
**Ngoại thất:** mũi tàu (forecastle, neo), boong thuyền + 20 xuồng, 4 ống khói, cột buồm & tổ chim (crow's nest, nơi báo "tảng băng!"), boong dạo (A, B), boong đuôi (poop), chân vịt & bánh lái, tuyến tàu/ cầu nhấc hàng.
**Điều khiển:** đài chỉ huy (bridge: bánh lái, điện báo máy), phòng thuyền trưởng, phòng vô tuyến Marconi.
**Hạng nhất:** Cầu thang lớn + mái vòm kính + đồng hồ, sảnh, phòng khách (Reception), phòng ăn, nhà hàng à la carte, Café Parisien, Verandah, phòng hút thuốc, phòng đọc/viết, thư viện, phòng gym, bể bơi, phòng tắm Thổ Nhĩ Kỳ, suite sang trọng (ví dụ B-52/54/56), cabin hạng nhất.
**Hạng nhì:** phòng ăn, thư viện, phòng hút thuốc, cầu thang, cabin.
**Hạng ba:** phòng chung (General Room), phòng ăn, cabin 2–10 giường, cửa sắt chắn (gates) — chỉ mô tả sự thật, không phán xét.
**Hạ tầng:** 29 nồi hơi + buồng đốt than, khoang máy (động cơ pittông 4 thì), hầm hàng, nhà bếp, hầm thư (Sorting room), khoang kín nước + cửa kín.
**Hải trình & ngoài tàu:** xưởng Harland & Wolff (Belfast), cảng Southampton, Cherbourg, Queenstown, tảng băng, hiện trường cứu hộ Carpathia, tàu Californian (ánh đèn xa), xác tàu (mũi, đuôi, cầu thang, bánh lái, bánh tàu, thanh mũi).

### 5.2 Cách di chuyển (dùng được bằng ngón cái)
- **Bản đồ tàu cắt dọc** (2D, bấm là bay tới); chạm địa điểm = máy quay điện ảnh trượt qua hành lang rồi dừng ở điểm nhìn đẹp.
- **Đi bộ tự do**: joystick ảo trái + vuốt xoay (như Vũ Trụ §11); nút "Dịch chuyển" gần cầu thang, thang máy hạng nhất (thật sự có 3 thang máy).
- **Tour dẫn đường** theo vai: Hành khách hạng nhất · Hạng ba · Thủy thủ đoàn · Thợ máy/thợ đốt than · Báo vô tuyến → mỗi vai đi một lộ trình khác nhau, thấy cùng sự kiện từ góc khác.
- **Thanh trượt năm** "1912 ↔ 2026" trong cùng một địa điểm.
- Chuyển cảnh điện ảnh ≤1,2 s (dịch chuyển mềm có motion blur), có nút bỏ qua; giảm chuyển động → cắt thẳng.

### 5.3 Ánh sáng & âm thanh từng khu
Nhạc thính phòng nhẹ ở hạng nhất, tiếng động cơ + than xúc ở buồng nồi hơi, gió biển ở boong, tiếng bước chân gỗ/thảm khác nhau. Âm thanh dựng/tự thu hoặc nguồn CC0; nhạc nền tự sáng tác (không dùng bản nhạc phim).

## 6. Đêm định mệnh: cảnh tàu chìm từng phút (mô phỏng có kiểm soát)
### 6.1 Đồng hồ & điều khiển
Đồng hồ 23:00 → 02:30 (giờ tàu); tua 1× / 8× / 60×; dừng; nhảy tới mốc; phụ đề mốc thời gian tiếng Việt/Anh; bản đồ tàu hiện **nước tràn từng khoang** theo thời gian.

### 6.2 Dòng sự kiện (mỗi mốc là một "cảnh đạo diễn" + câu thoại tường thuật)
| Giờ (tàu) | Sự kiện | Cảnh 3D |
|---|---|---|
| 23:39 | Quan sát viên phát hiện băng, rung chuông ba tiếng | tổ chim, trời sao lặng, mặt biển phẳng |
| 23:40 | Va chạm mạn phải; nồi hơi/khoang 1–5 thủng | cảnh ngoài: tảng băng lướt qua; trong: rung nhẹ, ly rung |
| 00:05 | Thuyền trưởng lệnh chuẩn bị xuồng | boong thuyền, thủy thủ mở bạt |
| 00:15 | Marconi gửi CQD/SOS | phòng vô tuyến, mã Morse |
| 00:45 | Xuồng số 7 hạ; pháo hiệu | hình xuồng rời, pháo sáng trên trời |
| 01:00–02:00 | Mũi nghiêng dần, nước lên boong, hành lang ngập | camera trong hành lang, nước dâng (shader nước thể tích) |
| ~02:05 | Mũi chìm; đuôi nhô cao | cảnh ngoài toàn tàu từ xuồng cứu sinh |
| ~02:18 | Đèn điện tắt; tàu gãy (tranh cãi, ghi chú) | cảnh xa |
| 02:20 | Chìm | mặt nước yên, im lặng, rồi tiếng cầu cứu — xử lý tôn trọng (chỉ âm thanh xa, không hình ảnh người) |
| ~04:00 | Carpathia tới | bình minh, cứu 705 người |
- Mỗi mốc có **thẻ thông tin** (ai, ở đâu, nguồn) + nút "Xem từ vị trí khác".
- Có chế độ **"Tại sao tàu chìm?"**: minh hoạ 5 yếu tố (băng, tốc độ ~22 hải lý, rivets/đinh tán, khoang kín nước không lên tới boong trên, thiếu xuồng) bằng cắt dọc có hoạt hình.

### 6.3 Mô phỏng
- Dùng **mô phỏng nhẹ thủ tục** (không vật lý thật): đường cong góc nghiêng/độ chìm theo giờ lấy từ nghiên cứu công bố (ghi nguồn), nước trong khoang là mặt phẳng nâng theo thời gian + sóng; gãy thân tàu = hoạt hình dựng sẵn, bật theo mốc.
- Hiệu ứng: bọt nước, hơi nước, ống khói đổ (một ống), đồ đạc trượt, đèn nhấp nháy rồi tắt (điện tắt ở ~02:18), pháo hiệu; ánh sáng chỉ còn đèn xuồng + sao.
- Hiệu năng: tải theo cảnh; lúc "cuối" bỏ bớt chi tiết nội thất không nhìn thấy.

### 6.4 Quy tắc ứng xử nội dung
- Không cảnh người chết, không cảnh hoảng loạn khai thác; tường thuật dựa nhân chứng, cân bằng giữa các hạng (nêu cả tranh luận về tỷ lệ sống sót theo hạng, bằng số liệu).
- Có **lời nhắc nội dung nhạy cảm** ở đầu chế độ này, nút tắt âm thanh mạnh, thiết lập "chế độ nhẹ nhàng" (bỏ tiếng cầu cứu).
- Mục "Tưởng nhớ": danh sách tên và nơi xuất phát chỉ dùng nguồn công khai, không bịa nhân vật.

## 7. Xác tàu 2026 (lặn tới 3.800 m)
- Cảnh lặn xuống: tối dần, tuyết biển, âm thanh trầm, đo độ sâu/áp suất chạy trên HUD.
- Xác tàu: nửa mũi (thẳng đứng chìm bùn), cánh mũi, thanh mũi, nửa đuôi xoắn, bãi vật dụng (giày, tách, chai, bồn tắm) — dựng đối tượng nhỏ từ ảnh NOAA; **rusticles** bằng shader/hạt.
- Đèn pha robot (Hydra), ROV điều khiển bằng joystick ảo; chế độ "ảnh chụp" lưu hình.
- Thông tin: sinh vật biển, vi khuẩn ăn sắt Halomonas titanicae, tuổi thọ dự báo của xác tàu, hiệp ước bảo vệ; tôn trọng khu vực mộ.

## 8. Cấu trúc tệp (gợi ý; mỗi tệp một nhiệm vụ, ≤400 dòng)
```
landing/titanic/
  index.html (≤300) · sitemap.xml · nguon/ · (trang con SEO: /titanic/cau-thang-lon/ …)
  css/tt-*.css  (vỏ iOS, tab bar, bản đồ tàu, HUD đồng hồ, thẻ thông tin, cài đặt)
  js/
    tt-main.js            điều phối cảnh
    tt-ship-load.js       tải glTF theo khu, bậc chất lượng
    tt-walk.js            đi bộ, va chạm, dịch chuyển
    tt-map.js             bản đồ cắt dọc 2D
    tt-places.js          dữ liệu địa điểm → data/places.json
    tt-tour-roles.js      lộ trình theo vai
    tt-night-clock.js     đồng hồ + dòng sự kiện (data/timeline.json)
    tt-night-flood.js     nước tràn khoang
    tt-night-sink.js      nghiêng, gãy, chìm
    tt-night-fx.js        pháo hiệu, đèn tắt, bọt nước
    tt-wreck.js           cảnh xác tàu, ROV
    tt-sea.js tt-sky.js tt-iceberg.js
    tt-audio.js           âm theo khu + nhạc nền
    tt-cine-*.js          máy quay điện ảnh (dùng lại vt-camera / vt-cine-*)
    tt-ui-*.js            giao diện (dùng lại vt-ui-*)
  data/ places.json · timeline.json · flood.json · i18n/{vi,en}.json
  models/ *.glb (Draco, KTX2) · img/ · audio/
scripts/titanic/  build-models.*, build-places.js, check-titanic.js
```
Dùng lại: khung 3D, máy quay, tiết kiệm pin, offline.js, sw.js (bump), cài đặt `vt-set` (khoá mới `tt-set`), cổng kiểm tương phản/layout.

### 8b. Làm sẵn cho các địa điểm khác (user 2026-12-21: nếu Titanic tốt sẽ làm Địa đạo Củ Chi, Kim tự tháp…)
- Tách **engine chung "Khám Phá Địa Điểm"** (`landing/kham-pha/engine/`): tải mô hình theo khu, đi bộ + va chạm, dịch chuyển điện ảnh, bản đồ cắt, ngày/đêm + đèn, âm theo khu, đồng hồ sự kiện, thẻ thông tin, tab bar iOS, cài đặt, i18n, nguồn/giấy phép.
- Mỗi địa điểm chỉ là **một gói dữ liệu** (`sites/<id>/`: places.json, timeline.json, models/, audio/, i18n) + vài module riêng (Titanic: tàu chìm, xác tàu; Củ Chi: hầm hẹp, tối, đèn pin, bẫy; Kim tự tháp: đường hầm, buồng, thiên văn thẳng hàng).
- Ngay từ T0 đặt tên và tách module theo hướng này (không gắn cứng "titanic" vào engine); Titanic là gói đầu tiên kiểm chứng engine.
- Chỉ làm engine đủ cho Titanic trước; không xây trước thứ chưa dùng (tránh tốn quota).

## 9. Các pha (ước lượng; Opus điều phối, ≤2–3 Sonnet song song, tệp riêng)
| Pha | Nội dung | Kết quả kiểm |
|---|---|---|
| T0 | Khung trang, tab bar iOS, tải mô hình thô (hộp) + bản đồ tàu + dữ liệu địa điểm/timeline, trang `nguon/` | chụp ảnh mobile 375×553, check-mobile-layout |
| T1 | Dựng 3D ngoại thất: thân tàu, ống khói, xuồng, biển đêm, trời sao | ảnh điện ảnh 3 góc; FPS ≥30 iPhone |
| T2 | Nội thất hạng nhất (cầu thang lớn, phòng ăn, hút thuốc, gym, bể bơi) + đi bộ | walk-through chụp từng phòng |
| T3 | Đài chỉ huy, Marconi, boong thuyền, hạng nhì/ba, buồng nồi hơi, khoang máy, bếp, hầm hàng | đủ 100% danh sách §5.1 |
| T4 | Phim mở đầu + hải trình (Belfast→Queenstown), tảng băng | cảnh 60–90 s |
| T5 | Đêm định mệnh: đồng hồ, nước tràn, xuồng, đèn tắt, gãy, chìm, Carpathia | kiểm từng mốc §6.2 |
| T6 | Xác tàu 2026 + so sánh 1912/2026 | ảnh so sánh |
| T7 | Âm thanh, lời tường thuật Vi/En, nội dung nhạy cảm, i18n | nghe thử; tương phản |
| T8 | Trang chủ/menu liên kết, SEO (bài giới thiệu, sitemap), offline, hiệu năng, cổng mobile mục D | báo cáo, chưa deploy |

## 10. Rủi ro
- **Khối lượng 3D rất lớn**; giải pháp: dựng theo khu, ưu tiên cầu thang lớn + boong + đêm chìm làm "wow" trước, phần còn lại đơn giản hơn nhưng đi vào được.
- **Bản quyền**: chỉ tài sản tự dựng/phạm vi công cộng/CC0; kiểm tra mọi nguồn.
- **iPhone RAM**: stream theo khu, KTX2, giảm texture; có chế độ "Tiết kiệm".
- **Độ chính xác**: mốc nào tranh cãi thì ghi rõ; không "điền" chi tiết bịa.
- **Nhạy cảm**: §6.4.
- Giọng đọc: dùng bộ giọng sẵn (tránh TTS lag iPhone: tải sẵn mp3).

## 11. Quyết định của user (2026-12-21)
1. **Làm hết 9 pha** (T0–T8), không cắt bản đầu.
2. **Nguồn 3D: tìm tài nguyên miễn phí, giấy phép tự do, giống cách làm Vũ Trụ** (xem img/NGUON.md của vu-tru): ưu tiên CC0/phạm vi công cộng (Poly Haven, ambientCG, NASA/NOAA, Wikimedia Commons, Smithsonian 3D, Sketchfab chỉ CC0/CC-BY); phần thiếu thì tự dựng theo bản vẽ. Mọi nguồn ghi vào `img/NGUON.md` + trang `nguon/` TRƯỚC khi dùng.
3. **Có giọng tường thuật** (Việt + Anh), dùng mp3 tải sẵn (không TTS lúc chạy, tránh lag iPhone).
4. **Có đặt trên trang chủ**, chung nhóm "Khám phá" với Vũ Trụ (thẻ + mục menu).

Trạng thái: đã chốt hướng; chờ user bảo "bắt đầu" thì Opus giao Sonnet từ pha T0 (không chạy đè việc đêm 22/12).
