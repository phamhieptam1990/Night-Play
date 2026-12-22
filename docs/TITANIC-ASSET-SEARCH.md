# Tìm mô hình 3D RMS Titanic có giấy phép tự do (2026-12-22)

Phương pháp: API công khai của Sketchfab (`api.sketchfab.com/v3/search?...&license=by|cc0&downloadable=true`) để lấy trường giấy phép THẬT, cộng WebFetch trang Zenodo/Sketchfab. Không tải tệp nào (tải Sketchfab bắt buộc đăng nhập) nên chưa có thư mục `_candidates/`.

## Kết luận ngắn
- KHÔNG có mô hình Titanic nào CC0 (Sketchfab lọc CC0 + "titanic" chỉ ra tàu "Mary Chalmers" không liên quan; Smithsonian/NOAA/Wikimedia không có mô hình 3D Titanic công khai tìm thấy).
- Có vài mô hình CC-BY (cần ghi tên tác giả). Chất lượng không đồng đều, đều do người dùng tự đăng, nguồn gốc dựng không được chứng minh. Nên xem xét thủ công trước khi tin.
- Bản quét xác tàu 2023 (Magellan/Atlantic Productions) không công bố tự do. Mô hình "RMS Titanic - Scale model" (Raiz, 141k tam giác) có dấu NoAI, không rõ CC, không thấy nút tải: LOẠI.

## Bảng ứng viên (giấy phép chép từ trường `license.label` của API)
| # | Tên / URL | Tác giả | Giấy phép | Tam giác | Texture | Nội thất | Tải | Nhìn | Đánh giá |
|---|---|---|---|---|---|---|---|---|---|
| 1 | RMS Titanic https://sketchfab.com/3d-models/rms-titanic-f0a6aa63294f45a2bf330c28502b2b67 | Union (krprom) | CC Attribution | 599.372 | Có (thân đen/đỏ, ống khói vàng) | Không | Sketchfab (cần đăng nhập; thường glb/gltf) | Đủ 4 ống khói, dây cột, cầu thượng; thân hơi thô, lưới tam giác lộ | CÂN NHẮC (ứng viên thân ngoài tốt nhất có màu) |
| 2 | Titanic https://sketchfab.com/3d-models/titanic-3a32892c691f4407b700277822b69b1e | vvmilleriii | CC Attribution | 551.761 | Không (xám, chưa tô) | Không | như trên | Chi tiết cao: lan can, cửa sổ, dây, 4 ống khói đúng dáng; đăng 2025-07 | CÂN NHẮC (hình học tốt nhất, cần tự làm vật liệu) |
| 3 | RMS Titanic v2 (andreysouzanascimento692) cùng số tam giác 599.372 như #1 | andrey... | CC Attribution | 599.372 | - | - | - | Bản sao của #1 (re-upload) | LOẠI (trùng, rủi ro nguồn) |
| 4 | Titanic https://sketchfab.com/3d-models/titanic-2f0a775359ea40b8be2a97a4859082f8 | Matthew Johnson | CC Attribution | 85.009 | Có | Không | như trên | Low-poly, có animation + tảng băng; mô tả "Autodesk" | CÂN NHẮC (nhẹ, hợp điện thoại / cảnh xa) |
| 5 | Titanic Wreck https://sketchfab.com/3d-models/titanic-wreck-a95bc5be1d2f481c8e1d5bdbeaebec80 | Cade | CC Attribution | 497.330 | Có | Không | như trên | Thân tàu nằm trên cát (không phải bản quét thật); mô tả ghi gốc từ SketchUp 3D Warehouse (Marco-A), giấy phép gốc không rõ | LOẠI (nguồn gốc không chắc, tái đăng) |
| 6 | Titanic_ Wreck / RMS_ Titanic | KING BLOOP BOI | CC Attribution | 494k / 588k | - | - | - | Mô hình học sinh, nguồn không rõ | LOẠI |
| 7 | Bow / Stern (Titanic) | Alambrito Delgado B | CC Attribution | 56k / 66k | Có | Không | như trên | Làm tay, dở dang (thiếu ống khói) | LOẠI |
| 8 | TITANICS grandstaircase retextured https://sketchfab.com/3d-models/titanics-grandstaircase-retextured-efb9a6f137844ad6bfeb47ebe056c4f9 | J_edits | CC Attribution | 1.491.914 | Có | Cầu thang lớn + mái kính + đồng hồ | như trên | Đẹp, nhưng gắn thẻ `titanic1997`, "retextured" = lấy lại từ mô hình có sẵn (nhiều khả năng trích từ phim/game) | LOẠI (rủi ro bản quyền cao) |
| 9 | Titanic (farhad.Guli) 228k, mô tả "Titanic 2012" | farhad.Guli | CC Attribution | 228.068 | - | - | - | Mô tả "Titanic 2012": có thể là mô hình thương mại | LOẠI |
| 10 | Titanic Lifeboat / mess windows / Whistle / Deck chair | axstream | CC Attribution | 3,9k - 309k | - | Chi tiết lẻ | như trên | Bộ phụ kiện; chưa xem kỹ nguồn | CÂN NHẮC (xuồng cứu sinh, cửa sổ, còi) sau khi xác minh |
| 11 | Titanic - Low poly https://zenodo.org/records/10261790 | Zszywacz1 | CC BY-SA 2.5 (Zenodo ghi; nguồn Objaverse/Sketchfab) | thấp (glb 152 kB) | Gần như không | Không | Tải thẳng không cần đăng nhập, `.glb` | Rất thô | LOẠI (BY-SA copyleft, nguồn không chứng minh) |
| 12 | Tilt Brush "Titanic" https://sketchfab.com/3d-models/tilt-brush-titanic-final-version-8801c26117a0405fa657e55b9ccd2216 | Rein Bijlsma | CC BY-NC-ND 4.0 | 2,7M | - | - | Có | - | LOẠI (NC + ND) |
| 13 | RMS Titanic - Scale model | Raiz | không ghi CC, có NoAI | 141k | Có | Không | không thấy nút tải | Quét mô hình triển lãm | LOẠI |
| 14 | CGTrader / TurboSquid / Fab / SuperHive (nhiều bản "titanic with full interior", "detailed exterior") | nhiều | Royalty-free trả phí | - | - | Có | Mua | - | LOẠI |

Ghi chú: trang Sketchfab lấy bằng WebFetch không hiện giấy phép, nhờ API mới thấy; thumbnail đã xem ở #1, #2, #5, #8.

## Khuyến nghị top 3 và cách dùng
1. **Thân ngoài: vvmilleriii (#2)** (hình học đúng nhất, 550k tam giác) hoặc Union (#1, đã có màu). Phải: decimate xuống ≤150k cho điện thoại (Blender), làm vật liệu PBR (ambientCG/Poly Haven CC0), xuất glTF+Draco. Ghi tên tác giả + liên kết ở trang `nguon/`. Cần so với bản vẽ Harland & Wolff trước (đã dùng tỉ lệ 269 x 28 m, 4 ống khói, 3 chân vịt).
2. **Tàu nhẹ cho cảnh xa/phim mở đầu: Matthew Johnson (#4)**, 85k tam giác, có sẵn tảng băng.
3. **Phụ kiện: axstream (#10)** (xuồng cứu sinh, cửa sổ, còi) sau khi user xác minh nguồn.
- **Nội thất:** không có mô hình nội thất Titanic tự do chắc chắn. Cầu thang lớn (#8) bị loại. Khuyến nghị tự dựng theo thủ tục theo ảnh/bản vẽ PD (kế hoạch §4.2) hoặc xin phép bằng văn bản chủ sở hữu mô hình cần dùng.
- **Xác tàu:** không có bản quét tự do. Dùng tự dựng theo ảnh NOAA (PD) + CC0 vật liệu gỉ; không dùng #5.

## Rủi ro bản quyền
- Nhãn CC-BY trên Sketchfab do người đăng tự chọn, KHÔNG đảm bảo họ là người dựng (đã thấy mô hình ghi nguồn SketchUp Warehouse, thẻ `titanic1997`, "Titanic 2012"). Mô hình CC-BY chọn dùng phải được user nhìn lại, liên hệ tác giả nếu muốn chắc.
- Quy định Sketchfab: tải xuống cần tài khoản (miễn phí). Đây là việc user phải làm.

## Việc user cần làm
1. Đăng nhập Sketchfab, tải glb của #2 và #1 (và #4 nếu muốn), đặt vào `landing/titanic/models/_candidates/<tên>/`, lưu ảnh chụp trang giấy phép.
2. Duyệt bằng mắt (độ chính xác ống khói, boong); chọn một thân tàu.
3. Nếu cần nội thất/xác tàu có sẵn: nhắn tác giả xin giấy phép văn bản, hoặc đồng ý hướng tự dựng.

## Tải thêm bởi user (2026-12-22)
- `models/_candidates/remastered/` — RMS Titanic [remastered], Horizon, CC-BY-4.0, 6,98M tam giác (đang được agent xử lý thành bản nhẹ).
- `models/_candidates/cabin1/` — Titanic Titanicpart 22 1st Class Cabin, mega1912, CC-BY-4.0, 420k tam giác, 1 vật liệu, không texture, tên nút "stl.cleaner" (gốc là tệp STL, có thể là một phần của bộ mô hình in 3D). Cần xem có phải cabin nội thất thật hay một đoạn thân tàu; chưa dùng.
