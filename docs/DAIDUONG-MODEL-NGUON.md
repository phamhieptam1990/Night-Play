# Nguồn mô hình 3D Khám Phá Đại Dương (2026-12-23)

Trạng thái: ĐÃ TẢI + TỐI ƯU 17 mô hình (2026-12-23) vào landing/dai-duong/models/*.glb + models.json (tổng ~8 MB, mỗi tệp <=1.5 MB, <=20k tam giác, meshopt, texture webp). Giấy phép kiểm LẠI qua API trước khi tải. Tái tạo: `TT_TOOLS=<thư mục có @gltf-transform/*, meshoptimizer, sharp> node scripts/daiduong/build-models.js [id…]` (Node >= 20, token ở ~/.config/sketchfab/token; tải dính 429 thì chạy lại sau ~1 phút). Danh sách chọn: scripts/daiduong/picks.js.

Anh xem thử: scratchpad/models/contact-sheet.png (render glb, three.js + animation); contact-sheet-thumbs.png (thumbnail gốc).

Ghi chú models.json: `sizeRaw` = bbox đo lúc render (đã tính skin), `scale` = chiều dài thật(m)/max(sizeRaw), `forward` đoán theo trục dài nhất, cần chỉnh tay nếu thấy lộn đầu.

## Đã chọn (CC BY 4.0, trừ san-ho CC0). Bản đang dùng: blue whale = Bohdan Lvov (bản Andrey 12k tam giác lỗi, có cầu đen bọc); cá mập trắng = Sealife Fan 3
| speciesId | Tên gốc | Tác giả | Giấy phép | Tam giác gốc | Số animation | URL |
|---|---|---|---|---|---|---|
| ca-voi-xanh | Blue whale (Animated, downloadable) | Andrey | CC Attribution | 12080 | 1 | https://sketchfab.com/3d-models/blue-whale-animated-downloadable-1fc22d7e249b41b995dbff1052bb2a1a |
| ca-voi-xanh | Blue Whale - Textured | Bohdan Lvov | CC Attribution | 2424 | 1 | https://sketchfab.com/3d-models/blue-whale-textured-d24d19021c724c3a9134eebcb76b0e0f |
| ca-voi-lung-gu | Humpback Whale (Idle) | Connlan_Immure | CC Attribution | 6592 | 1 | https://sketchfab.com/3d-models/humpback-whale-idle-bd64878acb0844b2be796ee91855c69e |
| ca-voi-lung-gu | Humpback Whale - animated - marine mamma | nolanfa | CC Attribution | 618 | 12 | https://sketchfab.com/3d-models/humpback-whale-animated-marine-mammals-219ed629c9394d869bbf19d443188423 |
| ca-heo-mui-chai | Bottlenose Dolphin | popcornbag | CC Attribution | 23892 | 1 | https://sketchfab.com/3d-models/bottlenose-dolphin-4bb04fa58d6846938e07bb38507e3f3a |
| ca-heo-mui-chai | Dolphin | ghosttacticsb03 | CC Attribution | 50000 | 4 | https://sketchfab.com/3d-models/dolphin-7352fe41689540ec8b43773a8d318ac3 |
| ca-voi-nha-tang | Sperm Whale | Bohdan Lvov | CC Attribution | 1322 | 1 | https://sketchfab.com/3d-models/sperm-whale-7ac6a7cdc74744739092df2a7f44833c |
| rua-bien-xanh | Sea Turtle Lowpoly Animated | kenchoo | CC Attribution | 16218 | 1 | https://sketchfab.com/3d-models/sea-turtle-lowpoly-animated-ea29d144296245c4bab3484575f2ffca |
| rua-bien-xanh | Sea Turtle | Eloi | CC Attribution | 6876 | 1 | https://sketchfab.com/3d-models/sea-turtle-23dcb315dea44f5082b020b04710bd31 |
| ca-duoi-manta | Cartoon Manta Ray (animated) | Jungle Jim | CC Attribution | 20000 | 1 | https://sketchfab.com/3d-models/cartoon-manta-ray-animated-3f56886ab5fe4c7b8b151ea0974bf5b3 |
| ca-map-trang | White Pointer | VFX Stevenz | CC Attribution | 23282 | 1 | https://sketchfab.com/3d-models/white-pointer-8e429052939a4677861d0d550a0e27cd |
| ca-map-trang | Great White Shark | Sealife Fan 3 | CC Attribution | 3750 | 3 | https://sketchfab.com/3d-models/great-white-shark-bf81b64f0121443da38112f706b7356f |
| ca-map-trang | Great White Shark | Mateus Schwaab | CC Attribution | 5966 | 3 | https://sketchfab.com/3d-models/great-white-shark-e4f107a6d87b424fb165aba9a53d0665 |
| ca-map-ran | Reef shark | SharkModelzCreator | CC Attribution | 6228 | 1 | https://sketchfab.com/3d-models/reef-shark-83449421d95e4914bfb1109736aadbd7 |
| ca-he | Clownfish | kenchoo | CC Attribution | 1605 | 1 | https://sketchfab.com/3d-models/clownfish-e6db2c191bf346398087ba27de9b8a0a |
| ca-den-long | Weird deepsea anglerfish | RickStikkelorum | CC Attribution | 2028 | 3 | https://sketchfab.com/3d-models/weird-deepsea-anglerfish-3085eefe0bb348d89902cd51e7e91f05 |
| muc-khong-lo | Giant Squid Creature | Ethan | CC Attribution | 41943 | 5 | https://sketchfab.com/3d-models/giant-squid-creature-b8b1738f406749aa8ffd53f7ac84132c |
| bach-tuoc-dumbo | Dumbo Octopus | Erik | CC Attribution | 1696 | 1 | https://sketchfab.com/3d-models/dumbo-octopus-1cd45783fac24201bc89419641080d29 |
| sua | jellyfish | yanix | CC Attribution | 9716 | 1 | https://sketchfab.com/3d-models/jellyfish-d06a5a553fe641ab92f720527b2278f3 |
| sua | Jellyfish_003 | n- | CC Attribution | 12256 | 1 | https://sketchfab.com/3d-models/jellyfish-003-7ef761c3eb2143b6a7178ddfb97e9e88 |
| chim-canh-cut | African penguin (Spheniscus demersus) Lo | Major | CC Attribution | 4124 | 8 | https://sketchfab.com/3d-models/african-penguin-spheniscus-demersus-low-poly-9e59070815fe451d93398e2ebdb9bb92 |
| chim-canh-cut | Penguin | Mateus Schwaab | CC Attribution | 3408 | 5 | https://sketchfab.com/3d-models/penguin-2c079bc491fb4bb4942c0f87927f8d87 |
| hai-cau | Elephant Seal Model | jessiekb | CC Attribution | 9548 | 0 | https://sketchfab.com/3d-models/elephant-seal-model-214f1b2442974b92b95b5faf9de04c25 |
| hai-quy | Blue Sea Anemone L | stefanorivera | CC Attribution | 22057 | 0 | https://sketchfab.com/3d-models/blue-sea-anemone-l-f2542a8681584d048e515c660e6866fe |
| san-ho | Stylaster sanguineus | The Smithsonian Institution | CC0 Public Domain | 100000 | 0 | https://sketchfab.com/3d-models/stylaster-sanguineus-4f1ddd8352944d16bf3b821b3e71b473 |

Dòng cùng speciesId = bản dự phòng (alt). Riêng ca-duoi-manta dùng "Cartoon Manta Ray" (Jungle Jim).
Gần như đều CC BY: bắt buộc hiển thị `attribution` trong app (trang Giới thiệu/nguồn). Không có mô hình nào NC/ND.

## Loại
- PANCAKE MANTA RAY (Elcompa_Puente): thực chất là mũ bảo hiểm, sai loài.
- Smithsonian 3D (CC0, api.si.edu): chỉ có hoá thạch cá voi/hải cẩu/sọ, không có hình thể sống, không animation: không dùng (trừ san hô Stylaster sanguineus, CC0, tĩnh 100k tam giác, cần giảm).
- Sperm whale 899k (Osaka Museum) và elephant seal 3.1M (Museo UV): quá nặng, không animation; hải cẩu dùng bản jessiekb 9.5k (tĩnh, trắng, xấu: cân nhắc tự dựng).
- poly.pizza / Quaternius: không có loài biển phù hợp tải được nhanh (trang cần JS), chưa dùng.
- Ghi chú: ca-voi-nha-tang (Bohdan Lvov, 1.3k tam giác) rất thô; ca-den-long và muc-khong-lo kiểu fantasy, cần xem sau khi tải.

- Sea Otter (Rigged) (rai-ca-bien.glb) đã gỡ 2026-12-23: mô hình thực chất là sư tử biển, không phải rái cá biển, sai loài.
- Lab 3DR Cystisoma (amphipod-hirondellea.glb) đã gỡ 2026-12-23: Cystisoma là amphipod trôi nổi trong suốt, khác hẳn Hirondellea gigas vực sâu; loài này dùng low-poly.

## Chưa có (dùng low-poly tự dựng)
rái cá biển, giun ống, cá ốc, cá voi sát thủ (có Orca SKYE 16k không animation: dự phòng), hải cẩu đẹp.

## Đợt 2 (2026-12-23): mô hình giống thật cho loài còn thiếu — ĐANG DÙNG
Gõ lệnh như cũ (picks.js có thêm `fwd` hướng đầu, `rotX` dựng đứng→nằm, `tint` đổi màu, `noMorph` bỏ morph nặng). build-models.js nay: đổi spec-gloss→metal-rough, giảm tam giác nhiều vòng + `model-fix.js` (simplify Permissive có tính UV, pháp tuyến mịn lại cho bản quét), hạ texture 512/256 nếu >1.5 MB. Giấy phép đã kiểm lại qua API. CC BY: ghi `attribution` trong models.json; CC BY-SA (rai-ca-bien, rua-do-mi): ghi nguồn và chia sẻ tương tự; CC0 (ffish.asia): không bắt buộc.
Ảnh xem thử + hướng đầu đã xác nhận bằng ảnh: scratchpad/models/contact-sheet-2.png (cạnh + nhìn từ trên, đường đỏ = +x).

| species.json id | tệp | Tên gốc | Tác giả | Giấy phép | Tam giác | KB | Anim | forward |
|---|---|---|---|---|---|---|---|---|
| amphipod-hirondellea | amphipod-hirondellea.glb | Lab 3DR - Hyperiid amphipod (Cystisoma s | MBARI | CC BY 4.0 | 19934 | 107 | 0 | +x |
| bach-tuoc-thuong | bach-tuoc-thuong.glb | Octopus with Textured Reddish-Brown Skin | Pigcraft | CC BY 4.0 | 19988 | 430 | 0 | +z |
| bo-bien | bo-bien.glb | Dugong (Sea Cow) | Ian Christopher | CC BY 4.0 | 19994 | 104 | 0 | +z |
| ca-ba-chan | ca-ba-chan.glb | Tripod fish remake | Rizz-mo-paddlefish | CC BY 4.0 | 20000 | 387 | 0 | +z |
| ca-bo-lieu | ca-bo-lieu.glb | CC0   Luna Lionfish, Pterois lunulata | ffish.asia / floraZia.com | CC0 | 19998 | 883 | 0 | -x |
| ca-chuot-vuc | ca-chuot-vuc.glb | CC0   Japanese Grenadier, C. japonicus | ffish.asia / floraZia.com | CC0 | 20000 | 506 | 0 | -x |
| ca-ngua-kuda | ca-ngua-kuda.glb | Seahorse Sf | kenchoo | CC BY 4.0 | 20000 | 609 | 1 | +z |
| ca-nuot-chung | ca-nuot-chung.glb | Gulper Eel (Eurypharynx pelecanoides) | SpaceGolby | CC BY 4.0 | 20000 | 102 | 0 | +z |
| ca-oc-kermadec | ca-oc-kermadec.glb | CC0   Tanaka's Snailfish, Liparis tanaka | ffish.asia / floraZia.com | CC0 | 19992 | 1048 | 0 | -x |
| ca-oc-mariana | ca-oc-mariana.glb | CC0   Tanaka's Snailfish, Liparis tanaka | ffish.asia / floraZia.com | CC0 | 19996 | 936 | 0 | -x |
| ca-ran-viper | ca-ran-viper.glb | Pacific Viperfish | redsonder1000 | CC BY 4.0 | 2324 | 196 | 1 | -x |
| ca-rang-nanh | ca-rang-nanh.glb | Common Fangtooth | TheMonsterHighFan2002 | CC BY 4.0 | 16939 | 228 | 0 | +z |
| ca-thien-than | ca-thien-than.glb | CC0   Blue-striped Angelfish | ffish.asia / floraZia.com | CC0 | 19998 | 386 | 0 | -x |
| ca-voi-sat-orca | ca-voi-sat-orca.glb | Killer Whale | Trouvaille | CC BY 4.0 | 3072 | 53 | 1 | +z |
| chim-canh-cut-adelie | chim-canh-cut-adelie.glb | Walking Adelie Penguin | heydotory | CC BY 4.0 | 15724 | 268 | 1 | +z |
| chim-canh-cut-hoang-de | chim-canh-cut-hoang-de.glb | Пингвин императорский / Emperor penguin (bản quét mẫu vật, Bảo tàng Darwin) | darwinmuseum.ru | CC BY 4.0 | 19999 | 250 | 0 | +z |
| giun-ong-khong-lo | giun-ong-khong-lo.glb | Riftia pachyptila | Scientart | CC BY 4.0 | 19990 | 273 | 0 | +z |
| hai-cau-bao | hai-cau-bao.glb | Leopard Seal | Grace Belt | CC BY 4.0 | 19993 | 352 | 0 | -z |
| hai-cau-weddell | hai-cau-weddell.glb | Aniamted Seal | igor-lir | CC BY 4.0 | 12280 | 137 | 0 | +x |
| muc-khong-lo | muc-khong-lo-that.glb | giant squid | caplazavrmem | CC BY 4.0 | 2510 | 70 | 0 | +z |
| muc-ma-ca-rong | muc-ma-ca-rong.glb | Squid | Gabriel Fontenelle | CC BY 4.0 | 10164 | 47 | 0 | +x |
| rai-ca-bien | rai-ca-bien.glb | Sea Otter (Rigged) | BlackCat1677 | CC BY-SA 4.0 | 20000 | 318 | 0 | -x |
| rua-do-mi | rua-do-mi.glb | hawksbill turtle (Eretmochelys imbricata | lucas B. | CC BY-SA 4.0 | 1684 | 147 | 1 | -z |
| tho-lan (thanh so sanh, khong phai loai) | tho-lan.glb | Scuba Diver | turelljc | CC BY 4.0 | 19990 | 739 | 0 | +z |

Ghi chú: ca-oc-mariana.glb dùng cho Mariana, ca-oc-kermadec.glb cho Kermadec (cùng loài cá ốc quét Tanaka, hai mẫu khác nhau; thay thế gần đúng). ca-chuot-vuc = cá Japanese grenadier (thay cho grenadier vực thẳm). amphipod = Cystisoma (hyperiid, trong mờ), gần đúng cho amphipod vực thẳm. ca-thien-than = bản quét Blue-striped angelfish CC0 (họ gần), bỏ ảnh quét và vẽ lại hoa văn cá hoàng đế bằng scripts/daiduong/paint-emperor.js (ghi "mô hình minh hoạ" trong phim); Sketchfab không có bản CC đúng loài (tìm 2026-12-24). hai-cau-weddell: bản tĩnh (bỏ morph 4.7 MB). muc-khong-lo.glb cũ (Ethan, giả tưởng) không còn dùng; species muc-khong-lo trỏ muc-khong-lo-that.glb.
Loại: Vampire Squid Razan Negm (hình nón), Barreleye (orange hoạt hình), tôm ffish (quét 525k tam giác, giảm còn mảng phẳng), Mariana Snailfish fishguy (bộ xương), Sea Otter skull.
Vẫn thiếu (dùng low-poly tự dựng): tom-mu-thuy-nhiet (tôm thủy nhiệt), ca-mat-thung (cá mắt thùng), tao-be-khong-lo (tảo bẹ), manta-khong-lo (có thể dùng lại ca-duoi-manta.glb), ca-heo-trang (có thể dùng lại ca-heo-mui-chai.glb), cá voi lưng gù/xanh khác (bản hiện tại giữ nguyên, chưa thấy bản đẹp hơn).

## Đổi cho phim từng loài (2026-12-24)
| speciesId | Tên gốc | Tác giả | Giấy phép | URL |
|---|---|---|---|---|
| ca-voi-nha-tang | Animated Sperm Whale | Anees Animates | CC BY 4.0 | https://sketchfab.com/3d-models/3076676b30294c119ec2065c3bf3dc47 |
| ca-duoi-manta | Giant oceanic manta ray | Fayer Wildlife 3D | CC BY 4.0 | https://sketchfab.com/3d-models/cee021520e274e2f90f0de23728b698b |
| ca-map-trang | Great White Shark | BlueMesh | CC BY 4.0 | https://sketchfab.com/3d-models/81a4f1debeab45dc84a6a1d0ddff3002 |
| bach-tuoc-dumbo | Opisthoteuthidae / Dumbo Octopus | APO | CC BY 4.0 | https://sketchfab.com/3d-models/b798bba56507441fb9abf959128f5f26 |
| rai-ca-bien | Sea Otter (Rigged) | BlackCat1677 | CC BY-SA 4.0 | https://sketchfab.com/3d-models/0329459fe5154ac289c92e37f6a6acfb |

Bảng trên thay các dòng cũ cùng speciesId. Ảnh thật cho loài chưa có mô hình (Wikimedia Commons, đã thu nhỏ + đổi webp; tên tệp, tác giả, giấy phép ở `landing/dai-duong/js/cine/cine-photos.js`): ca-mat-thung (NOAA, PD), tom-mu-thuy-nhiet (Ifremer, CC BY 4.0), amphipod-hirondellea (Daiju Azuma, CC BY-SA 2.5), tao-be-khong-lo (NOAA PD; BravoGonzalo CC BY-SA 4.0). Trong app: Cài đặt > Ghi công.

Ghi thêm: `bach-tuoc-thuong` qua `scripts/daiduong/build-octopus.js` (nướng màu vào đỉnh, đã sửa đổi); `rua-do-mi` qua `tint-turtle.js` (đổi màu mai sang nâu hổ phách, chia sẻ cùng CC BY-SA 4.0).

`chim-canh-cut-hoang-de` (2026-12-24): thay bản low-poly của yinjo (chân vàng, mảnh trắng lòi ở vai) bằng bản quét https://sketchfab.com/3d-models/emperor-penguin-c698d3e3f4564103a7bbf1ce4b9fdf3e ; đã sửa đổi: cắt bệ trưng bày (`cutY` trong picks.js) và vá lỗ đáy bằng mảng tối.
