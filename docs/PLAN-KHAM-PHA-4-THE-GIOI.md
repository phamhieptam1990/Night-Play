# PLAN: 4 thế giới khám phá ĐỘNG VẬT 3D (Đại Dương, Rừng Xanh, Bầu Trời, Lòng Đất)

Soạn 2026-12-23 (Opus). Trạng thái: **đã chốt hướng 2026-12-23, CHƯA làm** (user: chỉ ghi vào plan). Duyệt xong thì Opus giao Sonnet theo pha (§8). Tối đa 2–3 agent chạy song song, mỗi agent làm tệp riêng.
**User chốt 2026-12-23: cả 4 thế giới xoay quanh động vật.** Môi trường (nước, rừng, trời, đất) chỉ là sân khấu. Nhân vật chính là các loài sống ở đó.
Cùng nhóm "Khám phá" với Vũ Trụ và Titanic. Dùng lại tối đa những gì đã có.

## 0. Nguyên tắc chung
- **Một câu cho cả bộ:** đi vào nơi sống của động vật, tìm và gặp từng loài, xem nó ăn, di chuyển, kêu, ngủ ra sao, rồi ghi vào **Sổ tay nhà thám hiểm**.
- **Đúng sự thật:**
  - Mỗi loài có tên vi/en/khoa học, kích thước, thức ăn, nơi sống, tình trạng bảo tồn (IUCN, Sách Đỏ Việt Nam) và nguồn.
  - Dữ liệu lấy từ GBIF, OBIS, WoRMS, IUCN, Wikipedia/Wikidata (chỉ dùng làm đối chiếu), các vườn quốc gia Việt Nam.
  - Không bịa tập tính. Hoạt ảnh là "mô phỏng".
- **Tài nguyên giấy phép tự do:**
  - Ưu tiên CC0, phạm vi công cộng, CC BY và CC BY-SA. **Không dùng NC** (site có gói trả phí).
  - Mô hình: Smithsonian 3D (CC0), Sketchfab chỉ bản CC0/CC BY, thiếu thì tự dựng low-poly.
  - Tiếng kêu: xeno-canto bản CC BY/BY-SA, NOAA (hydrophone), USFWS/NPS (phạm vi công cộng).
  - Mọi tệp ghi vào `img/NGUON.md`.
- **Giao diện iOS giống Vũ Trụ:** theo docs/VUTRU-UI-IOS-RULES.md và docs/MOBILE-AGENT-GATE.md. Mobile một màn hình, sáng/tối, fs1–fs4.
- **Âm thanh là trọng tâm:**
  - Nền tổng hợp theo khu.
  - **Tiếng kêu thật** của từng loài khi có bản ghi tự do.
  - Trò "Đoán ai đang kêu".
  - Phát chung qua sự kiện `vt:media-play`.
- **Lời kể là mp3 sinh sẵn** (vi/en) đẩy lên R2. Không TTS lúc chạy.
- **Mỗi thế giới một linh vật** theo docs/MASCOT-ART-RULES.md, dẫn đường và gợi ý.
- **Phù hợp trẻ em (Học Vui):** cảnh săn mồi ở mức nhẹ, không máu. Có chế độ "bé" (chữ to, lời kể ngắn).
- **Hiệu năng iPhone:**
  - Tải theo khu.
  - Động vật dùng instanced/LOD.
  - Tự hạ bậc chất lượng (Titanic `tt-quality.js`).
  - Ngân sách ≤150k tam giác mỗi khung.
- **Ra mắt đủ bộ:** SEO (trang con từng loài nổi bật + sitemap), trang Mới, trang chủ nhóm Khám phá, trailer FB (lõi `scripts/video/social/trailer/`), bump sw.js.

## 1. Lõi chung cho cả 4 thế giới
- **Engine "Khám Phá"** `landing/kham-pha/engine/` (pha K0):
  - Từ Vũ Trụ: renderer, camera, cine, vt-ui-* (tab bar, sheet, cài đặt, share, máy ảnh, AR), vt-voice, âm thanh, i18n.
  - Từ Titanic: tải khu lười, đi bộ + joystick, chất lượng tự hạ, sổ hành trình, quiz, "đi theo vai".
  - Vũ Trụ và Titanic chưa chuyển sang engine. Hợp nhất làm sau.
- **Hệ động vật dùng chung** `kham-pha/engine/fauna/`:
  - Dữ liệu loài (`data/species.json` mỗi thế giới), thẻ loài, tiếng kêu.
  - Hoạt ảnh theo kiểu di chuyển: bơi, bay, đi 4 chân, bò, nhảy, đàn (boids).
  - Hành vi đơn giản: lang thang, ăn, ngủ theo giờ, chạy khi lại gần quá.
- **Sổ tay nhà thám hiểm** (dùng chung, nhớ qua localStorage):
  - Gặp loài nào thì loài đó mở khoá thẻ trong sổ.
  - Ghi thêm ảnh tự chụp bằng máy ảnh trong app.
  - Có huy hiệu theo nhóm (ví dụ "Gặp đủ 5 loài cá mập").
- **Chụp ảnh động vật:** nút máy ảnh đã có (vt-share). Chụp đúng loài trong khung thì được "ghi nhận" vào sổ.
- **AR "Đặt lên bàn":** đã có cho hành tinh. Dùng lại cho các loài nổi bật (usdz/glb).
- **Bảo tồn:** mỗi thẻ có nhãn IUCN. Tab "Loài cần bảo vệ" nhấn các loài Việt Nam nguy cấp.

## 2. Khám Phá Đại Dương (`/dai-duong/`)
**Một câu:** lặn từ mặt biển xuống đáy rãnh Mariana và gặp các loài sống ở từng độ sâu.
- **Lặn theo tầng** (thanh độ sâu + HUD áp suất/nhiệt độ/ánh sáng). Mỗi tầng có những loài thật:
  - Vùng sáng 0–200 m: rạn san hô (cá hề, rùa biển, cá mập rạn, cá đuối manta, cá heo).
  - Vùng chạng vạng 200–1.000 m: mực, cá đèn lồng, sứa.
  - Vùng nửa đêm 1.000–4.000 m: cá mặt quỷ, mực khổng lồ, cá nhà táng lặn săn mực.
  - Vùng vực thẳm 4.000–6.000 m: cá ba chân, bạch tuộc Dumbo.
  - Vùng rãnh 6.000 m+: cá ốc Mariana (sâu nhất từng quay được, khoảng 8.300 m), giáp xác amphipod.
- **Khu gặp gỡ:** rạn san hô (tham khảo loài ở Côn Đảo/Nha Trang), đường di cư cá voi lưng gù, miệng phun thủy nhiệt (giun ống, tôm mù), băng Nam Cực (chim cánh cụt, hải cẩu), rừng tảo bẹ (rái cá biển).
- **Động vật đặc trưng:**
  - Đàn cá boids GPU.
  - Cá voi xanh đúng kích thước so với thợ lặn (thanh so sánh kích thước).
  - Sinh vật phát quang.
- **Tiếng thật:** cá voi lưng gù, cá voi xanh, cá heo (hydrophone NOAA, phạm vi công cộng).
- **Wow:**
  - Cá voi xanh bơi ngang qua, to hơn cả khung hình.
  - Ánh sáng tắt ở 1.000 m rồi sinh vật phát quang bừng lên.

## 3. Khám Phá Rừng Xanh (`/rung-xanh/`)
**Một câu:** đi bộ, ngày và đêm, trong rừng mưa Việt Nam, tìm các loài theo từng tầng rừng.
- **Tầng rừng** (thanh trượt lên xuống):
  - Thảm lá mục: kiến, cuốn chiếu, rắn, tê tê.
  - Tầng bụi: gà lôi, hoẵng.
  - Dưới tán: sóc bay, cu li.
  - Tán: voọc, vượn đen má trắng hót buổi sáng.
  - Tầng vượt: chim mỏ sừng, đại bàng.
- **Ngày ↔ đêm:** đêm có đom đóm, cú, cu li, ếch cây. Loài xuất hiện theo giờ thật (thức ăn đêm/ngày).
- **Khu:**
  - Rừng Việt Nam: Cúc Phương (voọc mông trắng, trung tâm cứu hộ linh trưởng), Cát Tiên (bò tót, cá sấu Xiêm), Phong Nha–Kẻ Bàng, Bạch Mã, rừng ngập mặn Cần Giờ (khỉ đuôi dài, cua).
  - Rừng thế giới để so sánh: Amazon (báo đốm, vẹt đuôi dài), châu Phi (khỉ đột, voi rừng), Taiga (gấu nâu, tuần lộc).
- **Trò chơi:**
  - Dấu chân / tiếng kêu / phân → đoán loài (kiểu kiểm lâm).
  - Bẫy ảnh ban đêm (camera trap): đặt máy, sáng ra xem ai đi qua. Dựa trên bẫy ảnh thật ở VQG; chỉ dùng ảnh khi có giấy phép, không thì mô phỏng.
- **Bảo tồn:** sao la (được phát hiện ở Việt Nam năm 1992), voọc mông trắng, gấu ngựa. Có câu chuyện cứu hộ, đúng sự thật, có nguồn.
- **Tiếng thật:** vượn hót, chim (xeno-canto CC BY/BY-SA), ve, ếch.
- **Wow:** bình minh trên tầng vượt khi đàn vượn bắt đầu hót, và đêm rừng có đom đóm cùng đôi mắt cu li phản sáng.

## 4. Khám Phá Bầu Trời (`/bau-troi/`)
**Một câu:** bay cùng các loài biết bay, từ côn trùng sát mặt đất tới chim bay cao nhất, và theo những cuộc di cư xuyên lục địa.
- **Theo độ cao** (thanh độ cao + HUD):
  - Bướm, ong, chuồn chuồn (sát mặt đất).
  - Dơi lúc chạng vạng.
  - Chim sẻ, én.
  - Đại bàng, kền kền lượn theo luồng nhiệt.
  - Ngỗng đầu sọc bay qua Himalaya (khoảng 7.000 m+).
  - Kền kền Rüppell, độ cao kỷ lục khoảng 11.300 m (đúng ghi nhận, có nguồn).
- **Di cư:**
  - Địa cầu (dùng lại vt-globe) có đường bay theo mùa: choắt mỏ thẳng đuôi vằn bay không nghỉ khoảng 11.000 km, nhạn biển Bắc Cực, bướm vua.
  - Chim di cư qua Việt Nam (Vườn quốc gia Xuân Thủy, Tràm Chim: sếu đầu đỏ).
  - Dữ liệu theo nghiên cứu có nguồn, không dùng dữ liệu theo dõi có giới hạn giấy phép.
- **Bay như chim:**
  - Chọn một loài, điều khiển bằng nghiêng máy hoặc joystick.
  - Mỗi loài một kiểu bay khác nhau: vỗ cánh, lượn, bổ nhào. Cắt lớn bổ nhào khoảng 300+ km/h.
- **So sánh cánh:** sải cánh hải âu lớn khoảng 3,5 m đặt cạnh người. Thêm cánh dơi so với cánh chim.
- **Tiếng thật:** chim hót CC BY, dơi (định vị siêu âm đã hạ tần số), đàn ngỗng.
- **Wow:** bay theo đàn sếu qua mây lúc hoàng hôn, và cú bổ nhào của cắt lớn.
- **Chồng lấn Vũ Trụ:** chỉ dùng lại mây và thời tiết làm nền.

## 5. Khám Phá Lòng Đất (`/long-dat/`)
**Một câu:** chui xuống dưới mặt đất và vào hang sâu, gặp những loài sống trong bóng tối, rồi lùi về quá khứ gặp động vật hoá thạch.
- **Theo độ sâu:**
  - Hang thú sát mặt đất: giun đất, kiến (tổ cắt ngang), mối (gò mối thông gió), chuột chũi, chó đồng cỏ.
  - Hang sâu: dơi (đàn hàng triệu con), cá mù, kỳ giông hang (olm sống khoảng 100 năm), nhện hang, bọ không mắt.
  - Nước ngầm: giáp xác ngầm.
- **Hang động Việt Nam:**
  - Sơn Đoòng: số đo công bố, dựng mô phỏng, ghi nguồn.
  - Phong Nha: dơi, loài hang đặc hữu, chỉ ghi loài có nguồn.
  - Đi bộ có đèn pin, dùng lại walk.
- **Tổ dưới đất cắt ngang** (mô hình bổ dọc kiểu bản đồ cắt Titanic): tổ kiến, gò mối, hang thỏ, hang lửng. Chạm vào phòng để xem công dụng (phòng trứng, kho thức ăn, thông gió).
- **Hoá thạch:**
  - Cột địa tầng, trượt qua các kỷ, gặp khủng long, voi ma mút, cá cổ.
  - Mô hình Smithsonian 3D (CC0) nếu có.
  - Hoá thạch ở Việt Nam nếu có nguồn đáng tin.
- **Thích nghi với bóng tối:** mắt thoái hoá, râu dài, định vị bằng tiếng vang. Có so sánh cạnh loài họ hàng trên mặt đất.
- **Tiếng thật:** dơi (hạ tần số), dế và côn trùng đào hang, nước nhỏ giọt trong hang.
- **Wow:** đàn dơi bay ra khỏi hang lúc hoàng hôn, và tổ kiến cắt ngang với hàng nghìn con đang làm việc.

## 6. Liên kết giữa 4 thế giới và Học Vui
- **Một trục:** Bầu Trời ↑ (nối Vũ Trụ), mặt đất có Rừng, Đại Dương ↓ (nối xác tàu Titanic), Lòng Đất ↓.
- **Loài sống ở nhiều thế giới thì nối chéo.** Ví dụ: dơi (Bầu Trời + Lòng Đất), rái cá (Rừng + Đại Dương), chim cánh cụt (Đại Dương + Bầu Trời: "chim không bay").
- **Học Vui:** Vườn Thú (đã có) có thể dẫn sang thẻ loài. Thẻ loài dùng được cho bài Tiếng Anh: từ vựng con vật + tiếng kêu. Để sau, không làm trong pha đầu.

## 7. Thứ tự đề xuất
1. **K0 engine + hệ động vật + Đại Dương:** wow nhất, động vật bơi dễ hoạt ảnh nhất (đàn cá, cá voi), dùng lại biển và ROV.
2. **Rừng Xanh:** phong phú loài Việt Nam nhất, giá trị Học Vui cao.
3. **Bầu Trời:** cần hệ bay đã chín.
4. **Lòng Đất:** cần mô hình cắt ngang và hoá thạch.

## 8. Các pha (mỗi thế giới khoảng 6 pha; Opus duyệt ảnh từng pha)
| Pha | Nội dung | Kiểm |
|---|---|---|
| K0 | Tách engine `kham-pha/engine/` + `fauna/` (dữ liệu loài, thẻ loài, sổ tay, 1 loài mẫu mỗi kiểu di chuyển) | ảnh mobile sáng/tối, console sạch |
| X1 | Khung thế giới + `species.json` (≥30 loài, đủ nguồn) + trang `nguon/` + linh vật | check-data (mỗi loài có nguồn), check-mobile-layout, check-contrast |
| X2 | Cảnh 3D chính (thanh độ sâu/tầng/độ cao) + động vật xuất hiện đúng tầng + bậc chất lượng | ảnh 3 mốc; ngân sách tam giác; fps |
| X3 | Khu gặp gỡ đi lại được + chụp ảnh ghi vào sổ + trò chơi riêng (bẫy ảnh, bay như chim, tổ cắt ngang) | walk-all không kẹt; chụp ghi nhận đúng loài |
| X4 | Âm: nền theo khu + tiếng kêu thật + "Đoán ai đang kêu" + lời kể mp3 vi/en lên R2 | nghe thử; giấy phép từng tệp |
| X5 | Sổ tay + huy hiệu + quiz + "đi theo vai" (thợ lặn, kiểm lâm, nhà điểu học, nhà thám hiểm hang) + AR loài nổi bật | quiz khớp dữ liệu |
| X6 | SEO trang loài + sitemap, trang Mới + trang chủ, trailer FB, cổng mục D, sw.js | duyệt rồi mới deploy |

## 9. Rủi ro
- **Mô hình động vật có hoạt ảnh** là phần khó và nặng nhất. Giải pháp:
  - Ưu tiên ít loài nhưng đẹp ở pha đầu (khoảng 8 loài có 3D, các loài còn lại chỉ có thẻ + ảnh).
  - Hoạt ảnh bằng shader (uốn thân cá, vỗ cánh) thay vì bộ xương phức tạp.
- **Giấy phép ảnh/tiếng/mô hình:** không xác minh được thì bỏ.
- **Độ chính xác:** mỗi con số và tập tính có nguồn trong json. Kỷ lục (độ sâu, độ cao, tốc độ) ghi kèm năm và nguồn.
- **Trẻ em:** săn mồi ở mức nhẹ. Không dùng ảnh động vật bị thương hay chết.
- **iPhone:** đàn cá, cây và đàn chim đều instanced. Bậc chất lượng tự hạ là bắt buộc.
- **Quota:** mỗi lần 1–2 pha, làm tuần tự từng thế giới.

## 10. Quyết định (2026-12-23, user giao Opus tự chốt)
1. Thứ tự: **Đại Dương → Rừng Xanh → Bầu Trời → Lòng Đất**.
2. Đường dẫn riêng từng thế giới: `/dai-duong/`, `/rung-xanh/`, `/bau-troi/`, `/long-dat/` (giống /vu-tru/, /titanic/; tốt cho SEO). Engine chung ở `/kham-pha/engine/`.
3. Đối tượng: mọi lứa tuổi + **chế độ bé** (chữ to, lời kể ngắn, săn mồi nhẹ) bật trong Cài đặt.
4. Chưa bắt đầu. Khi user nói "start đại dương" thì giao K0 + X1 (mỗi lần 1–2 pha); trạng thái ghi ở `docs/STATE-KHAM-PHA-DONG-VAT.md`.
