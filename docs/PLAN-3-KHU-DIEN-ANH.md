# PLAN: Rừng Xanh, Bầu Trời, Lòng Đất điện ảnh
User 24/12: "3 khu làm theo style mới lấy ý tưởng từ Đại Dương"; mỗi khu là một bộ phim KHÁC nhau. Opus duyệt cuối (user giao). Nhánh `daiduong`, chưa deploy.
Chuẩn nền (đọc trước): docs/PLAN-DAI-DUONG-DIEN-ANH.md §3 luật hình, §4 ngân sách, §6 phim từng loài. Không chép giao diện nước sang.

## Dùng chung (landing/kham-pha/engine/film/)
Trình tự phim loài, máy quay (rig/shots/stage), tiêu đề, phụ đề theo mốc câu, thẻ ⓘ, nút tắt giọng, trước/sau, chụp ảnh, chạm phản ứng, theme Sáng/Tối/Kính mờ, chọn giọng (landing/giong-ke/), 3 thanh âm lượng, chế độ bé.
Tách từ dai-duong/js/cine: phần riêng của biển (dd-alias, dd-light, dd-title, looks, react/targets) thành tham số truyền vào. Đại Dương chuyển sang dùng bản chung, mọi check cũ phải vẫn đạt. Mỗi khu chỉ viết `film-config` + `look/` + `env/`.

## Chất phim riêng
| | Rừng Xanh | Bầu Trời | Lòng Đất |
|---|---|---|---|
| Ý phim | "Nấp sau tán lá": người quan sát kiên nhẫn | "Bay cùng đàn": máy quay là một con chim | "Ngọn đèn trong bóng tối": thám hiểm rồi du hành thời gian |
| Máy quay | nấp sau lá mờ ở tiền cảnh, vén lá thì thấy con vật; leo dọc thân cây khi đổi tầng | bay song song, vượt lên, xuyên mây, nghiêng khi lượn | luồn trong đường hang, cận macro; đèn đội đầu lia tới đâu thấy tới đó |
| Ánh sáng | sương sớm vàng lục, tia nắng xuyên tán, bóng lá lay trên lưng con vật; đêm: trăng, đom đóm | bình minh ngược sáng viền cánh, biển mây; càng cao càng xanh thẫm, cong chân trời | gần như đen, ấm quanh đèn; hang nhũ đá ướt lấp lánh; nước ngầm xanh ngọc |
| Môi trường | thảm lá mục, rễ bạnh, dây leo, dương xỉ, lớp cây lùi vào sương; tầng vượt nhìn ra biển tán | mây khối có chiều sâu, núi, đồng ruộng, bờ biển nhìn từ trên; không để trống | mặt cắt đất CÓ KHỐI (hang rỗng thật, rễ, đá), bỏ nền vẽ phẳng; hang đá vôi; hồ ngầm |
| Khoảnh khắc riêng | con vật chỉ lộ mắt trong bóng tối rồi bước ra nắng | tung cánh ngược nắng, cả đàn đổi hướng | tầng hoá thạch: bộ xương trong đá, đèn quét qua thì con vật sống dậy trong thế giới thời đó (ghi rõ "dựng lại") |
| Tiêu đề | chữ hiện qua bóng lá lay | chữ rộng, mây trôi ngang che rồi mở | chữ như khắc vào đá, sáng khi đèn quét qua |
| Màu chính | lục ẩm + vàng nắng | xanh trời + cam bình minh | đen nâu + hổ phách; ngọc ở nước ngầm |

Phụ đề KHÔNG có hộp nền, nút tự ẩn khi kể, cảnh tràn màn (user 24/12; làm ở Đại Dương trước, Q0 tách ra dùng chung).
Cỡ con vật đúng tỉ lệ; loài nhỏ thì đưa máy lại gần. Dữ kiện chỉ lấy từ species.json. Mô hình xấu (gấu ngựa, voọc hiện như đất nặn) thì tìm mô hình thật CC0/CC BY trước, thiếu mới dựng; không có thì phim ảnh thật (cine-photo).

## Việc
- [x] (XONG 24/12, Opus duyệt) Q0. Tách bộ phim dùng chung + Đại Dương dùng lại (SAU khi agent chạm con vật xong).
- [x] R1. Rừng Xanh look + env 5 tầng, ngày/đêm: Opus duyệt cảnh 24/12.
- [ ] R1b. RÀ CON VẬT Rừng Xanh (BẮT BUỘC trước R2): tinh tinh đang dùng mô hình khỉ đột cơ bắp (SAI LOÀI) → gỡ; voọc, vượn, cu li đứng thẳng như người → tư thế thật hoặc ảnh thật; cầy mực ngả tím; hai con chồng nhau ở 10 m đêm; gợi ý trống ở 47 m đêm. Loài không có mô hình đúng: KHÔNG thả vào cảnh chung, phim dùng ảnh thật.
- [ ] R2. phim 45 loài. [ ] R3. chạm phản ứng, âm thanh, bé.
- [x] T1. Bầu Trời look + env 5 tầng (giữ "Bay như chim", bay trong cảnh mới): bản đầu xong.
- [x] T1b XONG, Opus duyệt 24/12. Còn dồn vào T2: ruộng/bờ nước 0–60 m phẳng, ô vuông như đồ chơi, vệt nước loang; mobile đêm bảng Nhiệt độ sát chòm sao; bật theme Kính mờ. Yêu cầu cũ:: mây có viền vảy như hoạt hình, biển mây lặp hoa văn → mây mềm, không viền; vách núi 700 m và núi tuyết 4.500–8.100 m kéo vệt, như tường băng → địa hình + vân đá/tuyết thật (CC0), nhiều lớp núi xa; bướm vua trống trong bảng loài, soi lại (vua hay phó vương); đại bàng gộp lệnh vẽ (45 → ≤15); tầng đêm không có loài: thay dòng báo trống bằng cảnh ngắm sao có lời gợi ý ngắn, không che; fs4 chữ xuống dòng; dựng lại trang loai/ (build-seo).
- [ ] T2. phim 39 loài. [ ] T3. như R3.
- [x] D1. Lòng Đất look + env 4 tầng + 3 thời đại sống dậy: hang đất, hang đá, đèn ĐẠT; bản đầu.
- [x] D1b XONG, Opus duyệt 24/12. Còn dồn vào D2: cá hang thô khi nhìn gần (mặt dưới, vây), tuyết lốm đốm xanh, cây xa lặp và như nhựa, lửng có lỗ nhỏ dưới bụng; hang sâu + nước ngầm mỗi nơi một loài (đã tìm, không có mô hình đúng; phim dùng ảnh thật). Yêu cầu cũ:: lửng dính bệ thạch cao tiêu bản → cắt bệ, đặt lên đất, hoặc bỏ; cá hang mù như cục trắng phẳng nằm đáy → bơi, có khối, trong mờ hồng; 3 cảnh thời đại phẳng như tranh ghép → chất đất, sương, ánh sáng, cây có khối như Rừng Xanh, kỷ Phấn Trắng không trải thảm cỏ; hang sâu/nước ngầm chỉ có một loài → tìm thêm mô hình đúng; nhãn "Dựng lại" đè chân con vật; HUD che chủ thể (fs4); đỉnh 150–200k tam giác khi nhảy hoá thạch ↔ tổ; trình xem 3D trong thẻ còn mô hình cũ.
- [ ] D2. phim 40 loài, cảnh sống dậy. [ ] D3. như R3.
- Mỗi pha: mốc docs/state-3-khu/<RX|BT|LD>.md, Opus xem ảnh mọi tầng × điện thoại/máy tính + bảng loài, rồi commit trên máy. Cổng MOBILE-AGENT-GATE mục D.
- Luật con vật mọi khu: đúng loài (hoặc họ hàng rất gần, ghi rõ), đúng tư thế, đúng màu, đúng tỉ lệ; sai thì bỏ khỏi cảnh, không dùng tạm.
- Khu nào chỉ đụng thư mục khu đó; sửa engine chung thì báo Opus. Tối đa 3 agent cùng lúc.
