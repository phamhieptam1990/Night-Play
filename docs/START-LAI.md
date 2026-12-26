# START LẠI (đọc MỖI tệp này, rồi chỉ đọc khối "LÀM TIẾP TỪ ĐÂY" của việc được chọn)

Cập nhật: 25/12 07:48, CHỐT PHIÊN (thêm mục 0 lúc 07:55). Không agent nào chạy, không lịch tự động. Giữ tệp này dưới 60 dòng.

## ƯU TIÊN SỐ 1 (user 25/12): web Trại Tôm Giống Huy Hoàng
User nói "làm tiếp" / "tôm giống" → đọc CHỈ /Users/lap60775/a4b/game-tom/docs/STATE-TRAI-TOM.md khối LÀM TIẾP (ĐÃ DEPLOY 25/12, nightplay.vn/tomgionghuyhoang, sw v1082; còn chờ user/trại góp ý, KHÔNG kèm 4 khu động vật; việc này được dùng agent Sonnet).

## 26/12 18:20: ĐÃ GỘP HẾT VÀO main TRÊN MÁY (chưa push, chưa deploy)
Thư mục game đang ở nhánh main (user bảo); game-deploy để rời nhánh, trước khi deploy chạy `git checkout --detach main` ở đó. Mốc lùi: thẻ truoc-gop-het-26-12.
main giờ CÓ LẠI 4 khu động vật (đã hoàn tác 89fac11c). Không gộp: luu-tinhoc-t1, backup/stash-gom-cay.
Đang sửa: Titanic đi bộ bị nhảy tầng/khựng ở game-titanic-nguoi, nhánh titanic-di-bo. Kiểm nốt 6 bài Tin học b02 b07 b08 b10 b13 b15.
User 26/12 tối: đã xem 4 khu, "hết giật" → deploy KÈM 4 khu. Điều kiện deploy: Tin học 10 (nối 34 bài + nút về + kiểm 6 bài) và Titanic đi bộ (hết nhảy tầng/khựng, camera tự quay, tốc độ 2,5/4,5/7) đều đạt.
Quota: mỗi lúc 1 agent, không tự chạy qua đêm.

## Luật ngắn
- USER 25/12: không chạy thêm agent. Chỉ chạy tiếp khi user nói "làm tiếp" (hoặc nêu việc cụ thể).
- Opus điều phối, duyệt ảnh, chạy lại kiểm, commit trên máy. Code giao Agent Sonnet, tối đa 3 agent, mỗi agent một Chrome. Opus xem ≤ 2 ảnh ghép mỗi việc.
- KHÔNG push/deploy/tải R2 khi user chưa nói. Không git stash/reset/checkout/restore/clean. Không commit code.md, shots/, audio.
- Agent mới, brief một câu: "Đọc khối LÀM TIẾP TỪ ĐÂY trong <mốc> ở <thư mục>, làm mục chưa tích, cập nhật mốc sau mỗi bước, không commit/push/deploy".
- Không đọc transcript, STATE-DAI-DUONG-DIEN-ANH.md, STATE dài khác.
- Server: `sh /Users/lap60775/a4b/luu-phien-24-12/cong-cu/server.sh` (8123 daiduong, 8124 Tin học)
- NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules ; ảnh: /Users/lap60775/a4b/luu-phien-24-12/anh/
- Bẫy đã gặp: zsh không tách `$a` thành nhiều tham số; máy không có `timeout`; mở nhiều trang 3D chung một Chrome thì thẻ sau treo.

## ĐÃ GỠ 4 KHU KHỎI WEB 26/12 (main 89fac11c, sw v1084, user yêu cầu vì con vật bị run)
Titanic người 3D + Trại Tôm vẫn trên web. 4 khu trả 404, nội dung còn đủ ở nhánh daiduong. Đang sửa run ở worktree game (kiểm: scripts/khampha/check-rung.js).
Đưa lại (CHỈ khi user cho phép): trong game-deploy `git revert 89fac11c` trước, rồi merge daiduong, nâng sw. Thẻ bản có 4 khu: truoc-go-4-khu-26-12.
Khối v1083 dưới đây phần 4 khu là cũ.

## ĐÃ DEPLOY 26/12 sáng (main c63319bc, sw v1083, user cho phép; đã mở web thật cỡ 414x896 và 1440x900, 0 lỗi)
Titanic người 3D mọi khu + 4 khu động vật + Trại Tôm hết giật. Các dòng bên dưới còn ghi "chờ deploy" cho ba phần này là CŨ.
Lùi lại nếu hỏng: thẻ git `truoc-gop-26-12` (sw v1082). CHƯA deploy, chưa được phép: Vũ Trụ (vu-tru-dien-anh 1781ce4a), Tin học (tinhoc-va).
Chờ user thử iPhone 11 cả ba phần. Giọng 4 khu phát cùng máy chủ, không cần R2.

## Đã deploy 25/12 07:20 (main a3d0df65, sw v1076, đã kiểm web thật)
Vũ Trụ mới (Hệ Mặt Trời điện ảnh, sự kiện, nút Home), phụ đề trong suốt Vũ Trụ + Titanic, giọng chữ cái Học Vui (R2 + mã).

## Xong, đã commit trên máy, CHƯA deploy (user 25/12: 4 khu + Tin học chưa deploy phiên này)
| Phần | Nhánh / thư mục | Trước khi deploy |
|---|---|---|
| 4 khu động vật: phim mọi loài, Xem thêm, 3D mới | daiduong / game | đẩy giọng ke/ 4 khu lên R2 (vi/en), kiểm 404 giọng |
| Tin học 10: b03 b04 b05 b09 b19 b20 | tinhoc-va / game-tinhoc | nghe tiếng bằng tai, thử điện thoại thật |
| Trang Mới | trang-moi / game-moi | hỏi user |
| Titanic người 3D pha 1 | titanic-nguoi / game-titanic-nguoi | user duyệt ảnh, ghi công CC BY ở titanic/nguon |

## NẾU HẾT QUOTA (user 25/12 khuya: "1:00 reset thì chạy lại, ít tốn quota nhất")
Sau 1:00 chạy lại, MỖI LÚC MỘT agent Sonnet, theo thứ tự: (a) Tin học (b) 4 khu (Trại Tôm giật đã xong). Việc nào còn dở thì làm nốt việc đó trước, không mở việc mới song song.
Agent cũ còn thì SendMessage một câu "làm tiếp từ mốc"; agent lịch sử dài hoặc đã mất thì giao agent mới: "Đọc khối LÀM TIẾP trong <tệp mốc>, làm mục chưa tích, ghi mốc sau mỗi bước".
Chỉ chạy kiểm phần vừa sửa. Opus xem tối đa 1 ảnh ghép mỗi việc. Không đọc lại plan/STATE dài. Lượt canh không có gì đổi thì dừng ngay.

Mốc quota (user 26/12: cộng dồn 5 giờ): 1:00, 6:00, 11:00, 16:00, 21:00. Mốc sau 1:00 là ước tính, màn hình báo giờ khác thì theo màn hình.

## HÀNG ĐỢI ĐÊM 25/12 (user: "nếu xong thì làm tiếp 4 khu và tin học"). Tối đa 2-3 agent, chỉ một Chrome 3D một lúc. KHÔNG push/deploy.
1. [x] XONG, đã commit trên máy (nhánh titanic-nguoi), Opus đã duyệt ảnh nguoi-p2-*.jpg; đã soát Đêm + tour + tổ chim; chờ user cho deploy: Titanic người 3D mọi khu (game-titanic-nguoi, docs/STATE-TITANIC-NGUOI.md)
2. [x] XONG, đã commit trên máy (nhánh vu-tru-dien-anh), chờ user cho deploy (thanh tab giữa đã có trên web từ sáng 25/12; bản máy thêm: không WebGL gọn, bong bóng không đè): Vũ Trụ ngang, thanh tab giữa + không WebGL (game-hemattroi, ảnh anh/vutru-ngang.jpg)
3. [ ] Tin học (game-tinhoc). User 25/12 23:25: "làm từ bài 20 trở về cuối" → LÀM TRƯỚC b22 đến b34; b11 dở (STATE-TINHOC-DOT1-B.md), b08, b10, b02, b07, b12-b16, b18 để SAU. Đã xong: b20, b21, b06, b01.
   User 26/12 00:15: Tin học chạy 4 agent cùng lúc (chỉ việc này). XONG + commit: b11, b12, b33 (26/12 trưa; b07 đã giao, STATE-TINHOC-B07.md), b16, b18, b22 đến b32, b34. ĐANG CHẠY: b08 rồi b10 (-B2.md), b33 rồi b12, dựng bàn vẽ chung (-C.md), b13 rồi b14 + nút loa mờ trong sổ (-C2.md), b15 rồi b02 (-C3.md). Kế, ai xong thì giao: b07 (bài cuối). Xong bài nào Opus xem ảnh + commit trên máy bài đó.
4. [x] B3 XONG, đã commit trên máy (daiduong, KHÔNG deploy): 27 loài 3D mới, ba loài về ảnh thật (tôm miệng phun, đại bàng vương miện, vẹt Amazon). Còn: đo lại Bầu Trời 1440x900 DPR2 khi máy rảnh (p95 <= 20 ms).
5. [x] XONG, đã commit ở tom-giong, CHỜ USER cho deploy + thử iPhone 11: Trại Tôm hết giật con tôm trang chủ (game-tom, STATE-TRAI-TOM.md dòng cuối)
6. [ ] Sáng: báo user kèm ảnh, nói rõ cái nào chưa đạt. Hỏi deploy.

## Việc kế, theo thứ tự
0. **Bầu Trời giật khi bay (user báo 25/12: sếu đầu đỏ, "nhiều con bị")**. Đã đo, chưa sửa. Màn 1440x900 DPR2: 12-38 fps lúc mở phim, sau khi tự hạ vẫn 17-24 ms/khung; cỡ điện thoại 60 fps. Không do mô hình.
   Gốc: shader mặt đất (js/env/terrain.js LAND_FS) tô ở DPR2 + MSAA 4; tắt đất thì từ 23,6 về 16,7 ms, DPR 1 cũng về 16,6. Bộ tự hạ (kp-quality.js makeAdapt) chỉ hạ khi > 36 ms nên kẹt ở 40-50 fps.
   Sửa: giảm phép tính LAND_FS, chặn DPR máy tính ~1,5, MSAA 2, ngưỡng hạ ~20 ms (tệp dùng chung: kiểm lại cả 4 khu, coi chừng màn hình 30 Hz). Cùng lúc giảm nhịp vỗ FLAP (bt-cine-config.js) sếu x2 và đại bàng bụng trắng: đang 3 lần/giây biên độ nhỏ, trông như run.
   Kiểm: cong-cu/tach.js, do.js (cần 8123). check-cine.js phải thêm cỡ 1440x900 DPR2, đạt khi p95 <= 20 ms.
1. **ĐANG LÀM** Vũ Trụ điện thoại ngang: thanh tab lệch trái (user hỏi 25/12). vt-ui-resp.css khối landscape max-height 500: để GIỮA khi không có thẻ, dời trái chỉ khi data-vt-card=1.
   Chỉnh theo: bong bóng (vt-ui-mascot.css:31), thẻ sự kiện (vt-ui-today.css:20,41), bảng hiện tượng, cần đi bộ. Làm ở game-hemattroi (gộp main trước). Kèm: không WebGL thì kẹt màn tải 8%.
2. **ĐANG LÀM (user 25/12 tối "tiếp tục 3d tàu titanic")**: Titanic người 3D pha 2, USER đã duyệt người mới, đang làm HẾT các khu (chưa deploy); đọc game-titanic-nguoi/docs/STATE-TITANIC-NGUOI.md. (cũ:) Sửa pha 1 (mày/ria dày, mặt quý bà cứng, hoa mũ, dây đeo thợ lò rời áo), rồi pha 2 (PLAN-TITANIC-NGUOI-3D.md).
3. Tin học đợt 1 (đọc docs/TINHOC-CORE-KIT.md): b17, b21 (docs/STATE-TINHOC-DOT1-D.md); b06, b01 (docs/STATE-TINHOC-DOT1-A.md); b11, b08, b10 (chưa bắt đầu, kịch bản tinhoc-v3/b-dien-thoai.md).
   Sửa nhỏ b19: chữ mã phần chơi hơi nhỏ, nhãn cảnh 7 đè nhau, cảnh 6-7 nhỏ ở 375x553; chạy gate.js các cỡ còn lại; core/so/kind-code.js cần tô màu elif/else.
4. Tin học đợt 2-4: docs/PLAN-TINHOC-V3-34-BAI.md. Còn 28 bài trong 34.
5. B3 tìm 3D nhóm còn lại: docs/PLAN-LOAI-CHUA-CO-3D.md, sổ đã tìm: docs/STATE-TIM-3D.md.

## Chờ user
- Duyệt người 3D Titanic (anh/nguoi-mau.jpg, nguoi-canh.jpg); duyệt Rubik Học v2.
- Tin học b01: cảnh 7 dùng mức ngủ 8-10 giờ (không có trong bài gốc), giữ không? b06: "MP3 nhỏ hơn WAV khoảng 10 lần", CD 44,1 kHz chưa đối chiếu SGK in.
- SGK Tin 10 bài 4: có phần nhân nhị phân, số nguyên có dấu không? (bài gốc không có)
- Nghe giọng chữ cái: luu-phien-24-12/giong-chu-cai/nghe-thu.html. User dán lựa chọn (vd "o=2; pờ=3") thì:
  cd luu-phien-24-12/cong-cu/asr && ./venv/bin/python ap_dung.py "<lựa chọn>" && ./venv/bin/python trang.py && ./venv/bin/python ../../giong-chu-cai/tao-tai-len.py
  rồi tăng số trong index.json `_v` của tệp đổi (chữ b đang là 3, còn lại 2), chạy tai-len.sh khi user cho phép. Bản cũ: giong-chu-cai/r2-truoc-25-12.
