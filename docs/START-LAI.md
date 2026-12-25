# START LẠI (đọc MỖI tệp này, rồi chỉ đọc khối "LÀM TIẾP TỪ ĐÂY" của việc được chọn)

Cập nhật: 25/12 07:48, CHỐT PHIÊN (thêm mục 0 lúc 07:55). Không agent nào chạy, không lịch tự động. Giữ tệp này dưới 60 dòng.

## Luật ngắn
- USER 25/12: không chạy thêm agent. Chỉ chạy tiếp khi user nói "làm tiếp" (hoặc nêu việc cụ thể).
- Opus điều phối, duyệt ảnh, chạy lại kiểm, commit trên máy. Code giao Agent Sonnet, tối đa 3 agent, mỗi agent một Chrome. Opus xem ≤ 2 ảnh ghép mỗi việc.
- KHÔNG push/deploy/tải R2 khi user chưa nói. Không git stash/reset/checkout/restore/clean. Không commit code.md, shots/, audio.
- Agent mới, brief một câu: "Đọc khối LÀM TIẾP TỪ ĐÂY trong <mốc> ở <thư mục>, làm mục chưa tích, cập nhật mốc sau mỗi bước, không commit/push/deploy".
- Không đọc transcript, STATE-DAI-DUONG-DIEN-ANH.md, STATE dài khác.
- Server: `sh /Users/lap60775/a4b/luu-phien-24-12/cong-cu/server.sh` (8123 daiduong, 8124 Tin học)
- NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules ; ảnh: /Users/lap60775/a4b/luu-phien-24-12/anh/
- Bẫy đã gặp: zsh không tách `$a` thành nhiều tham số; máy không có `timeout`; mở nhiều trang 3D chung một Chrome thì thẻ sau treo.

## Đã deploy 25/12 07:20 (main a3d0df65, sw v1076, đã kiểm web thật)
Vũ Trụ mới (Hệ Mặt Trời điện ảnh, sự kiện, nút Home), phụ đề trong suốt Vũ Trụ + Titanic, giọng chữ cái Học Vui (R2 + mã).

## Xong, đã commit trên máy, CHƯA deploy (user 25/12: 4 khu + Tin học chưa deploy phiên này)
| Phần | Nhánh / thư mục | Trước khi deploy |
|---|---|---|
| 4 khu động vật: phim mọi loài, Xem thêm, 3D mới | daiduong / game | đẩy giọng ke/ 4 khu lên R2 (vi/en), kiểm 404 giọng |
| Tin học 10: b03 b04 b05 b09 b19 b20 | tinhoc-va / game-tinhoc | nghe tiếng bằng tai, thử điện thoại thật |
| Trang Mới | trang-moi / game-moi | hỏi user |
| Titanic người 3D pha 1 | titanic-nguoi / game-titanic-nguoi | user duyệt ảnh, ghi công CC BY ở titanic/nguon |

## Việc kế, theo thứ tự
0. **Bầu Trời giật khi bay (user báo 25/12: sếu đầu đỏ, "nhiều con bị")**. Đã đo, chưa sửa. Màn 1440x900 DPR2: 12-38 fps lúc mở phim, sau khi tự hạ vẫn 17-24 ms/khung; cỡ điện thoại 60 fps. Không do mô hình.
   Gốc: shader mặt đất (js/env/terrain.js LAND_FS) tô ở DPR2 + MSAA 4; tắt đất thì từ 23,6 về 16,7 ms, DPR 1 cũng về 16,6. Bộ tự hạ (kp-quality.js makeAdapt) chỉ hạ khi > 36 ms nên kẹt ở 40-50 fps.
   Sửa: giảm phép tính LAND_FS, chặn DPR máy tính ~1,5, MSAA 2, ngưỡng hạ ~20 ms (tệp dùng chung: kiểm lại cả 4 khu, coi chừng màn hình 30 Hz). Cùng lúc giảm nhịp vỗ FLAP (bt-cine-config.js) sếu x2 và đại bàng bụng trắng: đang 3 lần/giây biên độ nhỏ, trông như run.
   Kiểm: cong-cu/tach.js, do.js (cần 8123). check-cine.js phải thêm cỡ 1440x900 DPR2, đạt khi p95 <= 20 ms.
1. Vũ Trụ điện thoại ngang: thanh tab lệch trái (user hỏi 25/12). vt-ui-resp.css khối landscape max-height 500: để GIỮA khi không có thẻ, dời trái chỉ khi data-vt-card=1.
   Chỉnh theo: bong bóng (vt-ui-mascot.css:31), thẻ sự kiện (vt-ui-today.css:20,41), bảng hiện tượng, cần đi bộ. Làm ở game-hemattroi (gộp main trước). Kèm: không WebGL thì kẹt màn tải 8%.
2. Titanic người 3D: docs/STATE-TITANIC-NGUOI.md. Sửa pha 1 (mày/ria dày, mặt quý bà cứng, hoa mũ, dây đeo thợ lò rời áo), rồi pha 2 (PLAN-TITANIC-NGUOI-3D.md).
3. Tin học đợt 1 (đọc docs/TINHOC-CORE-KIT.md): b17, b21 (docs/STATE-TINHOC-DOT1-D.md); b06, b01 (docs/STATE-TINHOC-DOT1-A.md); b11, b08, b10 (chưa bắt đầu, kịch bản tinhoc-v3/b-dien-thoai.md).
   Sửa nhỏ b19: chữ mã phần chơi hơi nhỏ, nhãn cảnh 7 đè nhau, cảnh 6-7 nhỏ ở 375x553; chạy gate.js các cỡ còn lại; core/so/kind-code.js cần tô màu elif/else.
4. Tin học đợt 2-4: docs/PLAN-TINHOC-V3-34-BAI.md. Còn 28 bài trong 34.
5. B3 tìm 3D nhóm còn lại: docs/PLAN-LOAI-CHUA-CO-3D.md, sổ đã tìm: docs/STATE-TIM-3D.md.

## Chờ user
- Duyệt người 3D Titanic (anh/nguoi-mau.jpg, nguoi-canh.jpg); duyệt Rubik Học v2.
- SGK Tin 10 bài 4: có phần nhân nhị phân, số nguyên có dấu không? (bài gốc không có)
- Nghe giọng chữ cái: luu-phien-24-12/giong-chu-cai/nghe-thu.html. User dán lựa chọn (vd "o=2; pờ=3") thì:
  cd luu-phien-24-12/cong-cu/asr && ./venv/bin/python ap_dung.py "<lựa chọn>" && ./venv/bin/python trang.py && ./venv/bin/python ../../giong-chu-cai/tao-tai-len.py
  rồi tăng số trong index.json `_v` của tệp đổi (chữ b đang là 3, còn lại 2), chạy tai-len.sh khi user cho phép. Bản cũ: giong-chu-cai/r2-truoc-25-12.
