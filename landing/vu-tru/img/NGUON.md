# Nguồn ảnh — /vu-tru (P0)

Ảnh lưu tạm tại đây, sau sẽ chuyển lên R2. Nén bằng `scripts/vutru/make-img.js` (WebP).

## Texture hành tinh (mercury, venus, earth, mars, jupiter, saturn, uranus, neptune, moon)
- Nguồn: Solar System Scope, "Solar Textures" (https://www.solarsystemscope.com/textures/), tệp 2k_*.jpg.
- Giấy phép: **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/), dựa trên dữ liệu NASA. Phải ghi: "Texture: Solar System Scope (CC BY 4.0)".
- Đã thu nhỏ: 1024x512 (Trái Đất 2048x1024), đổi sang WebP.
- Mặt Trời: không dùng texture (màu đơn + sprite quầng sáng sinh bằng canvas). Vành Sao Thổ: sinh bằng canvas, không có ảnh.

## 360° Sao Hỏa — `pano-sao-hoa.webp`
- Nguồn: NASA/JPL-Caltech/Malin Space Science Systems, "Curiosity Rover — Rocknest Panorama" (PIA16453), tệp gốc 13726x3008 (360° ngang, ~79° dọc),
  lấy qua Wikimedia Commons: https://commons.wikimedia.org/wiki/File:PIA16453-MarsCuriosityRover-RocknestPanorama-20121126.jpg
- Giấy phép: **phạm vi công cộng** (ảnh NASA/JPL). Ghi nguồn: "NASA/JPL-Caltech/MSSS".
- Xử lý: thu nhỏ về 2048 ngang, đặt vào khung equirectangular 2048x1024; phần trời phía trên và đất phía dưới ngoài vùng chụp được **tô gradient theo màu mép** (không phải ảnh thật, chỉ để lấp khung).

## Đợt V1 (2026-12-20) — Trái Đất đa lớp, Ngân Hà, sao, vị trí thật
- `milkyway.webp` — Solar System Scope "Stars/Milky Way" (2k_stars_milky_way.jpg, 2048x1024). **CC BY 4.0**, dựa trên dữ liệu ESA/Gaia. Ghi: "Texture: Solar System Scope (CC BY 4.0)".
- Ảnh Trái Đất (đã THAY ngày 2026-12-20 bởi K2, bỏ ảnh từ ví dụ three.js; dựng bằng `scripts/vutru/make-earth-tex.js`):
  - `earth-lights.webp` (đèn thành phố) — **NASA Earth Observatory, "Black Marble 2016"** (Visible Earth ảnh 144898, NASA Earth Observatory/NOAA NGDC; dữ liệu Suomi NPP VIIRS) — **phạm vi công cộng**, thu nhỏ 2048x1024. Ghi: "NASA Earth Observatory".
  - `earth-clouds.webp` (mây, alpha = độ sáng) — Solar System Scope "2k_earth_clouds" (dựa trên dữ liệu NASA), **CC BY 4.0**. Ghi: "Texture: Solar System Scope (CC BY 4.0)".
  - `earth-normal.webp` — Solar System Scope "2k_earth_normal_map", **CC BY 4.0**.
  - `earth-spec.webp` (biển loá) — mặt nạ nước SUY RA bằng thuật toán từ `earth.webp` (Solar System Scope, CC BY 4.0); là tác phẩm phái sinh, giữ ghi nguồn CC BY 4.0.
  - Không còn tệp nào lấy từ kho ví dụ three.js.
- `pano-sao-hoa.webp` — vẫn là NASA/JPL-Caltech/MSSS (công cộng), nhưng phần TRỜI được VẼ LẠI (gradient bơ sữa lấy màu từng cột mép ảnh, làm mờ ngang; vùng sáng cháy sát chân trời kéo về màu ấm) bằng `scripts/vutru/make-img2.js`. Phần trời không phải ảnh thật.
- `data/stars.json` — danh mục HYG v4.1 (astronexus, https://github.com/astronexus/HYG-Database), **CC BY-SA 4.0** (tổng hợp Hipparcos/Yale/Gliese). Lọc mag<5.9 (4484 sao) + 63 tên sao sáng bằng `scripts/vutru/build-stars.js`. Ghi nguồn + giữ giấy phép chia sẻ tương tự cho tệp dữ liệu này.
- `lib/astronomy.browser.min.js` — astronomy-engine 2.1.19, **MIT** (Don Cross), tính kinh độ hoàng đạo nhật tâm các hành tinh + Mặt Trăng theo ngày giờ.
- Io, Europa, Titan, Sao Diêm Vương, Ceres, Vesta, Bennu: KHÔNG có ảnh. Bề mặt/đá sinh bằng thuật toán trong `js/vt-minor.js` (mô phỏng nghệ thuật theo màu và đặc điểm thật; không phải mô hình NASA — chưa tải được glTF công cộng).

## Đợt K2 (2026-12-20) — điện ảnh
- `pano-sao-hoa.webp` — vẫn NASA/JPL-Caltech/MSSS (công cộng). K2 chỉ làm mịn: phủ dải haze quanh chân trời (che vệt cam nhạt) + làm mờ nhẹ ~100px quanh đường nối trái/phải bằng `scripts/vutru/fix-pano-mars.js`. Phần trời vẫn là gradient vẽ lại, KHÔNG phải ảnh thật.
- 360° Mặt Trăng và các nơi khác (Sao Thủy, Sao Kim, Io, Europa, Titan, Sao Diêm Vương, Ceres, Vesta, Bennu): **cảnh DỰNG bằng thuật toán** (`js/vt-simpano.js`, canvas 2D lúc chạy, không có tệp ảnh), giao diện ghi "Cảnh mô phỏng". Chưa tìm được toàn cảnh Apollo công cộng tải được (Wikimedia Commons trả 429 lúc làm). Việc sau: thay bằng ảnh Apollo/NASA thật (public domain) khi tải được.
- Khí khổng lồ: tầng mây sinh bằng shader (`js/vt-cine-cloud.js`), không có ảnh. Âm thanh: tổng hợp tại chỗ bằng Web Audio (`js/vt-cine-audio.js`), không dùng tệp âm thanh.
- `data/stars.json` — HYG v4.1 (astronexus): giấy phép đúng là **CC BY-SA 4.0** (Attribution-ShareAlike). Phải ghi nguồn "HYG Database, astronexus, CC BY-SA 4.0" và giữ giấy phép chia sẻ tương tự cho riêng tệp dữ liệu này (không lan sang mã nguồn của trang).

## Đợt K3 (2026-12-20) — hạ cánh
- Không thêm ảnh mới. Đã thử tìm toàn cảnh Apollo công cộng trên Wikimedia Commons (có "Apollo 17 Moon Panorama", "Apollo 11 Panorama Station 2", "Apollo 14 First Panorama"...), nhưng đó là DẢI cắt (không phủ trời + đất 360°) và API bị giới hạn 429 khi tải tiếp; chưa ghép được. Ứng viên để làm sau: ghép dải Apollo 17 vào khung equirect như đã làm với Sao Hỏa.
- Cảnh 360° Mặt Trăng/Sao Thủy/Sao Kim/Io/Europa/Titan/Sao Diêm Vương vẫn là cảnh DỰNG, nay bằng địa hình nhiều tầng phối cảnh + bóng ép theo Mặt Trời thấp (`js/vt-simterrain.js`), trời đen tuyền không sao (nơi không khí quyển), Trái Đất trên trời Mặt Trăng ~1,9° (5 px). Mặt đất cận cảnh "nhìn xuống chân" (`js/vt-cine-ground.js`) cũng sinh bằng canvas theo màu đất từng nơi.

## Đợt H1 (2026-12-20) — đi bộ 3D (`img/terrain/`)
Tất cả sinh bằng `scripts/vutru/terrain-prep.py` (python: numpy + pillow) từ dữ liệu NASA công cộng (không bản quyền, ghi nguồn theo thông lệ). Tệp gốc tải về thư mục tạm, KHÔNG lưu trong repo.
- **Mặt Trăng — Tranquility Base / Apollo 11 (Biển Tĩnh Lặng)**: `moon-h.webp` (độ cao 16-bit mã hoá R=byte cao, G=byte thấp, WebP lossless, 1024², vùng 4,1 × 4,1 km) + `moon-c.webp` (ortho 2048², đã nhuộm tông xám regolith) + `moon.json`.
  Nguồn: LROC NAC DTM Apollo 11 (độ phân giải 2 m/điểm, sai số ±1,8 m so với LOLA), NASA/GSFC/Arizona State University (LROC), PDS `LRO-L-LROC-5-RDR-V1.0`, sản phẩm `NAC_DTM_APOLLO11` và ortho `NAC_DTM_APOLLO11_M150361817_2M` (https://pds.lroc.im-ldi.com/). Điểm đứng = vị trí Tranquility Base (0,674°N 23,473°E).
- **Sao Hỏa — Jezero (miệng núi lửa, đích của Perseverance)**: `mars-h.webp` (1024², vùng 3,03 × 3,03 km) + `mars-c.webp` (ortho 2048², ảnh xám đỏ HiRISE được nhuộm màu đất Sao Hỏa — màu là TÔ LẠI, không phải ảnh màu thật) + `mars.json`.
  Nguồn: HiRISE DTM `DTEEC_045994_1985_046060_1985_U01` (1,01 m/điểm) và ortho `ESP_045994_1985_RED_A_01_ORTHO` (0,25 m/điểm), NASA/JPL/University of Arizona (MRO HiRISE), PDS `MRO-M-HIRISE-5-DTM-V1.0` (https://hirise-pds.lpl.arizona.edu/PDS/DTM/ESP/). Vùng cắt: 3 km có nhiều chênh cao nhất, không thiếu dữ liệu.
- Địa hình chạy bằng shader tự viết; độ cao CPU/GPU đọc từ cùng ảnh. Đá rải quanh người, chi tiết nhiễu gần, bụi Sao Hỏa, Trái Đất trên trời Mặt Trăng (`img/earth.webp`): DỰNG thêm, không phải dữ liệu NASA.
- **Vịnh Hạ Long 3D**: không có tệp ảnh/dữ liệu nào — núi đá vôi, nước, trời, thuyền sinh hoàn toàn bằng thủ tục trong `js/vt-halong*.js` (cảnh dựng nghệ thuật, giao diện ghi "Mô phỏng").

## Đợt S5 (2026-12-20) — chia sẻ + AR (`img/ar/`)
- `img/ar/<id>.glb` (Android Scene Viewer) và `<id>.usdz` (iOS AR Quick Look) cho 10 vật thể: Mặt Trời, 8 hành tinh, Mặt Trăng. Cầu ~30 cm (Sao Thổ 20 cm + vành ~45 cm); mỗi tệp < 1,5 MB. Sinh bằng `scripts/vutru/ar-build.js` (three r170 GLTFExporter/USDZExporter, vendor ở `scripts/vutru/ar-vendor/`, MIT).
- Texture dùng lại từ mục đầu (1024x512): **Solar System Scope, "Solar Textures", CC BY 4.0**, dựa trên dữ liệu NASA. Ghi: "Texture: Solar System Scope (CC BY 4.0)". Mặt Trời: không texture, hạt lửa sinh bằng thuật toán trong `ar-page.html`; vành Sao Thổ = các dải màu đặc (không ảnh).
- Máy chủ phải trả `.usdz` với `Content-Type: model/vnd.usdz+zip` và `.glb` với `model/gltf-binary` (Quick Look / Scene Viewer cần https).
- Ảnh chụp từ chế độ máy ảnh (`js/vt-share-*.js`) tự ghi công theo cảnh: thiên thể = Solar System Scope CC BY 4.0 + NASA; Trái Đất/nước = thêm NASA Earth Observatory + Natural Earth; 360° nước = tác giả/giấy phép ảnh Commons; Mapillary = "© <người chụp> · CC BY-SA 4.0 · Mapillary"; Sao Hỏa 360° = NASA/JPL-Caltech/MSSS; đi bộ = LROC/HiRISE hoặc "cảnh dựng nghệ thuật" (Hạ Long).

## Đợt FX6b (2026-12-20) — thời tiết, mùa, núi lửa, động đất
- Thời tiết thật: Open-Meteo (open-meteo.com), API công khai không khoá, dùng phi thương mại/ghi nguồn (CC BY 4.0); gọi trực tiếp từ trình duyệt, lỗi mạng thì không hiệu ứng.
- Động đất: USGS Earthquake Hazards Program, feed GeoJSON `4.5_week` (dữ liệu công cộng của chính phủ Hoa Kỳ).
- Núi lửa: Smithsonian Institution, Global Volcanism Program, *Volcanoes of the World* (volcano.si.edu), lớp Holocene qua WFS công khai; chỉ lấy toạ độ, độ cao, năm phun gần nhất; truy cập 2026-12-20. Mô tả 6 núi lửa nổi tiếng tự viết. Cảnh phun trào là mô phỏng.
- Băng tuyết theo mùa trên địa cầu: mặt nạ tính theo vĩ độ + tháng + vài vùng núi cao (ước lượng khí hậu, không phải ảnh vệ tinh theo ngày). Mặt nạ đất/biển dùng img/earth.webp (xem mục đầu).
- Âm thanh ầm ì: tổng hợp bằng Web Audio, không dùng tệp.


## Đợt T13A (2026-12-22) — 11 thiên thể mới (Ganymede, Callisto, Enceladus, Triton, Charon, Phobos, Deimos, Eris, Haumea, Makemake, sao chổi 67P)
- KHÔNG thêm tệp ảnh. Bề mặt 8 thiên thể tròn (Ganymede, Callisto, Enceladus, Triton, Charon, Eris, Haumea, Makemake) **sinh bằng thuật toán** trong `js/vt-minor.js` (`minorTexture2`, canvas lúc chạy): MÔ PHỎNG nghệ thuật theo màu/đặc điểm thật (vùng tối–sáng Ganymede, hố tia sáng + vòng Valhalla Callisto, "vằn hổ" xanh ở cực nam Enceladus, mũ đỏ cực bắc Charon, v.v.), KHÔNG phải ảnh NASA. Phobos, Deimos, sao chổi 67P: khối đá sinh bằng thuật toán (`rockGeometry`; 67P có dáng hai thùy "vịt cao su"), cũng là mô phỏng.
- Không có tài nguyên ngoài, không cần giấy phép. Dữ liệu số (`data/bodies.json`): NASA Planetary Fact Sheet, NASA Science (science.nasa.gov/solar-system), NASA/JPL SSD, ESA (Rosetta, JUICE) — số liệu tham chiếu, viết lại bằng lời của trang.
- Việc sau (nếu muốn ảnh thật): bản đồ Ganymede/Callisto (USGS Astrogeology, công cộng), Enceladus/Charon/Triton (NASA/JPL/USGS), 67P (ESA/Rosetta CC BY-SA IGO 3.0).

## Đợt B (2026-12-22) — điểm đặt chân mọi nước
- Không thêm tệp ảnh. Ảnh 360° các điểm mới là ảnh cộng đồng **Mapillary (CC BY-SA 4.0)**, tải từ Graph API lúc xem; tác giả + giấy phép + ngày hiện ở chip ghi công trong cảnh 360° và lưu trong `data/places/<ISO3>.json` (khoá `by`, `at`). Chi tiết nguồn điểm/giới hạn: `data/NGUON-DATA.md`.
- Tên di sản/địa danh: Wikidata (CC0). Nước chưa có ảnh 360° gần thành phố lớn: không dùng ảnh có bản quyền, không bịa; giao diện báo thật + mời đóng góp trên Mapillary.

## Đợt P5 (2026-12-22) — ảnh 360° mọi nước
- `img/pano/<ISO3>-<n>(-m).webp`: ảnh 360° Wikimedia Commons (CC0/CC BY/CC BY-SA, duyệt tay, ghi công trong panos.json + bảng ở data/NGUON-DATA.md). `img/pano/nature-<kiểu>(-m).webp`: 6 cảnh thiên nhiên minh hoạ **Poly Haven (CC0)** dùng chung cho nước không có ảnh thật — UI ghi rõ "không phải địa điểm thật".


## Âm thanh thật (2026-12-23) — nút "Nghe tiếng thật" (`audio/real/`, `data/sounds-real.json`)
- Chuyển bằng `afconvert` (macOS) sang m4a AAC mono 64 kbps (không có ffmpeg/lame), cắt tối đa 60 s. Mỗi bản ghi ghi rõ: **mic** = âm thanh thu qua micro; **sonified** = dữ liệu sóng radio/plasma/địa chấn dịch tần/nén thời gian thành âm.
- NASA (phạm vi công cộng theo NASA Media Usage Guidelines; ghi "NASA/JPL-Caltech…"): trang gốc https://www.nasa.gov/sounds-from-beyond/ (Sao Hỏa: Perseverance SuperCam gió, lốc bụi PIA25657, Ingenuity; InSight gió 2 quãng tám, động đất 22/5/2019), https://www.nasa.gov/solar-system/sounds-of-the-sun/ (SOHO/Stanford, Mặt Trời), https://www.nasa.gov/missions/mms/nasa-listens-in-as-electrons-whistle-while-they-work/ (Trái Đất: chorus + whistler, EMFISIS Van Allen Probes, NASA/Univ. of Iowa), https://www.jpl.nasa.gov/images/pia25030-audio-of-junos-ganymede-flyby/ (Ganymede, Juno), https://science.nasa.gov/resource/eerie-sounds-of-saturns-radio-emissions/ (Sao Thổ, Cassini PIA07966), https://science.nasa.gov/resource/sound-of-saturn-radio-emissions-of-the-planet-and-enceladus/ (Enceladus, Cassini 2017), https://www.nasa.gov/historical-sounds/ (Apollo 11 "Eagle has landed"; Voyager "Lightning on Jupiter").
- Đại học Iowa (nhóm Juno Waves), **CC BY 3.0**, ghi "NASA/JPL-Caltech/SwRI/Univ. of Iowa": https://jupiter.physics.uiowa.edu/juno/audio/201608/jno-bKOM-16-240.html (cực quang Sao Mộc), https://jupiter.physics.uiowa.edu/juno/audio/202209/jno-E45-LFRH-Europa-fuh-22-272-0836-1006-blk.html (Europa).
- Đã BỎ vì chưa rõ nguồn/giấy phép: Parker Solar Probe (mp3 host ở jhuapl.edu, không rõ giấy phép), Huygens/Titan và Rosetta 67P (ESA, chưa xác minh giấy phép từng tệp), "Cassini Enceladus Sound" và "Saturn Radio Emissions #1/#2" ở Historical Sounds (không có mô tả để ghi đúng nguồn), plasmaspheric hiss (tàu Polar).

## Quốc ca (2026-12-23) — sheet quốc gia, `audio/anthem/<ISO3>.m4a`
- 171/207 nước nhúng tệp quốc ca, 36 nước chỉ có link tìm YouTube (không bịa mã video). Chi tiết từng nước (tên bài, người trình bày, giấy phép, link trang Commons): `data/anthems.json`; bộ quét chạy lại được: `scripts/vutru/anthems-fetch.js`.
- Nguồn: Wikimedia Commons, chọn tệp qua Wikidata (quốc ca P85 -> âm thanh P51), kiểm giấy phép bằng API Commons (`extmetadata.LicenseShortName`); chỉ nhận Public domain (phần lớn là bộ bản ghi của US Navy Band, PD-USGov), CC0, CC BY, CC BY-SA. Phân bố: Public domain 159, CC BY-SA 4.0 6, CC0 2, CC BY 4.0 2, CC BY-SA 3.0 1, CC BY 3.0 cl 1. Mục có CC BY/BY-SA hiển thị người trình bày + giấy phép + link nguồn ngay trong hàng Quốc ca.
- Tệp là bản Commons chuyển mã mp3, nén lại AAC mono 64 kbps (.m4a) bằng `afconvert`. Loại tay: AFG (tệp Wikidata là quốc ca cũ 1978-1992).
- Một số tệp là bản ghi lịch sử (vd Úc 1927, Hungary thập niên 1920, Iceland/Israel/Estonia "bản ghi đầu tiên") hoặc bản trình bày khác nhau giữa các nước; tên bài lấy từ nhãn Wikidata.

## Đợt Hệ Mặt Trời điện ảnh (2026-12-24) — `sky/`
- `sky/milkyway-lg.webp` (4096x2048, ~1,2 MB; máy tính bảng/máy tính) và `sky/milkyway-sm.webp` (2048x1024, ~170 KB; điện thoại): ảnh toàn trời
  "The Milky Way panorama" (eso0932a), https://www.eso.org/public/images/eso0932a/ — **ESO/S. Brunier**, **CC BY 4.0**. Ghi: "ESO/S. Brunier (CC BY 4.0)".
- Xử lý: thu nhỏ, hạ mức đen + tăng gamma nhẹ, nén WebP (`scripts/vutru/make-sky.js`). Toạ độ thiên hà, dựng đúng độ nghiêng so với mặt phẳng hoàng đạo.
