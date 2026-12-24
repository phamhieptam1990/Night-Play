# Nguồn mô hình 3D Khám Phá Rừng Xanh (2026-12-23)

Trạng thái: ĐÃ TẢI + TỐI ƯU 30 mô hình (26 loài + 4 cây cảnh) vào landing/rung-xanh/models/*.glb + models.json (tổng ~10 MB, mỗi tệp <=1.5 MB, <=20k tam giác, cây <=10k, meshopt, texture webp <=1024, giữ animation). Giấy phép kiểm lại qua API trước khi tải; toàn bộ CC BY 4.0 (bắt buộc hiển thị `attribution` ở trang nguồn).

Tái tạo: `TT_TOOLS=<thư mục có @gltf-transform/*, meshoptimizer, sharp> node scripts/rungxanh/build-models.js [id…]` (Node >= 20, token ~/.config/sketchfab/token). Danh sách chọn: scripts/rungxanh/picks.js (fwd = hướng mũi đã xác nhận bằng ảnh nhìn từ trên xuống; note = ghi chú xấp xỉ loài). Dùng chung model-fix.js của Đại Dương.

Ghi chú models.json: `scale` = chiều dài thật (m)/max(size); `forward` xác nhận bằng ảnh top-down (đầu hướng nào). Thú đứng thẳng (khỉ, vượn, tinh tinh) mặc định +z.

| speciesId | Tên gốc | Tác giả | License | Tam giác | KB | Anim | Ghi chú |
|---|---|---|---|---|---|---|---|
| bao-dom | Jaguarsf | kenchoo | CC BY 4.0 | 15999 | 941 | 1 |  |
| bo-tot | Indian Gaur | Rainbow Yoshi Gun | CC BY 4.0 | 19978 | 230 | 0 | Tĩnh, không animation. |
| ca-sau-xiem | Nile Crocodile (Crocodylus niloticus) An | Animal Animator | CC BY 4.0 | 19988 | 1464 | 6 | Xấp xỉ: cá sấu sông Nile (không phải cá sấu Xiêm). |
| cay-chuoi-rung | Banana Tree | DJMiddi | CC BY 4.0 | 3332 | 207 | 0 |  |
| cay-co-thu | Jungle Tree | kobaltsecond6c7d6150917a4267 | CC BY 4.0 | 9990 | 1014 | 0 |  |
| cay-duong-xi | fern grass 02 | POLYSCAN | CC BY 4.0 | 2128 | 110 | 0 |  |
| cay-la-lon | Tropical Plant | alint | CC BY 4.0 | 1404 | 139 | 0 |  |
| cong-xanh | Indian Peacock – Fanned Tail Bird | Pigcraft | CC BY 4.0 | 19987 | 540 | 0 | Mô hình minh hoạ: công Ấn Độ (họ hàng, cổ xanh lam; công lục cổ xanh lục). |
| cu-lon | Common Barn Owl | Innovation Studio | CC BY 4.0 | 19998 | 247 | 0 |  |
| dai-bang-dau-trang | animated EAGLE | Asim3d | CC BY 4.0 | 3858 | 392 | 1 |  |
| dai-bang-harpy | Harpy Eagle | G-Box | CC BY 4.0 | 20000 | 522 | 0 |  |
| de-men | CC0 エンマコオロギ 🦗 ♀ Emma Field Cricket, T. e | ffish.asia / floraZia.com | CC0 | 19996 | 536 | 0 | Mô hình minh hoạ: dế Teleogryllus emma (bản quét, họ hàng dế mèn). |
| ech-phi-tieu-nhuom | Poison Dart Frog | DJMiddi | CC BY 4.0 | 5376 | 229 | 0 | Tĩnh. |
| gau-nau | Brown Bear (animated) | Andrey | CC BY 4.0 | 19997 | 574 | 1 |  |
| gau-ngua | American Black Bear | ucdavisterc | CC BY 4.0 | 3028 | 235 | 1 | Xấp xỉ: gấu đen Mỹ (thiếu mảng trắng chữ V ở ngực gấu ngựa). |
| ho-mang-chua | Cobra | Miguelangelo Rosario | CC BY 4.0 | 4380 | 564 | 9 | Mô hình minh hoạ: rắn hổ mang đeo kính (Naja), họ hàng; không phải hổ mang chúa. |
| ho-siberia | Tiger | Blender Artist | CC BY 4.0 | 4650 | 655 | 7 |  |
| hong-hoang | Bird flying pose 3d model free | iRahulRajput | CC BY 4.0 | 20000 | 766 | 0 | Tư thế bay, không animation. |
| kien-vang | ANT | MAXDESIGN-3D | CC BY 4.0 | 9768 | 977 | 1 | Xấp xỉ: kiến đỏ (kiến vàng Oecophylla màu cam, thon hơn). |
| luoi-ba-ngon | Sloth with Arms Raised | iRahulRajput | CC BY 4.0 | 19998 | 470 | 0 | Mô hình minh hoạ: lười ba ngón, tư thế treo cành. |
| okapi | Okapi (Okapia johnstoni) | Museo [UV] Historia Natural | CC BY 4.0 | 20000 | 290 | 0 | Mô hình minh hoạ: tượng okapi tỉ lệ nhỏ của bảo tàng. |
| ran-luc-xanh | Ultra-Realistic 3D Snake Model | lehipo | CC BY 4.0 | 20000 | 434 | 0 | Mô hình minh hoạ: rắn xanh cuộn. |
| soc-bay-lon | Low poly Realistic Squirrel Flying 3d Mo | iRahulRajput | CC BY 4.0 | 18246 | 460 | 0 | Xấp xỉ: sóc bay nhỏ Bắc Mỹ (sóc bay lớn to hơn, sẫm hơn). |
| te-te-java | Pangolins Mammal 3d model free | iRahulRajput | CC BY 4.0 | 19071 | 515 | 0 | Mô hình minh hoạ: tê tê (không riêng loài Java). |
| tinh-tinh | Chimpanzee | planeta-elefante | CC BY 4.0 | 2775 | 1017 | 34 |  |
| tu-can-toco | Toucan | SidewalkNZ | CC BY 4.0 | 1871 | 115 | 6 |  |
| vet-do-ara | Scarlet Macaw | Mateus Schwaab | CC BY 4.0 | 1136 | 97 | 3 |  |
| voi-chau-a | Asian elephant | planeta-elefante | CC BY 4.0 | 5794 | 813 | 13 |  |
| voi-rung-chau-phi | African Elephant | Joseph AYYAD | CC BY 4.0 | 3080 | 743 | 8 | Xấp xỉ: voi savan châu Phi (voi rừng nhỏ hơn, ngà thẳng). |
| yeng | Common Hill Myna (Gracula religiosa) | The Watt Institution | CC BY 4.0 | 20000 | 327 | 0 |  |

URL nguồn: trường `sourceUrl` trong models.json.

## Loại sau khi xem render
- Hồng hoàng (Pigcraft, quét 1.9M tam giác): sau giảm còn texture vỡ nát, bỏ.
- Tê tê (MakeCrow): hình giống khủng long, không có vảy, bỏ.
- Hổ mang chúa (theamazingdonovan, 1.8k): đầu hoạt hình, bỏ.
- Công (Pigcraft 1.9M) là công Ấn Độ (xanh dương), không đúng công xanh VN: chưa dùng.

## Còn thiếu (chưa có CC0/CC BY đúng loài, hoặc quá xấu)
voọc (3 loài), vượn đen má trắng, cu li nhỏ/lớn, sao la (không gán loài họ bò khác), hồng hoàng, tê tê, rắn lục xanh, hổ mang chúa, ếch cây VN, đom đóm, bướm, gà lôi trắng, công xanh, báo gấm, đại bàng, lười, okapi, tuần lộc, sói (không có trong species.json), cá sấu Xiêm chuẩn. Quaternius/poly.pizza: trang cần JS, chưa tải được; Smithsonian: không có thú rừng sống.
Hướng bổ sung: Animal Animator (animalanimator, CC BY) có sói xám 271k + hổ Siberia 340k tam giác có fur (cần giảm mạnh), bướm Monarch, rắn Black Mamba; tự dựng low-poly cho voọc/vượn/cu li/sao la.

## Cây cảnh
cay-chuoi-rung (DJMiddi), cay-co-thu (kobaltsecond, có dây leo), cay-duong-xi (POLYSCAN), cay-la-lon (alint, monstera): chưa gắn vào loài, dùng trang trí cảnh.

## Đợt 2 (2026-12-24): +14 mô hình loài (tổng 34 tệp, ~16.4 MB)
Tìm bằng API search (nhiều từ khoá, tên khoa học, 3 giấy phép CC0/CC BY/CC BY-SA, downloadable). Loài gần có `note` "Mô hình minh hoạ". Xem hình bằng thumbnail + render 3 chiều từ trên xuống kèm mũi tên forward.

| speciesId | Tên gốc | Tác giả | License | Tam giác | KB | Anim | Ghi chú |
|---|---|---|---|---|---|---|---|
| cu-lon | Common Barn Owl | Innovation Studio | CC BY 4.0 | 19998 | 247 | 0 |  |
| dai-bang-dau-trang | animated EAGLE | Asim3d | CC BY 4.0 | 3858 | 392 | 1 |  |
| dai-bang-harpy | Harpy Eagle | G-Box | CC BY 4.0 | 20000 | 522 | 0 |  |
| de-men | CC0 エンマコオロギ 🦗 ♀ Emma Field Cricket, T. e | ffish.asia / floraZia.com | CC0 | 19996 | 536 | 0 | Mô hình minh hoạ: dế Teleogryllus emma (bản quét, họ hàng dế mèn). |
| ech-cay-mep-trang | Green Tree Frog | AlexGiardiniere | CC BY 4.0 | 15380 | 113 | 0 | Mô hình minh hoạ: ếch cây xanh. |
| ga-loi-trang | Golden Pheasant | iRahulRajput | CC BY 4.0 | 19998 | 675 | 0 | Mô hình minh hoạ: gà lôi vàng. |
| ho-mang-chua | Cobra | Miguelangelo Rosario | CC BY 4.0 | 4380 | 564 | 9 | Mô hình minh hoạ: rắn hổ mang (mào bạnh), có animation. |
| hong-hoang | Bird flying pose 3d model free | iRahulRajput | CC BY 4.0 | 20000 | 766 | 0 | Tư thế bay, không animation. |
| luoi-ba-ngon | Sloth t-pose | neil.saou | CC BY 4.0 | 20000 | 235 | 0 |  |
| ran-luc-xanh | Ultra-Realistic 3D Snake Model | lehipo | CC BY 4.0 | 20000 | 434 | 0 | Mô hình minh hoạ: rắn xanh cuộn. |
| te-te-java | Congo Pangolin | jeremyhills | CC BY 4.0 | 19998 | 285 | 0 | Mô hình minh hoạ: tê tê Congo (bản quét 3D thật). |
| tuan-loc | Reindeer 3D | soufiane oujihi | CC BY 4.0 | 16464 | 447 | 0 | Mô hình minh hoạ: hươu sừng tuần lộc. |
| voc-cha-va-chan-xam | Langoor langur 3d model free | iRahulRajput | CC BY 4.0 | 19970 | 592 | 0 | Mô hình minh hoạ: voọc langur xám. |
| yeng | Common Hill Myna (Gracula religiosa) | The Watt Institution | CC BY 4.0 | 20000 | 327 | 0 |  |

Loại sau khi xem: công Java cái (Green peafowl, bản quét chim nhồi bông trên cọc), voọc lutung đen (texture đen thui), cu li "Pucreztilb" (hoạt hình), sao la "Saola" (voxel), công ấn độ MERAK (xanh dương), đom đóm (hoạt hình/xe tăng), báo gấm (chỉ có đồ chơi nhồi bông), vượn (chỉ có model game/xương), đại bàng đen/vương miện (không có bản thật; đại bàng đầu trắng + harpy dùng đúng loài), vẹt Amazon (hoạt hình). Hổ mang chúa: dùng cobra hổ mang có animation (nhả mào), `note` ghi rõ.
Còn thiếu: cu li nhỏ, cu li lớn, vượn đen má trắng, sao la, voọc mông trắng, voọc chà vá chân nâu, công xanh, báo gấm, đại bàng đen, đại bàng vương miện, đom đóm, khướu mào trắng, chào mào, vẹt Amazon, okapi, cú/đại bàng Việt khác.


## Đợt R1b (2026-12-24): rà con vật

- Thay: te-te-java, luoi-ba-ngon (treo cành), yeng (hạ màu). Thêm: okapi, cong-xanh (công Ấn, họ hàng).
- Gỡ (sai loài/tư thế): khi-dot-tay, khi-duoi-dai, voc-cha-va-chan-xam, ga-loi-trang, tuan-loc, ech-cay-mep-trang.
- Loài không có mô hình đúng: không vào cảnh, thẻ dùng ảnh Wikimedia Commons (CC0/PD/CC BY/CC BY-SA): data/photos.json, scripts/rungxanh/build-photos.js.
