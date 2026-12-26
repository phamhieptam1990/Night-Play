# Nguồn mô hình 3D Khám Phá Lòng Đất (2026-12-24)

Trạng thái: ĐÃ TẢI + TỐI ƯU 17 mô hình vào landing/long-dat/models/*.glb + landing/long-dat/data/models.json (mỗi tệp <=3 MB, <=30k tam giác, meshopt, texture webp <=1024). Giấy phép đọc lại qua API trước khi tải (CC0 / CC BY / CC BY-SA); trang nguồn phải hiển thị `attribution`. Y khuôn Bầu Trời (docs/BAUTROI-MODEL-NGUON.md).

Tái tạo: `TT_TOOLS=<thư mục có @gltf-transform/*, meshoptimizer, sharp> node scripts/longdat/build-models.js [id…]` (Node >= 20, token ~/.config/sketchfab/token, thư mục tạm LD_WORK ngoài repo). Danh sách chọn: scripts/longdat/picks.js (near = loài gần, note = ghi chú riêng, dropSmall = bỏ mảnh nhỏ). Kiểm: `node scripts/longdat/check-data.js`.

| speciesId | Tên gốc | Tác giả | License | Tam giác | KB | Ghi chú |
|---|---|---|---|---|---|---|
| archaeopteryx | Archaeopteryx fossil cast | University of Dundee Museum Collections | CC0 | 30000 | 165 | Bản quét bản đúc phiến đá hoá thạch (Đại học Dundee). |
| bo-ba-thuy | Trilobite: E. crassituberculata (PRI 498 | Digital Atlas of Ancient Life | CC0 | 30000 | 276 |  |
| ca-hang-nam | Satan Eurystomus (Widemouth blindcat) | Reuben Reyes | CC BY 4.0 | 29992 | 507 | Mô hình minh hoạ (loài gần): cá mù hang Satan eurystomus |
| chuot-dong | Black Rat ( Free download ) | Nestaeric | CC BY 4.0 | 29998 | 3040 | Mô hình minh hoạ (loài gần): chuột đen (Rattus rattus) |
| doi-qua-hang | Hammer-headed Fruit Bat | RISD Nature Lab | CC BY 4.0 | 30000 | 285 | Mô hình minh hoạ (loài gần): hộp sọ dơi quả đầu búa (bản quét). |
| giun-dat-lumbricus | Earthworm | PRINCE.JACK | CC BY 4.0 | 29958 | 242 |  |
| ho-rang-kiem | Sabertoothed Cat (Smilodon fatalis) | Idaho Virtualization Laboratory | CC BY-SA 4.0 | 29999 | 188 |  |
| khung-long-bao-chua | Tyrannosaurus Rex skeleton | Rigsters | CC BY 4.0 | 30000 | 629 |  |
| khung-long-lung-kiem | Simple Stegosaurus Skeleton | Yanez Designs | CC BY 4.0 | 20368 | 671 | Bộ xương dựng lại bằng 3D (không phải bản quét hoá thạch). |
| kien-cat-la | Atta vollenweideri queen | Nobilis the Palaeovespa | CC BY 4.0 | 29994 | 866 | Mô hình minh hoạ (loài gần): kiến Atta vollenweideri (chúa) |
| lung-chau-au | Badger taxidermy | axonite | CC BY 4.0 | 29999 | 396 |  |
| lung-lon | Badger taxidermy | axonite | CC BY 4.0 | 29999 | 396 | Mô hình minh hoạ (loài gần): lửng châu Âu (Meles meles) |
| tam-giac-ba-sung | Triceratops Horridus Marsh | The Smithsonian Institution | CC0 | 29990 | 1077 |  |
| tiktaalik | Tiktaalik Accurate Rigged | BB-N8 | CC BY 4.0 | 29996 | 350 |  |
| ve-sau-17 | Magicicada septendecim male | UConn Library | CC BY 4.0 | 29995 | 727 |  |
| voi-ma-mut | Mammuthus primigenius (Blumbach) | The Smithsonian Institution | CC0 | 29995 | 714 |  |
| vuon-khong-lo | Gigantopithecus blacki | LATICC-UAQ | CC BY 4.0 | 19332 | 355 | Hình phục dựng theo nghệ sĩ (chỉ tìm được răng và hàm hoá thạch). |

Loài bỏ vì không có mô hình thật đúng/đủ tốt (cần tìm thêm hoặc dùng ảnh): giun-que, kien-lua-nhiet-doi, moi-macrotermes, chuot-chui, cho-dong-co, tho-chau-au, dui-moc, te-te-java, doi-nep-mui, doi-canh-dai, doi-duoi-tu-do, doi-stoliczka, ca-mu-mexico, olm, nhen-hang, bo-leptodirus, yen-hang, niphargus, remipede-tulum, kyong-mu-texas, proasellus, de-dui, ca-ham-sat. Ứng viên đã thử và loại: hoạt hình/fantasy (tê tê, cá giáp), bản quét vỡ sau giảm mặt (chuột chũi, dơi, chó đồng cỏ, ca-ham-sat), bản quét dính bảng màu (dế dũi CC0 ffish).
