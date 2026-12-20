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
