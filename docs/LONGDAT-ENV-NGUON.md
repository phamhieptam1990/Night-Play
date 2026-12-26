# Nguồn môi trường và mô hình "Dựng lại" Khám Phá Lòng Đất (2026-12-24)

Trang nguồn `landing/long-dat/nguon/` sinh bằng `node scripts/longdat/build-nguon.js` (có ghi công tất cả mục dưới).

## Ảnh bề mặt + đá quét (CC0, Poly Haven)
Tái tạo: `TT_TOOLS=<node_modules> ENV_WORK=<thư mục tạm> node scripts/longdat/build-env.js` → `landing/long-dat/env/` (1,8 MB).

| Tệp | Gói Poly Haven | Dùng |
|---|---|---|
| dat-* | excavated_soil_wall | vách tầng đất, mặt cắt tổ |
| nen-* | brown_mud_rocks_01 | bậc đất, mép miệng hang |
| voi-* | rock_face_03 | hang đá vôi, hồ ngầm, nhũ đá |
| tang-* | cliff_side | cột đá hoá thạch, rễ |
| da.glb | namaqualand_boulder_02 | tảng đá |
| da-vun.glb | namaqualand_stones_01 | đá vụn |

| duong-xi.glb | fern_02 | bụi dương xỉ kỷ Phấn Trắng (chép từ rung-xanh/env) |
| vo-diff, vo-nor | bark_brown_02 | vỏ cây trong cảnh Dựng lại (chép từ rung-xanh/env) |

Nhũ đá, măng đá, rễ, cỏ, nước, cây (tùng bách, bách tán, tuế, dương xỉ gỗ), san hô, huệ biển và bọ ba thuỳ trong cảnh Dựng lại là hình học + ảnh canvas tự dựng (js/env/era-*.js).

## Sửa mô hình (D1b)
- Lửng (lung-chau-au, lung-lon): cắt bỏ bệ trưng bày bằng `scripts/longdat/cut-base.js` (picks `cutBase`), CC BY nên được sửa, có ghi chú trong models.json.
- Kiến, lửng, chuột, cá hang: giảm còn ~16k tam giác (picks `tris`).

## Mô hình sống cho cảnh Dựng lại và dơi (CC BY, Sketchfab)
Tái tạo: tải gói glTF vào `<ERA_DL>/ld-dl-<key>/x/`, rồi `ERA_DL=… TT_TOOLS=… node scripts/longdat/build-era.js`. Danh sách: `scripts/longdat/era-picks.js`; ghi công: `data/era-models.json`.

| key | Loài | Tên gốc / tác giả |
|---|---|---|
| bat1 | doi-qua-hang | [Fruit Bat](https://sketchfab.com/3d-models/fruit-bat-8884c0ec25614dfb8838e13e052de425) / ghosttacticsb03, CC BY 4.0 |
| dunk | ca-ham-sat | [Dinoraul's Dunkleosteus 1](https://sketchfab.com/3d-models/dinorauls-dunkleosteus-1-739986a8369a49a0a789a6f95a459562) / Sammy the Citipati, CC BY 4.0 |
| mammoth | voi-ma-mut | [MAMMOTH](https://sketchfab.com/3d-models/mammoth-5e0a1d6bb8a74c0f906bafa34cffa0c5) / seth the yutyrannus, CC BY 4.0 |
| rex | khung-long-bao-chua | [Tyrant King - Tyrannosaurus](https://sketchfab.com/3d-models/tyrant-king-tyrannosaurus-6465a297fa784598adc49f6e0042d449) / Marcel Schanz, CC BY 4.0 |
| smilodon | ho-rang-kiem | [SABRE](https://sketchfab.com/3d-models/sabre-2610092060b24576a85e6cfaa558dd39) / seth the yutyrannus, CC BY 4.0 |
| trice | tam-giac-ba-sung | [Triceratops dinosaur](https://sketchfab.com/3d-models/triceratops-dinosaur-87527079bad44917ab1b98a456b46c7e) / wojciechmiedziocha, CC BY 4.0 |

## Rà mô hình (2026-12-24)
Vào cảnh chung: lung-chau-au, lung-lon (loài gần), chuot-dong (loài gần), kien-cat-la (kiến chúa Atta, loài gần), doi-qua-hang (dùng song-bat1), ca-hang-nam (loài gần).
Hoá thạch trong đá: voi-ma-mut, ho-rang-kiem (hộp sọ), khung-long-bao-chua, tam-giac-ba-sung, khung-long-lung-kiem (xương dựng), archaeopteryx, bo-ba-thuy.
Không vào cảnh (dùng ảnh thật): giun-dat-lumbricus (que thẳng), ve-sau-17 (con trưởng thành), tiktaalik và vuon-khong-lo (không có hoá thạch, dựng bóng như nhựa), mọi loài chưa có .glb.
Danh sách nằm ở `landing/long-dat/js/ld-cast.js`.
