# START LẠI (đọc MỖI tệp này, rồi chỉ đọc khối "LÀM TIẾP TỪ ĐÂY" của việc đang dở)

Cập nhật: 25/12 02:32. Opus sửa tệp này mỗi khi một việc đổi trạng thái; giữ dưới 60 dòng, xoá dòng cũ.

## Luật ngắn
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
| Vũ Trụ: hoàn thiện bản gộp (Hệ Mặt Trời 70584260 + siêu trăng, gộp a3f50657) | game-hemattroi | docs/STATE-VUTRU-HE-MAT-TROI.md | aad25d7cb62a406ee |
| D2 phim Lòng Đất + Xem thêm | game | docs/state-3-khu/LD.md | a1296ca1621d96dbb |
| T2 phim Bầu Trời + Xem thêm | game | docs/state-3-khu/BT.md | acf85390ea024abca |

## Đang chờ Opus
- (trống)

## Kế tiếp, theo thứ tự
1. (D2 đã chạy lúc 23:58; T2 đang nối 5 mô hình mới ở luu-phien-24-12/mo-hinh-moi/bau-troi.)
2. Sổ mới b03 (game-tinhoc): docs/TINHOC-SO-TAY-MOI.md. Kèm sửa nhỏ b20: trang mã ở máy thấp cảnh chỉ 25-40% cao, quả trong bình chồng nhau khó đếm; extra-b09.js, extra-b03.js còn dùng #bkT.
3. S5 Titanic, nhãn che nút ở rov 568x320: game-titanic/docs/STATE-PHU-DE-TRAN-MAN.md.
4. A4 Xem thêm Đại Dương; B2, B3 tìm 3D: docs/PLAN-LOAI-CHUA-CO-3D.md.
5. Tin học đợt 0 (docs/STATE-TINHOC-PY.md), rồi đợt 1: docs/PLAN-TINHOC-V3-34-BAI.md (ở game-tinhoc).

## Chờ user
- Deploy Hệ Mặt Trời điện ảnh + sự kiện: nhánh vu-tru-dien-anh đã gộp cả hai; dùng nhánh này khi việc hoàn thiện xong.
- Deploy riêng siêu trăng (nếu user cần gấp trước 08:00): ĐÃ duyệt, 231 phép kiểm đạt, commit trên nhánh vu-tru-su-kien (worktree game-sukien, tách từ main e95e3657, main chưa đổi). Thẻ tự tắt 08:00 sáng 25/12. User nói "deploy vũ trụ" thì gộp vào main, bump sw v1076, push, deploy.
- Nghe giọng chữ cái: luu-phien-24-12/giong-chu-cai/nghe-thu.html. User dán lựa chọn (vd "o=2; pờ=3") thì:
  cd luu-phien-24-12/cong-cu/asr && ./venv/bin/python ap_dung.py "<lựa chọn>" && ./venv/bin/python trang.py && ./venv/bin/python ../../giong-chu-cai/tao-tai-len.py
  rồi (khi user cho phép) deploy learn/voice*.js + chạy tai-len.sh. Mã đã commit ở daiduong; đưa sang main bằng cherry-pick riêng commit đó.
- Deploy: Tin học 4 bài (tinhoc-va), trang Mới (trang-moi), phụ đề Titanic + Vũ Trụ (phu-de-tran-man), 4 khu động vật (daiduong; trước đó đẩy giọng ke/ Rừng Xanh lên R2).
- Duyệt Rubik Học v2. Nghe âm thanh Tin học bằng tai.

## Xong đêm nay (đã commit trên máy)
Phim Rừng Xanh + Xem thêm f4ec9fb8 · B1: 4 loài khỉ/voọc có 3D, sửa toco/vẹt/đom đóm (id agent a20724e0edcfe3964, nối lại được cho B2/B3) · Tin học b03 7238b87a · sổ b05 7c18cf63 · sổ b20 + b09 (tinhoc-va, sau 7238b87a) · phụ đề Titanic 5f5bb19b
