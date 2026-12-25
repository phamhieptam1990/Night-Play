# START LẠI (đọc MỖI tệp này, rồi chỉ đọc khối "LÀM TIẾP TỪ ĐÂY" của việc đang dở)

Cập nhật: 25/12 07:22. Opus sửa tệp này mỗi khi một việc đổi trạng thái; giữ dưới 60 dòng, xoá dòng cũ.

## Luật ngắn
- USER 25/12 06:48: KHÔNG chạy thêm agent; 8h dừng hết, chưa xong thì ghi mốc. Phiên sau chờ user bảo mới chạy tiếp.
- User: "làm cho done hết việc tồn đọng, sáng mai thấy kết quả"; tự quyết thiết kế. Trả lời tiếng Việt.
- Opus chỉ điều phối + duyệt ảnh + chạy lại kiểm + commit trên máy. Code giao Sonnet. 5 agent hiện có chạy nốt; từ đó tối đa 3 agent (đỡ hết quota giữa chừng), mỗi agent một Chrome. Opus xem ≤ 2 ảnh ghép mỗi việc.
- KHÔNG push/deploy/tải R2 khi user chưa nói. Không git stash/reset/checkout/restore/clean.
- Agent dừng vì hết quota: SendMessage đúng id bên dưới "làm tiếp từ mốc". Phiên mới không nối được id: giao agent Sonnet mới,
  brief một câu: "Đọc khối LÀM TIẾP TỪ ĐÂY trong <mốc> ở <thư mục>, làm mục chưa tích, cập nhật mốc sau mỗi bước, không commit/push/deploy".
- Không đọc transcript, không đọc STATE-DAI-DUONG-DIEN-ANH.md (dài, chỉ là nhật ký).
- Bật server: `sh /Users/lap60775/a4b/luu-phien-24-12/cong-cu/server.sh`
- NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules ; ảnh ở luu-phien-24-12/anh/

## Đang chạy
| Việc | Thư mục (dưới /Users/lap60775/a4b) | Mốc | Agent |
|---|---|---|---|
| Tin học b19 (rồi b17, b21; dừng duyệt từng bài) | game-tinhoc | docs/STATE-TINHOC-DOT1-D.md | a3585c7f538df5a51 |
| Tin học b04 (rồi b06, b01; dừng duyệt từng bài) | game-tinhoc | docs/STATE-TINHOC-DOT1-A.md | abcc48b4bd898d2d1 |

## Đang chờ Opus
- (trống)

## Kế tiếp, theo thứ tự
1. Người 3D Titanic pha 2 (sau khi user duyệt pha 1): game-titanic-nguoi, docs/STATE-TITANIC-NGUOI.md. Sửa trước: mày/ria dày, mặt quý bà cứng, hoa mũ, dây đeo thợ lò nổi rời áo, ghi công CC BY ở titanic/nguon.
   User 25/12: 4 khu + Tin học CHƯA deploy phiên này.
4. B3 tìm 3D nhóm còn lại: docs/PLAN-LOAI-CHUA-CO-3D.md.
5. Tin học đợt 1 (đợt 0 đã commit 8fd15f54, agent đọc docs/TINHOC-CORE-KIT.md): docs/PLAN-TINHOC-V3-34-BAI.md (game-tinhoc), 3 người theo bảng mục đợt.
6. Vũ Trụ: không WebGL thì kẹt màn tải 8% (game-hemattroi, vt-renderer/vt-loading).

## Đã deploy 25/12 07:20 (main a3d0df65, sw v1076, web thật đã kiểm)
Vũ Trụ mới + sự kiện, phụ đề trong suốt Vũ Trụ/Titanic, giọng chữ cái Học Vui (R2 + mã).

## Chờ user
- Duyệt ảnh người 3D Titanic pha 1 (anh/nguoi-mau.jpg, nguoi-canh.jpg; nhánh titanic-nguoi 60155f6b).
- Vũ Trụ điện thoại ngang: thanh tab nằm lệch trái (user hỏi 25/12). Do thiết kế chừa chỗ thẻ bên phải (vt-ui-resp.css khối landscape max-height 500). Hướng sửa: ở giữa khi không có thẻ, chỉ dời trái khi data-vt-card=1; chỉnh theo bong bóng linh vật (vt-ui-mascot.css:31), thẻ sự kiện (vt-ui-today.css:20,41), bảng hiện tượng, cần đi bộ.
- Giọng chữ cái: ĐÃ lên R2 và deploy. Nghe và chọn lại nếu cần: luu-phien-24-12/giong-chu-cai/nghe-thu.html. User dán lựa chọn (vd "o=2; pờ=3") thì:
  cd luu-phien-24-12/cong-cu/asr && ./venv/bin/python ap_dung.py "<lựa chọn>" && ./venv/bin/python trang.py && ./venv/bin/python ../../giong-chu-cai/tao-tai-len.py
  rồi tăng số trong index.json `_v` của tệp đổi, chạy tai-len.sh khi user cho phép.
- Deploy: Tin học 4 bài (tinhoc-va), trang Mới (trang-moi), 4 khu động vật (daiduong; trước đó đẩy giọng ke/ Rừng Xanh lên R2).
- Duyệt Rubik Học v2. Nghe âm thanh Tin học bằng tai.

## Xong đêm nay (đã commit trên máy)
A4 + B2 3D đợt 2 (daiduong) · Sổ b03 + b20 (tinhoc-va) · S5 Titanic dcfca79b · Phim Lòng Đất 40 loài + Xem thêm (daiduong, 04:36) · Phim Bầu Trời 39 loài + Xem thêm (daiduong, 02:45) · Phim Rừng Xanh + Xem thêm f4ec9fb8 · B1: 4 loài khỉ/voọc có 3D, sửa toco/vẹt/đom đóm (id agent a20724e0edcfe3964, nối lại được cho B2/B3) · Tin học b03 7238b87a · sổ b05 7c18cf63 · sổ b20 + b09 (tinhoc-va, sau 7238b87a) · phụ đề Titanic 5f5bb19b
