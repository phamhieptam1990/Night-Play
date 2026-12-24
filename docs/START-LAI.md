# START LẠI (đọc MỖI tệp này, rồi chỉ đọc khối "LÀM TIẾP TỪ ĐÂY" của việc đang dở)

Cập nhật: 25/12 06:50. Opus sửa tệp này mỗi khi một việc đổi trạng thái; giữ dưới 60 dòng, xoá dòng cũ.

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
| Titanic người 3D thật, pha 1 (4 người mẫu, dừng duyệt) | game-titanic-nguoi | docs/STATE-TITANIC-NGUOI.md | a54d6c0a6461a926f |
| Tin học b19 (rồi b17, b21; dừng duyệt từng bài) | game-tinhoc | docs/STATE-TINHOC-DOT1-D.md | a3585c7f538df5a51 |
| Tin học b04 (rồi b06, b01; dừng duyệt từng bài) | game-tinhoc | docs/STATE-TINHOC-DOT1-A.md | abcc48b4bd898d2d1 |
| Vũ Trụ + Titanic: hover nút Home theme sáng, phụ đề trong suốt, kiểm bản gộp 4c8d3ec6 | game-hemattroi | docs/STATE-VUTRU-HE-MAT-TROI.md | aa339384e5ec7667c |

## Đang chờ Opus
- (trống)

## Kế tiếp, theo thứ tự
1. Người 3D thật trên Titanic (user yêu cầu 25/12): docs/PLAN-TITANIC-NGUOI-3D.md; P1 đang chạy.
   User 25/12: 4 khu + Tin học CHƯA deploy phiên này.
4. B3 tìm 3D nhóm còn lại: docs/PLAN-LOAI-CHUA-CO-3D.md.
5. Tin học đợt 1 (đợt 0 đã commit 8fd15f54, agent đọc docs/TINHOC-CORE-KIT.md): docs/PLAN-TINHOC-V3-34-BAI.md (game-tinhoc), 3 người theo bảng mục đợt.
6. Vũ Trụ: không WebGL thì kẹt màn tải 8% (game-hemattroi, vt-renderer/vt-loading).

## USER ĐÃ CHO DEPLOY (25/12 ~06:35, "xong thì deploy")
- Khi việc hover/phụ đề ĐẠT: gộp nhánh vu-tru-dien-anh vào main (worktree game-deploy) + cherry-pick giọng chữ cái (a4b81522, và _v chữ b trong 39884353), bump sw v1076, chạy kiểm trước commit, push, deploy, kiểm web thật. CHỈ ba thứ này; không kèm Tin học, 4 khu động vật, trang Mới.

## Chờ user
- Deploy Vũ Trụ (Hệ Mặt Trời điện ảnh + sự kiện + phụ đề trong suốt Vũ Trụ/Titanic): nhánh vu-tru-dien-anh (đã gộp phu-de-tran-man), chờ việc hover xong, main là tổ tiên nên gộp thẳng. Bump sw v1076. User nói "deploy vũ trụ". Việc nhỏ còn lại: không WebGL thì trang kẹt ở tải 8% (nghi có từ bản gốc).
- (nhánh cũ, đã nằm trong nhánh trên) siêu trăng (nếu user cần gấp trước 08:00): ĐÃ duyệt, 231 phép kiểm đạt, commit trên nhánh vu-tru-su-kien (worktree game-sukien, tách từ main e95e3657, main chưa đổi). Thẻ tự tắt 08:00 sáng 25/12. User nói "deploy vũ trụ" thì gộp vào main, bump sw v1076, push, deploy.
- Giọng chữ cái: user cho đẩy R2, ĐÃ TẢI 52 mp3 + index.json 25/12 06:15 (bản cũ lưu ở giong-chu-cai/r2-truoc-25-12). CÒN: deploy learn/voice*.js (a4b81522 + commit sửa _v chữ b) lên main, chờ user. Nghe và chọn lại nếu cần: luu-phien-24-12/giong-chu-cai/nghe-thu.html. User dán lựa chọn (vd "o=2; pờ=3") thì:
  cd luu-phien-24-12/cong-cu/asr && ./venv/bin/python ap_dung.py "<lựa chọn>" && ./venv/bin/python trang.py && ./venv/bin/python ../../giong-chu-cai/tao-tai-len.py
  rồi (khi user cho phép) deploy learn/voice*.js + chạy tai-len.sh. Mã đã commit ở daiduong; đưa sang main bằng cherry-pick riêng commit đó.
- Deploy: Tin học 4 bài (tinhoc-va), trang Mới (trang-moi), phụ đề Titanic + Vũ Trụ (phu-de-tran-man), 4 khu động vật (daiduong; trước đó đẩy giọng ke/ Rừng Xanh lên R2).
- Duyệt Rubik Học v2. Nghe âm thanh Tin học bằng tai.

## Xong đêm nay (đã commit trên máy)
A4 + B2 3D đợt 2 (daiduong) · Sổ b03 + b20 (tinhoc-va) · S5 Titanic dcfca79b · Phim Lòng Đất 40 loài + Xem thêm (daiduong, 04:36) · Phim Bầu Trời 39 loài + Xem thêm (daiduong, 02:45) · Phim Rừng Xanh + Xem thêm f4ec9fb8 · B1: 4 loài khỉ/voọc có 3D, sửa toco/vẹt/đom đóm (id agent a20724e0edcfe3964, nối lại được cho B2/B3) · Tin học b03 7238b87a · sổ b05 7c18cf63 · sổ b20 + b09 (tinhoc-va, sau 7238b87a) · phụ đề Titanic 5f5bb19b
