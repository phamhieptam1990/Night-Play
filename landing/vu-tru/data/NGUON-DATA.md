# Nguồn dữ liệu quốc gia — Khám Phá Vũ Trụ

Sinh bằng `scripts/vutru/build-countries.js` (chạy lại được, có cache). Không sửa tay các tệp sinh ra.

| Dữ liệu | Nguồn | Giấy phép | Tệp |
|---|---|---|---|
| Đường biên, bờ biển (110m địa cầu, 50m từng nước), thành phố & thủ đô | Natural Earth (naturalearthdata.com) | Phạm vi công cộng | `geo/world-110.json`, `geo/c/<ISO3>.json` |
| Dân số (năm mới nhất) | Ngân hàng Thế giới SP.POP.TOTL khi mới hơn Wikidata | CC BY 4.0 (ghi "Nguồn: World Bank") | `countries.json` (`pop`, `popYear`) |
| Tên, thủ đô, dân số, diện tích, ngôn ngữ, tiền tệ, múi giờ, mã gọi, tên miền, GDP/người, tên cờ | Wikidata | CC0 | `countries.json` |
| Tóm tắt từng nước (`summary`) + liên kết bài gốc (`wiki`) | Wikipedia vi/en (REST `page/summary`) | CC BY-SA 4.0 — phải ghi "Nguồn: Wikipedia (CC BY-SA)" kèm liên kết `wiki` | `countries-vi.json`, `countries-en.json` |
| Cờ (SVG) | Wikimedia Commons `Special:FilePath/<flag.file>` (tải lười, không lưu repo) | Cờ quốc gia: phần lớn phạm vi công cộng | — |
| "Điều thú vị" | Sinh bằng code từ số liệu Wikidata (xếp hạng, tỉ lệ), không viết tay | — | `countries-*.json` (`facts`) |
| Câu chào bằng tiếng bản xứ | Soạn tay trong `scripts/vutru/d1-facts.js`, chỉ những câu chắc chắn | — | `countries.json` (`greeting`) |
| Metadata ảnh 360° | Wikimedia Commons API (imageinfo/extmetadata); CHƯA tải ảnh | Từng ảnh: CC0 / CC BY / CC BY-SA / PD (ghi tác giả + giấy phép trong `panos.json`, hiển thị trên ảnh) | `panos.json` |

Ghi chú
- Mã nước theo ISO alpha-3; Kosovo dùng `XKX` (mã tạm). Nước nhỏ không có trong Natural Earth 110m được lấy hình 50m làm gọn.
- `territory:true`: vùng lãnh thổ phổ biến (Hồng Kông, Macao, Puerto Rico, Greenland...). Không tính vào xếp hạng thế giới.
- `popYear`: năm của số liệu dân số trong Wikidata (có thể cũ hơn con số trong bài tóm tắt Wikipedia); UI nên hiện năm.
- Thiếu bản tóm tắt vi thì trường `summary` vắng mặt (UI ẩn), không tự dịch.
- Ranh giới/quốc gia theo Natural Earth, chỉ minh hoạ giáo dục, không mang ý nghĩa chính trị.

## Ảnh 360° địa danh (P4) — `img/pano/<ISO3>-<n>.webp` (4096×2048) + `-m.webp` (2048×1024)
Nguồn: Wikimedia Commons (metadata qua API; ảnh gốc tải về rồi nén WebP, không chỉnh sửa nội dung). Giấy phép CC0 / CC BY / CC BY-SA: giữ ghi công tác giả + link, ảnh dẫn xuất chia sẻ cùng giấy phép (BY-SA). Tổng ~34MB, sau sẽ chuyển R2. Mapillary/Flickr không dùng (cần khoá API). Chạy lại: `p4-search.js` → `p4-fetch.js` (cần puppeteer-core, giãn cách chậm vì upload.wikimedia.org trả 429) → `build-countries.js` → `p4-apply.js` → `p4-check.js`.

| Mã | Địa danh (vi) | Tác giả | Giấy phép | Trang gốc |
|---|---|---|---|---|
| VNM-1 | Phố quanh Hồ Hoàn Kiếm, Hà Nội | bemaps_hn_kien | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Mapillary_(692877559372443,_Yh9tzqFokRmQsaAUdPGJT0)_(bemaps_hn_kien)_2023-09-19_11H03M48S014.jpg |
| VNM-2 | Đường phố Quận 1, TP. Hồ Chí Minh | bemaps_1pd | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Mapillary_(299941015694938,_o8RhGkIP3LW9aMqBTYdnV0)_(bemaps_1pd)_2023-06-01_08H08M06S232.jpg |
| VNM-3 | Đồng bằng sông Cửu Long | Omar David Sandoval Sida | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Mekong_Delta_2024_360.jpg |
| THA-1 | Đường phố Bangkok | mapconcierge | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Mapillary_(JIgtm4r7flTEpoxc28sjDG)_(mapconcierge)_2024-12-18_02H04M35S025.jpg |
| EGY-1 | Đỉnh núi Sinai (Gebel Musa) | asturksever | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Photo_from_Mapillary_2025-11-20_(1628587201849939).jpg |
| KEN-1 | Nairobi (sảnh khách sạn Westlands) | Sdkb | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Novotel_Nairobi_Westlands_lobby_photosphere.jpg |
| AUS-1 | Đỉnh núi Morgan, Vườn quốc gia Kosciuszko | Steve Bittinger from Canberra, Australia | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Kosciuszko_National_Park_(52035335988).jpg |
| AUS-2 | Wagga Wagga nhìn từ trên cao | Bidgee | CC BY-SA 3.0 au | https://commons.wikimedia.org/wiki/File:360%C2%B0_aerial_panorama_from_Rocky_Hill.jpg |
| NZL-1 | Đường phố trung tâm Auckland | ralley | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Mapillary_(ZJMx16tnGzKpVaSTewDmdL)_(ralley)_2021-12-18_06H48M17S000.jpg |
| PER-1 | Quảng trường Armas, Cusco | Johnattan Rupire | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Plaza_de_armas_del_Cusco,_vista_360.jpg |
| PER-2 | Di tích Mateo Salado, Lima | Yachaqruna | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Explanada_Mateo_Salado_desde_el_ingreso_Piramide_A_o_Templo_Mayor.jpg |
| JPN-1 | Đại Phật Kamakura | ProtoplasmaKid | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Panor%C3%A1mica_360_-_Buda_del_Templo_de_Kamakura.jpg |
| JPN-2 | Công viên lịch sử Nakoku, Fukuoka | AsPJT | CC0 | https://commons.wikimedia.org/wiki/File:Fukuoka-shi_Nakoku,_House_A_360-degree.jpg |
| KOR-1 | Bãi đất Saemangeum (Jamboree Scout Thế giới) | Wvdp | CC0 | https://commons.wikimedia.org/wiki/File:Saemangeum_evacuation_panorama_(2023).jpg |
| CHN-1 | Khuôn viên Đại học Sơn Đông, Tế Nam | SunRuikang | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%E5%B1%B1%E4%B8%9C%E5%A4%A7%E5%AD%A6%E8%B6%B5%E7%AA%81%E6%B3%89%E6%A0%A1%E5%8C%BA%E5%85%A8%E6%99%AF%E5%9B%BE.jpg |
| IND-1 | Hyderabad nhìn từ trên cao | iMahesh | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Aerial_view_of_Hyderabad_around_Malkam_cheruvu_(360_panorama).jpg |
| IND-2 | Trường Quốc tế Taiyabpur, Uttar Pradesh | IShivkumarverma | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:International_School_Taiyabpur_Sujatganj.jpg |
| FRA-1 | Bảo tàng Louvre | Daniel Kraft | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Louvre_panosphere_20200303.jpg |
| FRA-2 | Công viên Vert-Galant, Paris | Daniel Kraft | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Square_du_Vert-Galant_panosphere.jpg |
| ITA-1 | Bãi biển Poetto, Cagliari | Bella MIao | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Cagliari,_Italy.jpg |
| ITA-2 | Thành Casale Monferrato | Ivan Ruggiero | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Cittadella_Monferrato_(360).jpg |
| GBR-1 | Bexhill-on-Sea, Đông Sussex | Alexis Markwick | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Bexhill_100_2023,_Polegrove,_Bexhill_(360_aerial_panorama).jpg |
| GBR-2 | Công viên Broad Oak, Bexhill | Alexis Markwick | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Broad_Oak_Park,_Bexhill_(360_aerial_panorama).jpg |
| DEU-1 | Tàn tích lâu đài Reußenstein | Pascal Dihé | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:360%C2%B0_Burgruine_Reu%C3%9Fenstein.jpg |
| DEU-2 | Thị trấn Landau, Bayern | SimonWaldherr | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Landau_Stadt_Panorama.jpg |
| ESP-1 | Đá khắc Ombreiro, Lugo | Rodrigo Rega | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Petroglifo_Ombreiro_y_vistas_de_Lugo.jpg |
| ESP-2 | Tế đàn Adai, Pena Fita | Rodrigo Rega | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Altar_de_Adai_360.jpg |
| ZAF-1 | Cáp treo Núi Bàn, Cape Town | Discott | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wikimania_2018_scouting_trip_-_360_degrees_cable_car.jpg |
| ZAF-2 | Rừng cây bụi fynbos, Groot Winterhoek | Discott | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Fynbos_18_months_after_fire_-_360_degree_photo.jpg |
| USA-1 | Đường gỗ đầm lầy Siebenthaler, Ohio | loganrickert | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:360_Siebenthaler_Fen_Boardwalk.jpg |
| USA-2 | Quảng trường Towson, Maryland | theinstantmatrix | CC0 | https://commons.wikimedia.org/wiki/File:Towson_Square_2017-11-27_spherical_shot.jpg |
| CAN-1 | Thác Niagara (Horseshoe Falls) | G. Edward Johnson | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:360_photo_between_Horseshoe_and_American_Falls_Niagara_Falls_Canada_2025-09-06_19-12-46_1.jpg |
| BRA-1 | Thác Iguaçu | Ricardo de Sampaio Dagnino | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Cataratas_do_Igua%C3%A7u_-_Panorama_360.jpg |
| BRA-2 | Đài tưởng niệm Mỹ Latinh, São Paulo | Ricardo Dagnino | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Memorial_da_Am%C3%A9rica_Latina_Panorama_360.jpg |
| ISL-1 | Nhà thờ Hallgrímskirkja, Reykjavík | G. Edward Johnson | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Hallgr%C3%ADmskirkja_Reykjavik_Iceland_360_degree_panorama_2026-02-08_08-00-31_1.jpg |
| ISL-2 | Mạch nước phun Strokkur | G. Edward Johnson | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Strokkur_Geysir_Iceland_360_degree_panorama_2026-02-06_07-59-00_1.jpg |
| NOR-1 | Công viên Lademoen, Trondheim | Asbjørn | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Lademoen_park_A_Buen_360.jpg |
| NOR-2 | Ga Bergen | Asbjørn | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Bergen_stasjon_360.jpg |
| MEX-1 | Quảng trường Zócalo, Thành phố Mexico | ProtoplasmaKid | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Panorama_esf%C3%A9rico_de_la_Plaza_de_la_Constituci%C3%B3n_de_la_Ciudad_de_M%C3%A9xico.jpg |
| MEX-2 | Balderas, Thành phố Mexico | ProtoplasmaKid | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Panor%C3%A1mica_360_-_2026_-_Balderas_-_03.jpg |

Ghi chú: ảnh Hà Nội/Sài Gòn/Bangkok/Auckland/Sinai là ảnh đường phố Mapillary (CC BY-SA) đăng trên Commons; mép dưới có mui xe/thiết bị. Mô phỏng (`sim`): VNM = `halong` (chưa tìm được ảnh 360° thật của Vịnh Hạ Long/Hội An/Huế/Sa Pa/Phong Nha có giấy phép mở). Dân số: Wikidata, nếu Ngân hàng Thế giới (SP.POP.TOTL, CC BY 4.0) có năm mới hơn thì dùng (`popYear`).

## Mapillary (đặt chân bất kỳ đâu, M1)
- Dịch vụ: Mapillary Graph API v4 (`https://graph.mapillary.com/images?is_pano=true&bbox=…`, `/{id}?fields=thumb_original_url`), ảnh 360° do cộng đồng đóng góp, giấy phép CC BY-SA 4.0 (https://help.mapillary.com/hc/en-us/articles/115001770409). Mỗi ảnh hiển thị "© <creator>, Mapillary, CC BY-SA" kèm liên kết `https://www.mapillary.com/app/?pKey=<id>` và ngày chụp.
- Token client (chỉ quyền READ) ở `data/config.json` khoá `mapillaryToken`; trang nạp từ đó, không ghi chỗ khác. Không lưu ảnh về máy chủ (ảnh nạp trực tiếp từ CDN Mapillary).
- Hạn mức dùng: tối đa ~3 request tìm ảnh + 1 request ảnh kề mỗi bước; không có ảnh gần thì thêm 8 request dò ô lân cận.

## Điểm đặt chân mọi nước (đợt B, 2026-12-22) — `data/places/<ISO3>.json`
- Sinh bằng `node scripts/vutru/b-places.js [--only=ISO3,…] [--resume]` (CONC=số nước chạy song song). Mỗi nước một tệp nhỏ (≤2 KB), chỉ mục `index.json`; trang tải theo nước khi mở sheet, không nạp hết lúc đầu (tổng ~155 KB).
- Điểm: thủ đô + thành phố lớn (Natural Earth, `data/geo/c`) + Di sản Thế giới UNESCO (Wikidata CC0: thuộc tính P757 có toạ độ P625, nhãn vi/en qua wbgetentities). Tên thiếu tiếng Việt dùng tên tiếng Anh.
- Ảnh: với mỗi điểm hỏi Mapillary Graph API (`images?is_pano=true&bbox=…`, khung 300 m, rồi 2 km/5 km với thành phố) lấy ảnh 360° GẦN NHẤT. Chỉ lưu id ảnh, toạ độ, tên tác giả, ngày chụp, khoảng cách (m) — KHÔNG tải ảnh về; trình duyệt lấy ảnh qua token READ ở `data/config.json` (như M1). Ảnh Mapillary: CC BY-SA 4.0, chip ghi công hiện ngay trong cảnh 360°.
- Hạn chế: Graph API trả lỗi 500 "Checked 15000 images…" khi khung có ít pano → coi là "không có"; nên một số nước (53) báo "chưa có ảnh". Chạy lại `--only=` khi Mapillary phủ thêm.

### Cách chạy lại P5 (đặt chân mọi nước) — scripts/vutru/p5-*.js
Commons giới hạn rất chặt (API ~1 request/4–5 s; ảnh ~600 KB/phút/IP, chỉ cho thumb 1280/1920/3840) nên chạy là việc nền, có cache + tiếp tục được. Thư mục làm việc `$P5` (mặc định scratchpad/p5).
1. `node scripts/vutru/p5-discover.js` rồi `p5-discover2.js` — tìm metadata ảnh 360° giấy phép mở theo nước (`$P5/raw.json`).
2. `node scripts/vutru/p5-select.js [--list]` — chọn ảnh: chỉ ảnh đã duyệt tay có trong `p5-names.json` (tên vi/en), kiểm ảnh đúng nước (GPS trong bán kính / tên nước trong tiêu đề-danh mục), khử trùng toạ độ, tối đa 3–4 ảnh/nước (kể cả P4). Thêm ảnh = thêm dòng vào p5-names.json.
3. `NODE_PATH=<puppeteer-core> node scripts/vutru/p5-fetch.js` — tải thumb 1920px, nén WebP (file ≤~1,5 MB + `-m`). Nâng chất lượng dần: `P5_W=3840 P5_UPGRADE=1 …` (ảnh gốc ở `orig` trong panos.json).
4. `node scripts/vutru/p5-nature.js` + `P5_SEL=sel-nature.json … p5-fetch.js` — nước KHÔNG có cả ảnh Commons lẫn điểm Mapillary (data/places) -> cảnh thiên nhiên minh hoạ Poly Haven (CC0), 6 cảnh dùng chung (`type:"nature"`), giao diện ghi "KHÔNG phải địa điểm thật của nước này".
5. `node scripts/vutru/p5-apply.js` (gộp panos.json, `mapillary`, panoCount, bảng nguồn bên dưới) rồi `node scripts/vutru/p4-check.js` (đủ 207 nước, 2:1, giấy phép).
Thứ tự ưu tiên khi bấm "Đặt chân": ảnh Commons thật > Mapillary (data/places) > cảnh minh hoạ. Ảnh tự do duy nhất; không ảnh bản quyền.

<!-- P5:BEGIN -->
## Ảnh 360° đợt P5 (95 ảnh Commons + 6 cảnh minh hoạ Poly Haven)
Sinh bởi p5-apply.js (đừng sửa tay). Commons: ảnh 360° duyệt tay từng tấm (p5-names.json), giữ ghi công + link; bản dẫn xuất cùng giấy phép. Nước thiếu ảnh Commons dùng Mapillary (data/places, nguồn "mapillary" trong panos.json) hoặc, nếu không có cả hai, cảnh thiên nhiên minh hoạ CC0 gắn nhãn "không phải địa điểm thật".

| Mã | Địa danh (vi) | Tác giả | Giấy phép | Trang gốc |
|---|---|---|---|---|
| AUS-3 | Rạn san hô gần đảo Heron (dưới nước) | © Underwater Earth / XL Catlin Seaview S | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Heron_Bommie_SVII.jpg |
| JPN-3 | Hồ ngầm trong hang Ryusendo, Iwate | --[[利用者:あおもりくま/あおもりくま]]（会話） 2020年11月21日  | Public domain | https://commons.wikimedia.org/wiki/File:Ryusendo_Cave_Underground_Lake_R0012466_20201115101141.JPG |
| JPN-4 | Chùa Monju-ji, Kumagaya | AsPJT | CC0 | https://commons.wikimedia.org/wiki/File:Kumagaya_Monjyu-ji,_360-degree.jpg |
| CHN-2 | Hồ Shudu, Vân Nam | Alex Radosnov (https://polyhaven.com/all | CC0 | https://commons.wikimedia.org/wiki/File:Shudu_lake_-_Panorama_(Alex_Radosnov_via_Poly_Haven).jpg |
| CHN-3 | Chính Dương Môn, Bắc Kinh | Greg Zaal | CC0 | https://commons.wikimedia.org/wiki/File:Zhengyang_gate_%E2%80%93_Panorama_(Greg_Zaal_via_Poly_Haven).jpg |
| ITA-3 | Thánh đường Santa Maria del Lavello | Kaitu | CC0 | https://commons.wikimedia.org/wiki/File:Church_of_Santa_Maria_del_Lavello_-_photosphere_from_transept_of_left_altar.jpg |
| GBR-3 | Nhà nguyện Brompton Oratory, London | Diliff | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Brompton_Oratory_360x180,_London,_UK_-_Diliff.jpg |
| GBR-4 | Sảnh ga King's Cross, London | Diliff | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Kings_Cross_Railway_Station_Concourse_360x180,_London,_UK_-_Diliff.jpg |
| DEU-3 | Bảo tàng Lịch sử Đức, Berlin | Ansgar Koreng | CC BY-SA 3.0 de | https://commons.wikimedia.org/wiki/File:Palais_am_Festungsgraben,_Zeughaus,_Deutsches_Historisches_Museum,_Berlin-Mitte,_360_Grad_Panorama,_160101,_ako.jpg |
| DEU-4 | Công viên Cảnh quan Duisburg-Nord (lò cao) | DerMische | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Landschaftspark-Duisburg-Nord_Hochofen_Panorama.jpg |
| ESP-3 | Nhà thờ San Andrés, Calatayud | Diego Delso | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Panor%C3%A1mica_esf%C3%A9rica_de_San_Andr%C3%A9s,_Calatayud,_Espa%C3%B1a,_2014-12-29,_DD_01-176_HDR_PAN.JPG |
| ZAF-3 | Vùng Clarens, Free State | Dimitrios Savva (Photography), https://p | CC0 | https://commons.wikimedia.org/wiki/File:Clarens_midday_-_Panorama_(Dimitrios_Savva_and_Jarod_Guest_via_Poly_Haven).jpg |
| USA-3 | Đảo Olmsted, thác Great Falls (Maryland) | G. Edward Johnson | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:360_panorama_Crossing_bridge_1_Olmsted_Island_Trail_Great_Falls_MD_2026-10-27_10-32-38_1.jpg |
| CAN-2 | Công viên thiên nhiên Bois-de-Liesse, Montréal | Maxime Laterreur | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Parc-nature_du_Bois-de-Liesse,_panorama_360,_Montr%C3%A9al,_Qu%C3%A9bec,_Canada.jpg |
| BRA-3 | Sân trong Bảo tàng Catavento, São Paulo | Ricardo de Sampaio Dagnino | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:P%C3%A1tio_interno_do_Museu_Catavento_-_Panorama_360.jpg |
| BRA-4 | Vườn thực vật Plantarum, Nova Odessa | Ricardo de Sampaio Dagnino | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Jardim_Botanico_Plantarum_360_graus.jpg |
| ISL-3 | Thác Gullfoss | G. Edward Johnson | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Gullfoss_Waterfall_Iceland_360_degree_panorama_2026-02-06_09-25-21_1.jpg |
| MEX-3 | Quảng trường La Conchita, Mexico City | ProtoplasmaKid | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Panor%C3%A1mica_360_-_2026_-_Plaza_La_Conchita.jpg |
| MEX-4 | Trung tâm lịch sử Guadalajara (nhìn từ drone) | ProtoplasmaKid | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Sobrevuelo_nocturno_con_dron_del_Centro_Hist%C3%B3rico_de_Guadalajara_07.jpg |
| PRT-2 | Nhà nguyện tháp Belém, Lisbon | Richard Nevell | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Chapel_of_Belem_Tower_-_photosphere.jpg |
| PRT-3 | Thư viện công Évora (Sala Nova) | Waldyrious | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Biblioteca_P%C3%BAblica_de_%C3%89vora_-_Sala_Nova_(360_panorama).jpg |
| ALB-1 | Trung tâm mới Tirana | NestedLoops | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Tirana_New_Center_2017_-_360_Photosphere_1.jpg |
| ARG-1 | Công viên Tưởng niệm, Buenos Aires | TitiNicola | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Parque_de_la_memoria_-_4_-_360.jpg |
| ARG-2 | Hội trường Đại học Quốc gia Litoral, Santa Fe | TitiNicola | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Paraninfo_-_Universidad_Nacional_del_Litoral_-_360%C2%B0.jpg |
| ARM-1 | Trước Phòng tranh Quốc gia, Yerevan | Aleksey Chalabyan a.k.a Xelgen | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:360_Panorama_-_New_Year_decorations_in_front_of_National_Gallery_Building_of_Armenia,_Yeravan_2022.jpg |
| ARM-2 | Tượng đài Hovhannes Tumanyan, Yerevan | Aleksey Chalabyan a.k.a Xelgen | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:360_panorama_-_Monument_to_Hovhannes_Tumanuan_in_his_house_museum_in_Dsegh.jpg |
| AUT-1 | Quảng trường Bergmannsplatz, Eisenerz | Daniel Kraft | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Eisenerz_Bergmannsplatz_panosphere_20210723.jpg |
| AUT-2 | Hẻm núi khô Haindlkar | Daniel Kraft | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Haindlkar_canyon_panosphere_20200622.jpg |
| AUT-3 | Nhà thờ giáo xứ Ellmau (Thánh Michael) | Ansgar Koreng | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Pfarrkirche_Ellmau,_360x180,_160618,_ako.jpg |
| BGD-1 | Ga Amnura Junction | NahidHossain | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Amnura_Railway_Junction_in_360_degree_view.jpg |
| BGD-2 | Tu viện Phật giáo Shalban Vihara | Rifat.jm223 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Shalban_Vihara_WLMBD-4.jpg |
| BEL-1 | Hội trường Nghị viện châu Âu, Brussels | Peterleth | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Europa_Parlamentet_360.jpg |
| BLZ-1 | Biên giới Mexico–Belize | ProtoplasmaKid | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Panorama_esf%C3%A9rico_de_la_frontera_M%C3%A9xico_Belice.jpg |
| BGR-1 | Bảo tàng Bách khoa Quốc gia, Sofia | Georgy Palpurin ShareBulgaria team | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:360_%D0%B3%D1%80%D0%B0%D0%B4%D1%83%D1%81%D0%BE%D0%B2%D0%B0_%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0_%D0%BE%D1%82_%D0%9D%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D0%B5%D0%BD_%D0%BF%D0%BE%D0%BB%D0%B8%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8_%D0%BC%D1%83%D0%B7%D0%B5%D0%B9_3.jpg |
| KHM-1 | Chợ Trung tâm Phnom Penh | Kiensvay | CC0 | https://commons.wikimedia.org/wiki/File:360%C2%B0_Phnom_Penh_(Central_Market_2022).jpg |
| KHM-2 | Đảo Koh Pich, Phnom Penh | Kiensvay | CC0 | https://commons.wikimedia.org/wiki/File:360%C2%B0_Koh_Pich_(2022).jpg |
| CPV-1 | Đảo Boa Vista (khu nghỉ Riu Touareg) | SimonWaldherr | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Boa_Vista_Hotel_Riu_Touareg.jpg |
| CHL-1 | Đài Vera C. Rubin và Ngân Hà, Cerro Pachón | RubinObs/NOIRLab/SLAC/NSF/DOE/AURA//P. H | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Rubin,_the_Moon,_and_the_Milky_Way_(360-Panorama)_(iotw2546b).jpg |
| CHL-2 | Đài thiên văn Paranal (ESO), sa mạc Atacama | M. Cabral/ESO | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Paranal_360_(ESO_Paranal_360_Marcio_Cabral_Chile_13-CC).jpg |
| CUB-1 | Sân vận động Cinco de Septiembre, Cienfuegos | Jlimmer | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Cinco_de_Septiembre_Cienfuegos.jpg |
| CZE-1 | Ga tàu điện ngầm Háje, Praha | AVDLCZ | CC0 | https://commons.wikimedia.org/wiki/File:H%C3%A1je_metro_panorama.jpg |
| CZE-2 | Vách đá Svatovítské skály | Pastorius | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Svantovitova_skala_Panorama.jpg |
| EST-1 | Nhà Stenbock (phòng Xanh), Tallinn | Lauri Veerde | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Stenbocki_maja_360_--_sinine_tuba.jpg |
| FIN-1 | Nhà thờ chính tòa Oulu | Arto häkkilä | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Oulu_Kirkkokatu_3.jpg |
| FIN-2 | Quảng trường chợ Oulu | Arto häkkilä | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Tori_Oulu_Kopio-2.jpg |
| GEO-1 | Công viên trung tâm Orkhevi, Tbilisi | David Osipov | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:2023-06-05._Orkhevi_Central_Park,_Orkhevi,_Tbilisi_(8).jpg |
| GEO-2 | Nhà thờ Kashveti, Tbilisi (bên trong) | Unrecognizablepineapple | CC0 | https://commons.wikimedia.org/wiki/File:Kashveti_Church_inside_360.jpg |
| GRC-1 | Nhà thờ Thánh Marina, Kissos, Pelion | Geraki | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:360view_Saint_Marina_Church,_Pelion_(2).jpg |
| GIN-1 | Thác Tabouna | Aboubacarkhoraa | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Cascade_de_Tabouna_vue_360%C2%B0_2.jpg |
| IRN-1 | Lăng Saadi, Shiraz | Mshayati | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Saadi_Tomb_Panorama_Fulldome_360.jpg |
| IRN-2 | Abbas Abad, Tehran | hassan jafari | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Abbas_Abad,_Tehran,_Tehran_Province,_Iran_-_panoramio.jpg |
| JOR-1 | Wadi Rum dưới dải Ngân Hà | Faraheed | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Night_Panorama_in_Wadi_Rum.jpg |
| KAZ-1 | Phố Kulymbetov về đêm, Almaty | Nikolai Bulykin | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%90%D0%BB%D0%BC%D0%B0%D1%82%D1%8B,_%D1%83%D0%BB%D0%B8%D1%86%D0%B0_%D0%9A%D1%83%D0%BB%D1%8B%D0%BC%D0%B1%D0%B5%D1%82%D0%BE%D0%B2%D0%B0,_%D1%81%D1%84%D0%B5%D1%80%D0%BE%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0_%D0%BD%D0%BE%D1%87%D1%8C%D1%8E.jpg |
| KAZ-2 | Hồ Maly Taldykol, Astana | Nikolai Bulykin | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%90%D1%81%D1%82%D0%B0%D0%BD%D0%B0,_%D0%9C%D0%B0%D0%BB%D1%8B%D0%B9_%D0%A2%D0%B0%D0%BB%D0%B4%D1%8B%D0%BA%D0%BE%D0%BB%D1%8C,_%D1%81%D1%84%D0%B5%D1%80%D0%BE%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0.jpg |
| NLD-1 | Bến tàu Scheveningen | Wvdp | CC0 | https://commons.wikimedia.org/wiki/File:Scheveningen_Pier_panorama_-_2013-11-18.jpg |
| KGZ-1 | Công viên Fuchik, Bishkek | Nikolai Bulykin | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%91%D0%B8%D1%88%D0%BA%D0%B5%D0%BA,_%D0%BF%D0%B0%D1%80%D0%BA_%D0%A4%D1%83%D1%87%D0%B8%D0%BA%D0%B0,_%D1%81%D1%84%D0%B5%D1%80%D0%BE%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0.jpg |
| KGZ-2 | Ngã tư Tokombayev–Pudovkin về đêm, Bishkek | Nikolai Bulykin | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%91%D0%B8%D1%88%D0%BA%D0%B5%D0%BA,_%D0%A2%D0%BE%D0%BA%D0%BE%D0%BC%D0%B1%D0%B0%D0%B5%D0%B2%D0%B0-%D0%9F%D1%83%D0%B4%D0%BE%D0%B2%D0%BA%D0%B8%D0%BD%D0%B0_%D1%81%D1%84%D0%B5%D1%80%D0%BE%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0_%D0%BD%D0%BE%D1%87%D1%8C%D1%8E_(1).jpg |
| LVA-1 | Nhà thờ cổ Thánh Gertrude, Riga | U. Bardins | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:St._Gertrude_Old_Church_(Riga).jpg |
| LVA-2 | Cung điện Jelgava | U. Bardins | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Jelgava_Palace.jpg |
| MMR-1 | Lễ dâng y Kathina (Myanmar) | သူထွန်း | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%E1%80%98%E1%80%AF%E1%80%B6%E1%80%80%E1%80%91%E1%80%AD%E1%80%94%E1%80%BA%E1%80%95%E1%80%BD%E1%80%B2.jpg |
| NAM-1 | Rừng cây rung (Quiver Tree), Keetmanshoop | Reinhard Kraasch | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:RK_1910_R0010737_Pano_Quiver_Tree_Forest.jpg |
| NAM-2 | Sân chơi của người khổng lồ (Giants Playground) | Reinhard Kraasch | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:RK_1910_R0010725_Pano_Giants_Playground.jpg |
| NPL-1 | Đền Ram Mandir | Gaurav_Dhwaj_Khadka | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Ram_Mandir_360_View_Nepal.jpg |
| NPL-2 | Hồ Gosaikunda, Rasuwa | Acharya Bipin | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Gosaikunda_360.jpg |
| NPL-3 | Đền Kankali | Gaurav Dhwaj Khadka | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Kankali_Temple_360.jpg |
| MKD-1 | Nhà thờ Thánh Spas, Creshevo | Mftanet | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:360_Panorama_in_Creshevo,_St.Spas_Church.jpg |
| PAK-1 | Sheesh Mahal, pháo đài Lahore | Faizanahmad | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Seesh_Mahal_360_Panorama.jpg |
| PHL-1 | Bãi biển Magpupungko, Siargao | theinstantmatrix | CC0 | https://commons.wikimedia.org/wiki/File:Magpupungko_between_beach-slum_area_spherical_360-degree_08-23-2017.jpg |
| PHL-2 | Đại học Holy Name, Tagbilaran (nhìn từ trên cao) | CyrusSVD1969 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Holy_Name_University_4.jpg |
| POL-1 | Nhà thờ Thánh Stanislaus Kostka, Wrocław | Joachim Köhler | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Breslau-St-Stanislaus-Kostka-Kirche-Aussen-vWesten-IMG_5350-5x5B-360x180G-PanoS-04-08-2024.jpg |
| POL-2 | Nhà thờ Hoà Bình, Świdnica (Di sản UNESCO) | Joachim Köhler | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Schweidnitz-Friedenskirche-Innen-IMG_5480-4x5B-360x180G-PanoS-05-08-2024.jpg |
| POL-3 | Cung điện và công viên Pławniowice | Qbotcenko | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:P%C5%82awniowice_-_Zesp%C3%B3%C5%82_Pa%C5%82acowo_Parkowy_w_P%C5%82awniowicach.jpg |
| IRL-1 | Nhà nguyện Hoàng gia, Lâu đài Dublin | Diliff | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Chapel_Royal_360x180,_Dublin_Castle,_Dublin,_Ireland_-_Diliff.jpg |
| RUS-1 | Sông Neva bên cầu Liteyny, Sankt-Peterburg (mùa đông) | Nikolai Bulykin | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%A1%D0%B0%D0%BD%D0%BA%D1%82-%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B1%D1%83%D1%80%D0%B3,_%D1%81%D1%84%D0%B5%D1%80%D0%BE%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0_%D0%9D%D0%B5%D0%B2%D1%8B_%D1%83_%D0%9B%D0%B8%D1%82%D0%B5%D0%B9%D0%BD%D0%BE%D0%B3%D0%BE_%D0%BC%D0%BE%D1%81%D1%82%D0%B0_%D0%B7%D0%B8%D0%BC%D0%BE%D0%B9_(1).jpg |
| RUS-2 | Thành phố Luga (phố Yana Fabritsiusa) | Nikolai Bulykin | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%9B%D1%83%D0%B3%D0%B0,_%D1%81%D1%84%D0%B5%D1%80%D0%BE%D0%BF%D0%B0%D0%BD%D0%BE%D1%80%D0%B0%D0%BC%D0%B0_%D0%BD%D0%B0_%D0%AF%D0%BD%D0%B0_%D0%A4%D0%B0%D0%B1%D1%80%D0%B8%D1%86%D0%B8%D1%83%D1%81%D0%B0.jpg |
| SEN-1 | Bãi biển Ouakam, Dakar | Tbo47 | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Plage_de_Ouakam,_Dakar_S%C3%A9n%C3%A9gal.jpg |
| SRB-1 | Cầu đường sắt cũ bắc qua sông Sava, Belgrade | Petar Milošević | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:%D0%A1%D1%82%D0%B0%D1%80%D0%B8_%D0%B6%D0%B5%D0%BB%D0%B5%D0%B7%D0%BD%D0%B8%D1%87%D0%BA%D0%B8_%D0%BC%D0%BE%D1%81%D1%82_%D0%BD%D0%B0%D0%B4_%D0%A1%D0%B0%D0%B2%D0%BE%D0%BC_%D1%83_%D0%91%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D0%B4%D1%83_(Old_Railway_bridge_in_Belgrade).jpg |
| SRB-2 | Các toà tháp Bežanija, Belgrade | Petar Milošević | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Be%C5%BEanijski_soliteri_(360%C2%B0_view).jpg |
| SGP-1 | Vịnh Marina nhìn từ trên cao | Omar David Sandoval Sida | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Singapore_Marina_Bay_Aerial.jpg |
| SVK-1 | Tháp ngắm cảnh Lipky, Unín | Doronenko | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Rozh%C4%BEad%C5%88a_Lipky,_Un%C3%ADn.jpg |
| SVK-2 | Lâu đài Plavecký | Doronenko | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Plaveck%C3%BD_hrad_360_panorama_01.jpg |
| SVN-1 | Ga Ljubljana (đang xây ga mới) | Petar Milošević | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%C5%BDelezni%C5%A1ka_postaja_Ljubljana_med_potekom_gradnje_nove_postaje_(julij_2025).jpg |
| SVN-2 | Cửa hang Vranja jama | Cave2596 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vranja_Jama_Photosphere.jpg |
| SWE-1 | Làng nhà thờ Nederluleå | Jan Ainali | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Nederlule%C3%A5_kyrkby_2016_i_360_04.jpg |
| SWE-2 | Nyköping buổi sáng | Esby (talk) 21:27, 28 April 2010 (UTC) | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Nyk%C3%B6ping_-_Panorama_-_Morning_-_0.jpg |
| CHE-1 | Vụ sạt lở Fallätsche, Zürich | Daniel Kraft | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Fall%C3%A4tsche_cleared_out_panosphere_20210330.jpg |
| CHE-2 | Quảng trường chính Adliswil | Daniel Kraft | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Adliswil_Hauptplatz_panosphere_20200205.jpg |
| CHE-3 | Đền thờ Tin Lành Colombier | Nfriedli | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Temple_de_Colombier_-_panoramique.jpg |
| TWN-1 | Công viên Bo'ai, Zhunan, Miaoli | OnionBulb | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Panorama360BoaiParkZhunanMiaoliTaiwan20200829.jpg |
| TWN-2 | Ga cầu Xiulang | Irvin Chen | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:R0011960_Xiulang_Bridge_Station.jpg |
| TUR-1 | Đảo Cunda, Ayvalık | Nevit Dilmen (talk) | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Cunda_0010486.JPG |
| UKR-1 | Bảo tàng đá ngoại giáo | Мокрицький Павло | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:The_museum_of_the_pagan_stones.jpg |
| UZB-1 | Gần Bảo tàng Lịch sử Quốc gia Uzbekistan, Tashkent | Aleksey Chalabyan a.k.a Xelgen | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:360_panorama_near_State_Museum_of_History_of_Uzbekistan.jpg |
| VAT-1 | Quảng trường Thánh Phêrô về đêm | Andreas Mischok (https://polyhaven.com/a | CC0 | https://commons.wikimedia.org/wiki/File:St_peters_square_night_-_Panorama_(Andreas_Mischok_via_Poly_Haven).jpg |
| YEM-1 | Tỉnh Ibb | Fuad Al-Qrize | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Ibb_Governorate_-_Yemen_-_360%C2%B0_panoramas_(2023).jpg |
| nature-desert.webp | Cảnh minh hoạ: Sa mạc / vùng khô | Greg Zaal (Poly Haven) | CC0 | https://polyhaven.com/a/goegap |
| nature-grass.webp | Cảnh minh hoạ: Đồng cỏ | Greg Zaal (Poly Haven) | CC0 | https://polyhaven.com/a/kloofendal_48d_partly_cloudy |
| nature-beach.webp | Cảnh minh hoạ: Bãi biển | Greg Zaal, Rico Cilliers (Poly Haven) | CC0 | https://polyhaven.com/a/secluded_beach |
| nature-rainforest.webp | Cảnh minh hoạ: Rừng nhiệt đới | Dimitrios Savva, Jarod Guest (Poly Haven) | CC0 | https://polyhaven.com/a/rainforest_trail |
| nature-lake.webp | Cảnh minh hoạ: Bờ hồ | Greg Zaal (Poly Haven) | CC0 | https://polyhaven.com/a/lakeside |
| nature-mountain.webp | Cảnh minh hoạ: Núi | Dimitrios Savva, Jarod Guest (Poly Haven) | CC0 | https://polyhaven.com/a/drakensberg_solitary_mountain |
<!-- P5:END -->
