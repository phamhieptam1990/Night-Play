# PLAN — Trang "Khám Phá Vũ Trụ" (hành tinh, tiểu hành tinh, Trái Đất theo quốc gia)

Ngày lập: 2026-12-19 · Trạng thái: **đã duyệt 2026-12-19, đang làm P0** · Người làm: Opus điều phối, Sonnet code (≤2–3 agent song song, mỗi agent tệp riêng).
Liên quan: ý tưởng cũ "game vũ trụ học từ" (2026-12-17), hành tinh SVG của Tin học (`landing/tinhoc/engine/js/th-planets*.js`),
bộ theme/cỡ chữ/ngôn ngữ/giọng của Ngoại Ngữ (`theme-lang.js`, `font-size.js`, `m-fs.js`, `m-lang.js`, `real-voice-set.js`, `colorblind.js`).

---

## 1. Mục tiêu trải nghiệm (một câu)

Mở trang là **bay giữa Hệ Mặt Trời 3D**, chạm một hành tinh → máy quay lao tới, **xuyên khí quyển hạ cánh**, nhìn bàn chân phi hành gia
đặt xuống mặt đất, **xoay 360°** (vuốt hoặc nghiêng điện thoại) để ngắm; thẻ thông tin + giọng đọc kể chuyện.
Trái Đất thì có thêm tầng **quả địa cầu → chạm quốc gia → hạ xuống một địa danh của nước đó → 360°**, kèm thông tin chi tiết từng nước.

## 2. Hành trình màn hình (mobile 375×553, một màn, không cuộn)

| # | Cảnh | Thao tác | Hiệu ứng điện ảnh |
|---|------|----------|-------------------|
| S0 | Mở màn | tự chạy 4 giây, chạm để bỏ qua | sao trôi parallax 3 lớp, chữ tiêu đề mờ dần, nhạc nền trầm |
| S1 | Hệ Mặt Trời | kéo xoay, chụm 2 ngón zoom, chạm hành tinh | quỹ đạo phát sáng mảnh, Mặt Trời có quầng (sprite glow, không post-process nặng), vành đai tiểu hành tinh (instanced) |
| S2 | Cận cảnh hành tinh | xoay quả cầu; thanh đáy: **Thông tin · Hạ cánh · So sánh** | camera dolly + ease, khí quyển rim-light (shader fresnel), vệt mây trôi (Trái Đất), vành Sao Thổ có bóng |
| S3 | Hạ cánh | tự động 3–5 giây, chạm để bỏ qua | rung nhẹ, lửa ma sát khí quyển, xuyên mây, bụi bốc lên, **chân phi hành gia chạm đất + dấu giày**, haptic (Android `vibrate`) |
| S4 | Mặt đất 360° | vuốt xoay / bật **con quay hồi chuyển** (iOS xin quyền) / chạm điểm nóng | ảnh toàn cảnh trên quả cầu trong, letterbox điện ảnh, bụi lơ lửng, ánh sáng theo hướng Mặt Trời của hành tinh đó |
| E1 | Trái Đất — địa cầu | chạm quốc gia (đường biên phát sáng), ô tìm kiếm tên nước, lọc theo châu lục | nước được chọn nổi lên (extrude nhẹ), cờ + tên bay ra, ngày/đêm thật theo giờ hiện tại, đèn thành phố ban đêm |
| E2 | Thẻ quốc gia | popup danh sách (không chip dài) | — |
| E3 | Hạ xuống địa danh | như S3 nhưng qua mây Trái Đất | — |
| E4 | 360° địa danh | như S4, có 1–3 địa danh mỗi nước | âm thanh môi trường (gió, biển, phố) |

Luôn có: nút ← (quay lại đúng cảnh trước), nút "?" gợi ý, thanh đáy vùng ngón cái, 1 linh vật (xem §6). Màn ngang: bố cục 2 cột (cảnh 3D trái, thẻ phải).

## 3. Nội dung

**Thiên thể (đợt 1 — 16):** Mặt Trời, Sao Thủy, Sao Kim, Trái Đất, Mặt Trăng, Sao Hỏa, Vành đai tiểu hành tinh (Ceres, Vesta, Bennu),
Sao Mộc (+ Europa, Io), Sao Thổ (+ Titan), Sao Thiên Vương, Sao Hải Vương, Sao Diêm Vương.

Mỗi thiên thể: khoảng cách tới Mặt Trời, đường kính so với Trái Đất, ngày/năm, nhiệt độ, **trọng lực ("ở đây bé nặng bao nhiêu kg" — nhập cân nặng)**,
số vệ tinh, khí quyển, 3 điều thú vị, các sứ mệnh đã tới, "đứng ở đây bầu trời trông thế nào".
Hành tinh khí (Mộc, Thổ, Thiên Vương, Hải Vương) và Mặt Trời **không có mặt đất** → S3/S4 đổi thành "lơ lửng trong tầng mây"/"tàu dừng ở khoảng cách an toàn",
nói rõ lý do (đúng sự thật, không bịa mặt đất).

**Trái Đất — quốc gia:** dữ liệu cho cả ~195 nước (tên vi/en, thủ đô, dân số, diện tích, châu lục, ngôn ngữ, tiền tệ, múi giờ, cờ, 3 điều thú vị, chào hỏi bằng tiếng nước đó);
**360° địa danh: đợt 1 = 20 nước** (Việt Nam trước, rồi các nước phổ biến), mở dần.

**Nguồn dữ liệu & bản quyền (bắt buộc ghi nguồn trong trang `nguon`):**
- Bề mặt hành tinh: ảnh NASA/JPL/USGS (phạm vi công cộng); texture Solar System Scope (CC BY 4.0) nếu cần bản đẹp hơn.
- 360° thật: Sao Hỏa (Curiosity/Perseverance, NASA — công cộng), Mặt Trăng (toàn cảnh Apollo — công cộng), Sao Kim (Venera, tái dựng), Titan (Huygens).
  Thiên thể không có ảnh mặt đất thật (Sao Thủy, Diêm Vương, tiểu hành tinh) → **cảnh dựng 3D procedural** dựa trên ảnh quỹ đạo, ghi chú "mô phỏng".
- Đường biên quốc gia: Natural Earth (công cộng), TopoJSON 110m cho điện thoại, 50m khi zoom.
- Số liệu quốc gia: Wikidata (CC0), sinh một lần bằng script, lưu JSON tĩnh.
- 360° địa danh: Wikimedia Commons ảnh equirectangular **CC0/CC BY/CC BY-SA** (ghi tác giả + giấy phép trên ảnh). Không dùng Google Street View (cần khoá API, tốn phí, cấm lưu ảnh).
- Tất cả ảnh lớn đặt trên **R2** (như giọng đọc), nén WebP/AVIF, 2 mức: 2048×1024 (điện thoại) và 4096×2048 (máy tính/iPad).

## 4. Kỹ thuật

- **Three.js** tự lưu trong repo (không CDN), chỉ nạp ở trang này, tải lười theo cảnh (S1 không tải ảnh 360°).
- **Hiệu năng iPhone là cổng số 1** (bài học Arcade lag): giới hạn devicePixelRatio ≤ 1.5 (điện thoại), texture ≤ 2048, 1 renderer dùng chung,
  không post-processing bloom đầy đủ (dùng sprite glow + shader rẻ), vành đai tiểu hành tinh dùng InstancedMesh ≤ 1500,
  dừng vẽ khi tab ẩn / thẻ thông tin che toàn màn. Mục tiêu ≥ 50 fps iPhone 11, ≥ 30 fps máy Android tầm trung.
- **Giọng đọc:** mp3 sinh trước bằng Kokoro (giọng đã duyệt), đẩy R2, **không dùng speechSynthesis trực tiếp khi đang vẽ 3D** (từng làm lag iPhone);
  giọng máy chỉ là dự phòng khi thiếu mp3.
- **Theme sáng/tối:** cảnh vũ trụ luôn tối (đúng sự thật); theme áp vào thẻ thông tin, thanh đáy, popup (kính mờ). Dùng token CSS chung (PLAN-CSS-STATE-TOKENS), không màu cứng.
- **Ngôn ngữ:** vi + en đợt 1 (dùng khung i18n Ngoại Ngữ), cấu trúc sẵn cho ja/ko/zh. Tên thiên thể, quốc gia, câu đọc đều có khoá i18n.
- **Cỡ chữ fs1–fs4** dùng chung `font-size.js`; thẻ thông tin đổi bố cục ở fs lớn (không nén chữ, không cắt).
- **Trợ năng:** chế độ "giảm chuyển động" (bỏ rung, bỏ dolly dài, chuyển cảnh mờ), mù màu (biên quốc gia không chỉ dựa màu), nút đọc lại, phụ đề cho lời kể.
- **Dự phòng:** máy không có WebGL → bản 2D dùng hành tinh SVG của Tin học + ảnh 360° xem bằng kéo ngang.
- **URL sâu:** `/vu-tru/#sao-hoa`, `/vu-tru/#trai-dat/viet-nam` để chia sẻ và SEO (mỗi thiên thể/quốc gia có trang tĩnh nhẹ cho máy tìm kiếm).

## 5. Cấu trúc tệp (≤ 300 dòng HTML, ≤ 400 dòng JS/CSS mỗi tệp)

```
landing/vu-tru/
  index.html                 khung trang, nạp module
  css/  vt-base.css  vt-card.css  vt-bar.css  vt-cinema.css  vt-landscape.css
  js/   vt-main.js           điều phối cảnh (state machine S0..S4, E1..E4)
        vt-renderer.js       renderer dùng chung, vòng vẽ, giới hạn DPR, tạm dừng
        vt-system.js         Hệ Mặt Trời, quỹ đạo, chạm chọn
        vt-planet.js         cận cảnh hành tinh, khí quyển, vành
        vt-belt.js           vành đai tiểu hành tinh (instanced)
        vt-landing.js        chuỗi hạ cánh điện ảnh
        vt-pano.js           xem 360°, con quay hồi chuyển, điểm nóng
        vt-earth.js          địa cầu, ngày/đêm, đèn thành phố
        vt-countries.js      biên quốc gia, chạm, tìm kiếm
        vt-card.js           thẻ thông tin + tính cân nặng
        vt-voice.js          phát mp3 lời kể + phụ đề
        vt-settings.js       nối theme/ngôn ngữ/cỡ chữ/giảm chuyển động dùng chung
        vt-fallback2d.js     bản không WebGL
  data/ bodies.json  countries.json(sinh)  panos.json  i18n/vi.json en.json
  lib/  three.module.min.js
scripts/vutru/ build-countries.js (Wikidata→JSON) · build-topo.js · pano-fetch.js (Commons + ghi giấy phép) · voice-lines.js · check-vutru.js
```

## 6. Linh vật

Linh vật riêng: **phi hành gia nhỏ** dẫn đường (vẽ theo docs/MASCOT-ART-RULES.md, phong cách Pop), đứng góc thẻ, đổi biểu cảm theo cảnh
(ngạc nhiên khi hạ cánh, rét ở Diêm Vương, nóng ở Sao Kim). Chân của linh vật chính là "bàn chân đặt xuống" ở S3.

## 7. Các pha

| Pha | Nội dung | Ai | Cổng qua pha |
|-----|----------|----|--------------|
| P0 | **Thử hiệu năng**: Three.js + Hệ Mặt Trời thô + 1 ảnh 360° Sao Hỏa, đo fps trên iPhone thật | Sonnet ×1 | user thử trên iPhone, ≥ 50 fps, không nóng máy |
| P1 | Hệ Mặt Trời đầy đủ 16 thiên thể + vành đai + thẻ thông tin + bodies.json vi/en | Sonnet ×2 (3D / dữ liệu+thẻ) | ảnh chụp đủ thiên thể, check-mobile-layout, fs1+fs4, sáng/tối |
| P2 | Hạ cánh điện ảnh + 360° các thiên thể có mặt đất + chế độ khí cho hành tinh khí | Sonnet ×2 (landing / pano+ảnh) | quay video ngắn chuỗi hạ cánh, user duyệt "đủ điện ảnh" |
| P3 | Địa cầu: biên quốc gia, ngày/đêm, chạm/tìm nước, thẻ quốc gia 195 nước | Sonnet ×2 (earth+countries / script dữ liệu) | chạm đúng nước nhỏ (Singapore, Vatican) bằng tìm kiếm; số liệu đối chiếu Wikidata |
| P4 | 360° địa danh 20 nước đầu + âm thanh môi trường + ghi giấy phép ảnh | Sonnet ×1 + Haiku (soạn/kiểm text) | mọi ảnh có tác giả + giấy phép hợp lệ |
| P5 | Giọng đọc (Kokoro → R2), phụ đề, giảm chuyển động, mù màu, bản 2D dự phòng, màn ngang | Sonnet ×2 | check-contrast, check-mobile-layout, tắt WebGL vẫn dùng được |
| P6 | Linh vật, trang Mới (launches.json + shots-moi), SEO trang tĩnh, nguồn dữ liệu, sw.js | Sonnet ×1 | GAME_RULES mục 0 bước 5–6; user duyệt rồi mới commit/deploy |

Mỗi pha có mục trong `docs/CHECKLIST-KHAM-PHA-VU-TRU.md`; xong mục nào tích mục đó. Brief agent mobile phải dẫn docs/MOBILE-AGENT-GATE.md.

## 8. Rủi ro

- **Lag/nóng máy iPhone** → P0 là cổng chặn; nếu không đạt thì giảm xuống "2.5D" (quả cầu 3D đơn + nền ảnh) thay vì cả hệ 3D.
- **Bản quyền ảnh 360° Trái Đất** → chỉ ảnh giấy phép mở có ghi tác giả; nước nào không có ảnh tốt thì dùng cảnh dựng + ghi "mô phỏng".
- **Dung lượng** (ảnh 360° 1–3 MB/ảnh) → R2 + tải lười + vòng tải như giọng; Service Worker không cache sẵn ảnh 360°.
- **Chạm nước nhỏ trên điện thoại** → luôn có tìm kiếm + danh sách popup thay cho chạm chính xác.
- **Số liệu sai** → chỉ lấy Wikidata/NASA, script kiểm, ghi ngày cập nhật.

## 9. Quyết định của user (2026-12-19)

1. **Mục riêng `/vu-tru`** (`landing/vu-tru/`), cho mọi lứa tuổi.
2. **Ảnh 360° chụp thật, giấy phép mở miễn phí** (CC0 / CC BY / CC BY-SA / công cộng), ghi tác giả + giấy phép trên ảnh. Không ảnh có phí.
3. **Mọi quốc gia** đều có thẻ chi tiết + bản đồ (biên giới, thủ đô, thành phố lớn trên địa cầu); **20 nước đầu được "đặt chân" 360°**, Việt Nam trước, các nước khác mở dần.
4. **Miễn phí toàn bộ cho mọi người**, không khoá Night Pass (kể cả skin).
5. **Có bộ chọn ngôn ngữ** (popup danh sách ở thanh đáy, nhớ lựa chọn bằng localStorage, đổi tức thì không tải lại):
   đợt 1 đủ **Tiếng Việt + English** (giao diện, thẻ, lời đọc, phụ đề); khung i18n một tệp JSON/ngôn ngữ để thêm 日本語 / 한국어 / 中文
   (tên nước/thiên thể lấy sẵn từ Wikidata). Ngôn ngữ chưa đủ bản dịch không hiện trong danh sách (không trộn nửa Anh nửa Việt).

## 10. Nâng cấp "thật như phim" (user yêu cầu 2026-12-19 sau khi thử P0)

User thấy P0 "chưa thật". Nguyên nhân: vật liệu phẳng, không khí quyển, sao ngẫu nhiên, Mặt Trời là quả cầu màu, 360° là ảnh dán phẳng, chưa có âm thanh và ngôn ngữ máy quay.
Mục tiêu mới: **chất lượng tham chiếu cỡ ứng dụng thiên văn chuyên nghiệp/phim tài liệu** (tự làm, không sao chép giao diện ai).

### 10.1 Bậc chất lượng tự động (giữ mượt iPhone)
- Đo GPU lúc mở (thư viện `detect-gpu`, MIT) + đo fps 2 giây đầu → 4 bậc **Thấp / Vừa / Cao / Cực**; tự hạ bậc khi fps < 45 (dynamic resolution).
- Hiệu ứng nặng (bloom, DoF, tia sáng thể tích) chỉ bật từ bậc Cao (iPhone Pro, máy tính). Có nút chọn bậc trong cài đặt.
- Gộp hậu kỳ vào **một pass shader duy nhất** (tone mapping ACES + vignette + hạt phim + quang sai màu nhẹ) — rẻ, bậc Vừa đã có.

### 10.2 Hành tinh trông thật
- Vật liệu PBR: normal map + bump (hố Mặt Trăng, núi Sao Hỏa nổi khối khi ánh sáng chiếu xiên), specular map (biển Trái Đất loá ánh Mặt Trời).
- **Shader tán xạ khí quyển** (Rayleigh/Mie rút gọn): viền xanh Trái Đất, viền hồng mỏng Sao Hỏa, mây vàng đặc Sao Kim; hoàng hôn ở đường ranh ngày/đêm.
- Trái Đất: lớp mây riêng trôi chậm + **bóng mây đổ xuống mặt đất**, đèn thành phố phía đêm (NASA Black Marble), cực quang ở hai cực.
- Sao Thổ: bóng hành tinh đổ lên vành + bóng vành đổ lên hành tinh; zoom sát thấy vành là hàng nghìn hạt đá băng.
- Sao Mộc: dải mây chuyển động bằng shader flow, Vết Đỏ Lớn xoáy.
- Mặt Trời: shader bề mặt sôi (hạt granulation), vành nhật hoa nhiều lớp, tai lửa; **lens flare** khi Mặt Trời vào khung; tia sáng thể tích (bậc Cao).
- Tiểu hành tinh/vệ tinh nhỏ: **mô hình 3D thật của NASA** (Bennu, Vesta, Eros, Phobos — NASA 3D Resources, công cộng).

### 10.3 Bầu trời sao thật
- Nền **dải Ngân Hà toàn cảnh** (ESO/S. Brunier, CC BY 4.0) thay cho chấm ngẫu nhiên.
- Sao từ **danh mục thật** (HYG/Yale Bright Star, công cộng): đúng vị trí, độ sáng, màu theo loại sao, lấp lánh nhẹ; chạm sao sáng hiện tên + chòm sao.
- Vị trí hành tinh **thật theo ngày giờ** (thư viện `astronomy-engine`, MIT); thanh tua thời gian (xem mùa, nhật thực).
- Công tắc "Tỉ lệ thật": bật lên thấy hành tinh bé xíu, vũ trụ trống rỗng — cảnh gây choáng.

### 10.4 Máy quay & dựng phim
- Máy quay chạy theo **đường cong spline** có gia tốc, rung tay nhẹ theo noise, đổi tiêu cự; **dolly zoom (hiệu ứng chóng mặt)** lúc sắp hạ cánh.
- **Chuyển cảnh bước nhảy không gian**: sao kéo thành vệt, rung, loé sáng khi tới nơi.
- Khung điện ảnh 2.39:1 (thanh đen trượt vào), **thẻ tiêu đề kiểu phim tài liệu** (tên hành tinh chữ lớn, dòng số liệu chạy), độ sâu trường ảnh (bậc Cao).
- Chế độ "Tham quan tự động": một chuyến bay dựng sẵn 2–3 phút qua mọi hành tinh có lời kể + nhạc.

### 10.5 Hạ cánh nhập vai (góc nhìn phi hành gia)
- **Lớp mũ bảo hộ**: viền kính cong, phản chiếu mờ, HUD hiện độ cao/tốc độ/nhiệt độ/trọng lực, hơi thở + tiếng radio, kính mờ hơi nước ở hành tinh lạnh.
- Chuỗi hạ cánh: plasma đỏ quanh tàu (shader), rung mạnh dần, bung dù (Sao Hỏa), động cơ hãm bắn bụi (hạt GPU), đường chân trời hiện dần, chạm đất "thịch" + màn hình rung, nhìn xuống thấy **đôi giày in dấu**.
- Trọng lực đổi cảm giác: ở Mặt Trăng bước nhảy chậm và cao, ở Sao Mộc (lơ lửng) máy quay nặng nề.

### 10.6 Mặt đất 3D thật thay ảnh phẳng (bước nhảy lớn nhất về độ thật)
- **Địa hình 3D từ dữ liệu độ cao thật**: Sao Hỏa (HiRISE DTM — miệng núi lửa Jezero, Gale; công cộng), Mặt Trăng (LOLA, công cộng; bãi Apollo 11), Sao Thủy (MESSENGER). Đi lại được bằng cần ảo, vuốt nhìn quanh.
- Bầu trời đúng sự thật từng nơi: trời Sao Hỏa màu bơ sữa, **hoàng hôn xanh lam**; trời Mặt Trăng đen kịt thấy Trái Đất treo lơ lửng; Mặt Trời nhỏ dần khi ra xa.
- Ảnh 360° thật (NASA) vẫn dùng làm "điểm ngắm" trong địa hình; thêm **parallax theo con quay** (bản đồ độ sâu của ảnh) để ảnh có chiều sâu khi nghiêng máy.
- Bụi lơ lửng, đá nhỏ 3D ở tiền cảnh, gió lùa cát.

### 10.7 Trái Đất & quốc gia
- Địa cầu nhiều tầng: Blue Marble theo mùa + địa hình nổi + mây thật + đường ranh ngày/đêm theo giờ thật + **trạm ISS bay qua theo vị trí thật** (API mở).
- Zoom từ không gian xuống một nước liền mạch: địa cầu → bản đồ vector chi tiết (Protomaps/OpenStreetMap, ODbL, miễn phí, tự lưu PMTiles trên R2) → hạ xuống địa danh.
- Nước được chọn nổi khối phát sáng, cờ bay vải (shader), thủ đô có cột sáng; tìm kiếm + lọc châu lục.
- Địa danh 360°: âm thanh môi trường thật (Freesound CC0: chợ, biển, chùa, phố), câu chào bằng tiếng bản xứ, giờ địa phương + thời tiết thật (Open-Meteo, miễn phí).

### 10.8 Âm thanh (nửa còn lại của "điện ảnh")
- Web Audio: nhạc nền dàn dựng theo cảnh (CC0/tự soạn), **nhạc dâng lên đúng lúc máy quay lao tới**; ngoài không gian gần như im lặng (lọc thấp), vào khí quyển tiếng gió gầm dần.
- Âm thanh không gian 3D (tai nghe nghe được hướng); "âm thanh" hành tinh từ dữ liệu NASA (sonification, công cộng).

### 10.9 Đặt hành tinh trong phòng (AR, không cần app)
- iPhone: **AR Quick Look** (tệp .usdz) — chạm "Xem trong phòng" là hành tinh xoay trên bàn thật. Android: Scene Viewer (.glb).
- Chế độ chụp ảnh: khung đẹp + logo + chia sẻ.

### 10.10 Thứ tự làm (chèn vào các pha)
| Đợt | Nội dung | Bậc tối thiểu |
|-----|----------|---------------|
| C1 (cùng P1) | bậc chất lượng tự động, pass hậu kỳ gộp, PBR + khí quyển + mây/đèn đêm Trái Đất, Ngân Hà + sao thật, Mặt Trời shader + lens flare, vị trí thật theo ngày | Vừa |
| C2 (cùng P2) | máy quay spline + bước nhảy không gian + thẻ tiêu đề, mũ bảo hộ HUD, chuỗi hạ cánh, âm thanh dàn dựng | Vừa |
| C3 | địa hình 3D thật Sao Hỏa + Mặt Trăng, bầu trời đúng từng nơi, parallax 360° | Vừa (địa hình giảm lưới ở Thấp) |
| C4 (cùng P3–P4) | địa cầu nhiều tầng, ISS, zoom liền mạch xuống bản đồ vector, cờ bay, âm thanh + thời tiết địa danh | Vừa |
| C5 | DoF, tia sáng thể tích, bloom đầy đủ, AR Quick Look, tham quan tự động, chụp ảnh | Cao / mọi máy (AR) |

**Cổng mỗi đợt:** quay video 15 giây cảnh mới (Chrome + iPhone thật) cho user so trước/sau; fps bậc Vừa ≥ 50 trên iPhone 11 trở lên; mọi tài nguyên mới ghi nguồn + giấy phép trong `img/NGUON.md`.

### 10.11 Ngôn ngữ điện ảnh (user: "chưa điện ảnh" — kỹ thuật thôi chưa đủ, phải có ĐẠO DIỄN)
Mỗi cảnh làm như một cú máy phim, có kịch bản, không phải "để máy quay tự do rồi xem".
- **Bố cục**: hành tinh lệch theo 1/3 khung, không đặt chính giữa; ưu tiên **ngược sáng** (Mặt Trời sau hành tinh → viền khí quyển rực, mặt tối chiếm phần lớn) — cảnh đẹp nhất của phim không gian.
- **Chỉnh màu riêng mỗi nơi (LUT)**: Sao Hỏa cam-đồng ấm, Sao Hải Vương xanh lạnh, Sao Kim vàng bệnh, Trái Đất trung tính; độ tương phản cao, đen sâu, phần sáng không cháy.
- **Nhịp**: chậm – chậm – nhanh – dừng. Cảnh mở chậm, lúc lao tới thì nhanh + nhạc dâng, tới nơi khựng lại 1 nhịp im lặng rồi tiêu đề hiện.
- **Quy mô**: luôn có vật so sánh (tàu nhỏ xíu bay ngang trước Sao Mộc, phi hành gia đứng dưới vách núi Olympus) để thấy hành tinh khổng lồ.
- **Chuyển động chậm** ở khoảnh khắc đắt: chạm đất, bụi bung, Mặt Trời mọc sau Trái Đất.
- **Âm thanh "đập"** (impact/boom trầm) khớp đúng khung hình tiêu đề hiện và lúc chạm đất.

**Kịch bản mở màn (30 giây, bỏ qua được):**
1. Màn đen, chỉ tiếng thở trong mũ + radio rè (0–3s).
2. Mờ dần lên: Trái Đất ngược sáng, mép xanh mỏng, Mặt Trời ló ra sau đường cong → lens flare, nhạc vào (3–10s).
3. Máy quay lùi xa rất nhanh, Trái Đất thu nhỏ thành chấm, Mặt Trăng lướt qua tiền cảnh (10–18s).
4. Lùi tiếp thành toàn cảnh Hệ Mặt Trời trên nền Ngân Hà, nhạc lên đỉnh (18–25s).
5. Khựng, im lặng, chữ "KHÁM PHÁ VŨ TRỤ" hiện + tiếng đập trầm; thanh đáy trượt vào (25–30s).

**Cổng mới trước khi làm tràn lan: C0 "một cảnh mẫu"** — chỉ dựng cảnh 2 (Trái Đất ngược sáng, Mặt Trời mọc sau đường cong) đạt chất lượng phim, có nhạc, quay video 15 giây.
User duyệt "đã điện ảnh" thì mới nhân phong cách đó ra mọi hành tinh. Không đạt thì sửa cảnh mẫu, không làm tiếp.

## 11. Đặt chân thật sự: chạm đâu đứng đó + đi lại (user chốt 2026-12-20)
- **Trái Đất — Mapillary** (ảnh 360° cộng đồng, CC BY-SA 4.0; token client chỉ quyền READ ở `landing/vu-tru/data/config.json`):
  chạm bất kỳ đâu trên địa cầu/bản đồ nước → hạ cánh → đứng tại ảnh 360° gần nhất (Graph API `images?is_pano=true&bbox=…`), mũi tên trên mặt đất
  để đi sang ảnh kề (cùng sequence + ảnh gần trong bán kính), mini-map vị trí, ghi công tác giả từng ảnh. Không có ảnh gần → báo nhẹ + gợi ý điểm gần nhất có ảnh.
  Các điểm 360° Commons đã chọn (img/pano/) vẫn là "điểm nổi bật" mỗi nước.
- **Hành tinh + địa danh biểu tượng — đi bộ 3D**: cần ảo (ngón cái trái) + vuốt nhìn, trọng lực theo hành tinh (nhảy cao ở Mặt Trăng).
  Mặt đất từ dữ liệu độ cao thật NASA (HiRISE Sao Hỏa — Jezero/Gale; LOLA Mặt Trăng — Apollo 11), giới hạn vùng đi ~2–5 km.
  **Vịnh Hạ Long 3D** (cảnh dựng nghệ thuật, ghi "mô phỏng"): núi đá vôi nhô mặt nước, sương, hoàng hôn, đi thuyền giữa các đảo — điểm đặt chân nổi bật của Việt Nam.

## 12. Hiện tượng đặc biệt (user yêu cầu 2026-12-20)
Nguyên tắc: hiện tượng **thật theo ngày giờ/dữ liệu thật** khi có, phần dựng thì ghi "mô phỏng"; mỗi hiện tượng có thẻ giải thích ngắn + lời kể (giọng đọc W5).
Lối vào: mục **"Hiện tượng"** (danh sách iOS) + **Lịch hiện tượng** (sắp tới, có đếm ngược) + nút "Xem ngay" (tua thời gian tới lúc đó, máy quay đặt góc đẹp nhất).

**Bầu trời & Trái Đất – Mặt Trăng**
- **Nhật thực / nguyệt thực thật** (astronomy-engine: các lần tới + quá khứ nổi tiếng): nhật thực nhìn từ không gian (bóng Mặt Trăng chạy trên mặt Trái Đất) và từ mặt đất (vành nhật hoa, trời tối, sao hiện, "chuỗi hạt Baily", nhẫn kim cương); nguyệt thực: Mặt Trăng đỏ máu, góc nhìn từ Mặt Trăng thấy Trái Đất viền đỏ. Ghi rõ lần tới nhìn thấy từ Việt Nam.
- Tuần trăng thật, siêu trăng; **mưa sao băng** theo lịch thật (Perseids, Geminids…) — vệt sao băng trong cảnh 360°/đi bộ đêm.
- **Cực quang** (nhìn từ quỹ đạo + đứng ở Iceland/Na Uy), có thể theo chỉ số Kp thật (NOAA, công cộng).
- Trạm ISS bay qua bầu trời đêm theo vị trí thật.

**Thời tiết & mùa (Trái Đất)**
- **Mùa thật theo trục nghiêng**: băng tuyết ở bán cầu đang mùa đông dày lên trên địa cầu; ngày/đêm dài ngắn đúng.
- Trong 360°/đi bộ: **tuyết rơi, mưa, giông sét, sương mù** theo thời tiết thật tại điểm đó (Open-Meteo, miễn phí) + nút thử "xem khi tuyết rơi". Mặt trời mọc/lặn đúng giờ địa phương.
- Bão nhiệt đới/xoáy mây trên địa cầu (mô phỏng theo mùa bão, ghi rõ).

**Địa chất**
- **Núi lửa phun trào**: chọn các núi lửa thật (Etna, Kīlauea, Fuji, Krakatau, Eyjafjallajökull…) — dữ liệu Smithsonian Global Volcanism Program (ghi nguồn); cảnh 3D dung nham, cột tro, sét núi lửa (mô phỏng), đứng an toàn ở xa; trên địa cầu chấm đỏ các núi lửa đang hoạt động.
- Động đất gần đây (USGS, công cộng) dạng gợn sóng trên địa cầu.

**Hành tinh & vũ trụ**
- Mặt Trời: tai lửa, bão Mặt Trời, vết đen (mô phỏng, liên kết cực quang).
- Sao Hỏa: **bão bụi toàn cầu**, quỷ bụi (dust devil), hoàng hôn xanh.
- Sao Mộc: Vết Đỏ Lớn xoáy, cực quang Sao Mộc; **Io núi lửa phun cao 400 km** (thật); Europa mạch nước phun (giả thuyết — ghi rõ).
- Sao Thổ: bão hình lục giác ở cực; Enceladus phun băng.
- Sao chổi bay qua (đuôi bụi + đuôi ion hướng ngược Mặt Trời), mưa thiên thạch rơi vào khí quyển.

**Kỹ thuật**: hạt GPU theo bậc chất lượng (tuyết/mưa/tro ≤ vài nghìn hạt ở bậc Thấp), shader dung nham/cực quang rẻ; mỗi hiện tượng một module `js/vt-fx-<tên>.js` đăng ký qua bộ đăng ký cảnh; tắt/giảm khi Giảm chuyển động (sét không nháy mạnh — an toàn động kinh).

## §13. Làm sau (ghi 2026-12-20, user bảo "làm sau" — chưa làm, chờ user bảo)
Hiện: 17 thiên thể (Mặt Trời, 8 hành tinh, Mặt Trăng, Diêm Vương, Ceres/Vesta/Bennu, Europa/Io/Titan); 207 nước/lãnh thổ có thẻ + giọng kể, nhưng ảnh 360° thật chỉ 24 nước (~12%), Việt Nam có Hạ Long 3D.

**A. Thêm thiên thể** (quota thấp/thiên thể; đợt 8–10 cái ≈ 1 đợt agent vừa; việc khó nhất là tìm ảnh bề mặt NASA giấy phép rõ → ghi img/NGUON.md)
- Ưu tiên trước: Ganymede, Enceladus, Triton, Charon (4–5 cái nổi nhất).
- Sau: Callisto, Phobos/Deimos, Eris, Haumea, Makemake, sao chổi.
- Mỗi cái: mục bodies.json (vi/en) + ảnh .webp + dùng khung 3D sẵn + narration vi/en + sinh mp3 (máy user, không tốn quota Claude) + trang SEO bằng script + sitemap.

**B. Đặt chân cho 183 nước còn lại** (quota CAO nếu làm hết; làm theo đợt 20–30 nước)
- Bước 0 (rẻ, làm trước): kiểm độ phủ Mapillary "chạm đâu đứng đó" — nước nào đã đứng được thì không cần ảnh riêng.
- Rồi theo đợt: thủ đô/di sản nổi tiếng, ảnh Wikimedia Commons (kiểm giấy phép từng ảnh) → tải, tạo bản nhỏ, đẩy R2, cập nhật panos.json byCountry. Mỗi đợt 1 agent Sonnet + script.

Thứ tự gợi ý: Bước 0 Mapillary → A (4–5 thiên thể) → B từng đợt.
