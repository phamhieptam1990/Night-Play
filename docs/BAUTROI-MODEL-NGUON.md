# Nguồn mô hình 3D Khám Phá Bầu Trời (2026-12-24)

Trạng thái: ĐÃ TẢI + TỐI ƯU 12 mô hình bay vào landing/bau-troi/models/*.glb + models.json (~6.7 MB, mỗi tệp <=1.5 MB, <=20k tam giác, meshopt, texture webp <=1024, giữ animation). Giấy phép đọc lại qua API trước khi tải (CC0 / CC BY / CC BY-SA); trang nguồn phải hiển thị `attribution`. Y khuôn Rừng Xanh (docs/RUNGXANH-MODEL-NGUON.md).

Tái tạo: `TT_TOOLS=<thư mục có @gltf-transform/*, meshoptimizer, sharp> node scripts/bautroi/build-models.js [id…]` (Node >= 20, token ~/.config/sketchfab/token; thư mục tạm BT_WORK mặc định os.tmpdir()/bt-work, ngoài repo). Danh sách chọn: scripts/bautroi/picks.js (fwd = hướng mũi xác nhận bằng ảnh nhìn từ trên xuống + nhìn ngang; sci = tên khoa học). `speciesId` là id dự kiến, ghép với data/species.json sau.

| speciesId | sci | Tên gốc | Tác giả | License | Tam giác | KB | Anim | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| buom-vua | Danaus plexippus | Monarch Butterfly (Danaus plexippus) - A | Animal Animator | CC BY 4.0 | 19990 | 925 | 7 |  |
| cat-lon | Falco peregrinus | Peregrine Falcon In Flight | restore50 | CC BY 4.0 | 20000 | 561 | 0 | Tư thế bay, không animation. |
| chim-ruoi | Trochilidae | Hummingbird – Rigged, 6 Animations (Open | Animal Animator | CC BY 4.0 | 19987 | 902 | 6 |  |
| chim-se | Melospiza melodia | Song Sparrow - in Flight | osuecampus | CC BY 4.0 | 3352 | 560 | 1 | Mô hình minh hoạ: sẻ hót (họ hàng chim sẻ). |
| chuon-chuon | Anax parthenope | CC0 ギンヤンマ ♂ Lesser Emperor | ffish.asia / floraZia.com | CC0 | 19999 | 782 | 0 | Tư thế bay, không animation. |
| dai-bang-dau-trang | Haliaeetus leucocephalus | Bald Eagle | ucdavisterc | CC BY 4.0 | 3504 | 698 | 1 |  |
| dieu-hau-duoi-do | Buteo jamaicensis | Red-tailed Hawk - in Flight | osuecampus | CC BY 4.0 | 3892 | 190 | 1 |  |
| doi-muoi | Microchiroptera | Bat | ice9 | CC BY 4.0 | 19997 | 214 | 1 | Mô hình minh hoạ: dơi nâu. |
| doi-qua | Pteropus | Fruit Bat | ghosttacticsb03 | CC BY 4.0 | 20000 | 424 | 4 |  |
| mong-bien | Larus delawarensis | Ring-Billed Gull - in Flight | osuecampus | CC BY 4.0 | 3228 | 123 | 1 | Mô hình minh hoạ: mòng biển, dùng cho nhạn biển Bắc Cực. |
| ngong-dau-soc | Anser indicus | Canada Goose - in Flight | osuecampus | CC BY 4.0 | 3354 | 182 | 1 | Mô hình minh hoạ: ngỗng Canada (họ hàng ngỗng đầu sọc). |
| ong-mat | Apis mellifera | Bee | Jakob Henerey | CC BY 4.0 | 19996 | 1028 | 3 |  |

URL nguồn: trường `sourceUrl` trong models.json.

## Loại 2026-12-24 (không loài nào trong danh sách dùng)
- Đã xoá glb + models.json + picks.js: bo-canh-cung-bay (bọ sừng), bo-cau-khoc (bồ câu buồn), cat-ung-my (cắt Mỹ), cu-tuyet, hong-hac (hồng hạc), o-ca (ó cá), vet-do-ara, ken-ken-ruppell (bản quét kền kền griffon: tư thế đậu, cánh gập, không hợp chế độ bay). Tải lại chỉ khi thêm loài tương ứng vào species.json.

## Loại sau khi xem render
- Bản quét ~1.9M tam giác của Pigcraft (đại bàng vàng bản quét, cú mèo, cú tuyết lượn, vẹt ara bay, bồ nông, sếu trắng Mỹ, ó cá): sau giảm còn hình vỡ nát, bỏ. Tương tự quét chim chân dài MooreLab (choắt/nhạn biển/én): dẹt như cá, bỏ. Choắt mỏ cong RISD: vỡ.
- `co-trang`: cò hoạt hình ngậm bọc em bé (Take 001), không hợp giáo dục, gỡ khỏi models/ + models.json + picks.js.
- `hai-au-lon`: thực chất là mòng biển low-poly, không phải hải âu lớn (Diomedea), gỡ; mục hải âu lớn quay về "Còn thiếu".
- Dơi hoạt hình (matisosanimation, mắt đỏ) chỉ làm dự phòng.

## Còn thiếu
đại bàng vàng (không có bản bay đẹp), sếu (đầu đỏ / Sarus), choắt/chim lội, nhàn biển Bắc Cực (dùng mòng biển tạm), én/yến, bồ nông, cú mèo, hải âu lớn (chỉ có mòng biển lượn low-poly), đại bàng đầu trắng dùng đúng loài. Mây/vật cảnh: chưa tìm. Bướm vua + chim ruồi + dơi quạ có animation đúng loài.

## Đợt điện ảnh T1 (2026-12-24)

- `chuon-chuon`: đổi sang bản quét CC0 Pantala flavescens (ffish.asia / floraZia.com), đúng loài chuồn chuồn ngô.
- Thêm `boi-ca` (Pigcraft, CC BY 4.0), `ca-chuon` (brio_blender, CC BY 4.0), `qua-den` (David Clowes, CC BY 4.0; tô mỏ vàng chân đỏ làm quạ núi mỏ vàng).
- `boi-ca.glb` KHÔNG dựng lại bằng build-models.js (giảm lưới thường làm vỡ hình): tải gốc rồi chạy `scripts/bautroi/bake-color.js <vào> landing/bau-troi/models/boi-ca.glb 28000`.
- Chim sẻ, ngỗng đầu sọc, nhạn biển, quạ núi được tô lại màu lúc chạy (`landing/bau-troi/js/bt-paint.js`) trên mô hình họ hàng gần.

