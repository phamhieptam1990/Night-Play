> **PHIÊN MỚI: đọc [START-LAI.md](START-LAI.md), KHÔNG đọc tệp này. Tệp này chỉ còn là nhật ký.**

# STATE: Đại Dương điện ảnh (đọc tệp này ĐẦU TIÊN khi làm tiếp)

Cập nhật 2026-12-24. Nhánh `daiduong`. Đã commit mốc trên máy, chưa push.
**Cấm:** commit/push/deploy khi user chưa duyệt; `git stash/reset/checkout/restore/clean`; đổi nhánh khi còn thay đổi.

## ĐIỂM TIẾP TỤC (24/12, phiên mới; user: "làm theo plan đừng hỏi lại")
**User 24/12 (mới nhất):** Opus là NGƯỜI DUYỆT CUỐI, làm hết việc tồn theo plan, không chờ user xem từng bước (trang Mới M3–M5, Tin học V2+, chạm con vật C3+ làm tiếp luôn sau khi Opus duyệt).
- [x] (xong 24/12, 1 GB → 19 GB; chờ user khởi động lại máy rồi mới giao đợt mới) DỌN Ổ ĐĨA (user duyệt 24/12): khi 5 agent đang chạy (N+M giọng, Tin học, Bầu Trời, Lòng Đất, trang Mới) xong HẾT thì xoá một lượt trong thư mục tạm của máy (getconf DARWIN_USER_TEMP_DIR): puppeteer_dev_chrome_profile*, moi-dist-*, *-fb-frames; bỏ qua thư mục đang có tiến trình dùng (lsof). KHÔNG xoá thứ khác. Xong nhắc user khởi động lại máy để trả swap ~22 GB, TRƯỚC khi giao đợt agent mới.
- **PHIÊN MỚI, user nói "làm tiếp": làm ngay ĐỢT KẾ bên dưới, không hỏi lại.** Đồ đã chép khỏi thư mục tạm: /Users/lap60775/a4b/luu-phien-24-12/ (nhac/ 5 bài gốc, anh/ bảng ảnh đã duyệt, giong/nghe-lai.html, cong-cu/node_modules = NODE_PATH cho puppeteer-core). Đường dẫn scratchpad 221197755476 và 513309733242 trong tài liệu cũ: dùng thư mục này thay.
  Nhánh chưa deploy: trang-moi d5dadaa5 (trang Mới M3–M5, đã hỏi user, chờ trả lời), tinhoc-va (luot b05+b20, noindex), daiduong (4 trang động vật, CHỈ deploy khi user nói). Worktree game-deploy = nhánh main để gộp + push.
- **CHẠY LẠI ÍT QUOTA (user 24/12):** mỗi việc có một tệp mốc, đầu tệp là khối "LÀM TIẾP TỪ ĐÂY". Phiên mới chỉ đọc mục này + khối đó của việc dở, rồi giao agent Sonnet mới với brief ngắn "đọc khối LÀM TIẾP TỪ ĐÂY trong <tệp mốc>, làm tiếp mục chưa tích".
  | Việc | Thư mục | Tệp mốc |
  |---|---|---|
  | G Đại Dương nhạc, bé, phụ đề | game (daiduong) | docs/state-dai-duong/G.md |
  | R1b Rừng Xanh | game (daiduong) | docs/state-3-khu/RX.md |
  | Tin học sửa sót + b09 | game-tinhoc (tinhoc-va) | docs/STATE-TINHOC-V3.md |
  | PD phụ đề Titanic + Vũ Trụ | game-titanic (phu-de-tran-man) | docs/STATE-PHU-DE-TRAN-MAN.md |
- **TRẠNG THÁI 24/12 14:30:** máy đã khởi động lại; puppeteer cài bền ở luu-phien-24-12/cong-cu/node_modules; bật server: `sh /Users/lap60775/a4b/luu-phien-24-12/cong-cu/server.sh`. ĐANG GIAO: G (mốc docs/state-dai-duong/G.md), R1b (docs/state-3-khu/RX.md; T1b, D1b đã xong + commit), Tin học sửa sót + b09 (game-tinhoc/docs/STATE-TINHOC-V3.md). ĐANG CHẠY thêm (user cho phép agent thứ 4): **PD Titanic + Vũ Trụ phụ đề không hộp đen, cảnh tràn màn (user 24/12; worktree game-titanic, nhánh phu-de-tran-man tách từ main; mốc docs/STATE-PHU-DE-TRAN-MAN.md ở đó)**. Hàng đợi: Rubik Học v2 (docs/PLAN-RUBIK-HOC-V2.md, CHỜ USER DUYỆT), Q0, b03.
- **CẬP NHẬT 24/12 16:20:** G Đại Dương XONG, Opus duyệt ảnh + kiểm lại (check-sound, check-data, check-cine-subs vi/en: 0 lỗi), đã commit trên máy. Khi deploy: đẩy mp3 kid-* lên R2, thử iPhone/iPad thật, nghe nhạc bằng tai. ĐANG CHẠY: R1b, Tin học cổng cuối (b05/b20/b09), PD Titanic + Vũ Trụ. Có chỗ trống thì giao Q0 (kèm: cho check-cine-subs.js chia phần chạy song song, hiện mất hơn 6 phút).
- **START LẠI (user rời máy 17:00 24/12):** chỉ đọc dòng này + khối "LÀM TIẾP TỪ ĐÂY" của 3 tệp mốc trong bảng trên (R1b, Tin học, PD; G đã xong). Việc nào ghi xong: Opus xem ảnh ở luu-phien-24-12/anh/ (r1b-*, th-*, pd-*) rồi commit trên nhánh của nó. Việc nào dở: giao 1 agent Sonnet mới, brief "đọc khối LÀM TIẾP TỪ ĐÂY, làm mục chưa tích". Hết ba việc mới giao Q0. Không push/deploy.
  - R1b: xong, Opus duyệt, commit trên daiduong; còn E1–E3 ở đầu RX.md (E1 là lỗi engine chung).
  - PD: phần chính xong, commit trên phu-de-tran-man; còn 3 sửa nhỏ S1–S3 trong tệp mốc PD.
- **CẬP NHẬT 24/12 tối (mới nhất, thay danh sách ở trên):** Tin học b05/b20/b09 xong, commit tinhoc-va; kế hoạch 34 bài docs/PLAN-TINHOC-V3-34-BAI.md (game-tinhoc) Opus duyệt. ĐANG CHẠY 4 agent Sonnet: Q0 (docs/state-dai-duong/Q0.md), sửa sót S1–S3 (mốc PD) + E2–E3 (RX.md), Tin học b03 (docs/STATE-TINHOC-V3.md), trình chạy Python core/py*.js (docs/STATE-TINHOC-PY.md). KẾ: sửa b23 + b28 bài gốc (sai kiến thức, xem kế hoạch 34 bài mục 6); user ĐÃ DUYỆT kiểu chơi qua ảnh (chưa cho deploy); đang dựng lại hình b09 3D (docs/STATE-TINHOC-B09-3D.md); trình chạy Python xong (13b60809); b03 xong thì làm đợt 0 rồi đợt 1 của kế hoạch 34 bài; sau Q0: phim từng loài 3 khu.
- **USER ĐI NOEL (tối 24/12): "bạn tự quyết để làm cho xong".** Opus tự duyệt mẫu sổ tay và mọi thiết kế, không chờ user; commit trên máy từng việc đạt. KHÔNG push/deploy (user chưa cho).
  Quota reset 21:00 ngày 24/12 (user báo): sau giờ đó nối lại agent bị dừng.
  ĐANG CHẠY 5 agent: Q0 | sửa sót S1–S3, E2–E3 | Tin học b03 | b09 3D (docs/STATE-TINHOC-B09-3D.md) | sổ tay mới b05 (docs/STATE-TINHOC-SOTAY.md). Mọi bài Tin học phải có âm thanh.
  19:00 Opus DUYỆT HƯỚNG mẫu sổ tay mới (anh/sotay-moi-mau.jpg), đã giao agent mới sửa 8 điểm + làm trọn b05 (cùng tệp mốc STATE-TINHOC-SOTAY.md). b05 trong cây CHƯA commit, chưa đủ trang.
  19:50 b09 3D XONG, Opus duyệt + kiểm lại, commit tinhoc-va. b03 đủ 8 trạm, đang sửa bố cục màn ngang + cổng cuối. Còn chạy: b03, sổ b05, Q0, sửa sót S/E.
  20:03 Q0 XONG (31053797), S1–S3 + E2–E3 xong, commit. ĐANG CHẠY: b03 màn ngang | sổ b05 | R2 phim Rừng Xanh (mốc RX.md, kèm lỗi chọn Voi mà cảnh hiện tê tê) | S4 Titanic nhỏ (haiku). KẾ khi có chỗ: T2 Bầu Trời, D2 Lòng Đất (cùng brief R2, đổi chất phim); b05 sổ xong → áp b20, b09, b03 → đợt 0.
  20:30 S4 Titanic commit (5f5bb19b), còn S5 (nhãn che nút ở rov 568x320, mốc PD). Sổ b05 Opus duyệt ảnh, kiểm đạt, đã commit tinhoc-va. ĐANG CHẠY 4 agent: b03 | R2 Rừng Xanh (RX.md) | sổ b20 rồi b09 (STATE-TINHOC-SOTAY.md) | T2 Bầu Trời (BT.md). KẾ: D2 Lòng Đất, S5, sổ b03, đợt 0.
  21:05 Hết quota lúc ~20:35, đã nối lại cả 4 agent (b03 | R2 | sổ b20→b09 | T2). Sổ b05 commit 7c18cf63. KẾ khi có chỗ: D2, S5, sổ b03, đợt 0.
  21:55 b03 Opus duyệt + chạy lại 2 cỡ, commit tinhoc-va (sổ b03 còn kiểu cũ). ĐANG CHẠY: R2 | sổ b20→b09 | T2 | D2 Lòng Đất (LD.md). KẾ: S5 Titanic, sổ b03 (sau khi sổ b09 xong), đợt 0.
  22:05 User đã quay lại, việc ưu tiên: sinh lại mp3 bảng chữ cái Tiếng Việt Học Vui (mốc docs/STATE-HOCVUI-GIONG-CHU-CAI.md; user nghe duyệt rồi mới tải R2). D2 Lòng Đất TẠM DỪNG lúc mới bắt đầu (nối lại agent a1296ca1621d96dbb khi có chỗ). Còn chạy: R2 | sổ b20→b09 | T2.
  22:20 User xin cập nhật sự kiện Vũ Trụ (siêu trăng tối nay): worktree ../game-sukien, nhánh vu-tru-su-kien tách từ main, mốc docs/STATE-VUTRU-SU-KIEN.md ở đó. Làm trước việc khác; xong thì hỏi user deploy.
  22:35 User yêu cầu: loài chưa có 3D vào mục "Xem thêm" + tìm lại 3D kỹ hơn, không có thì dựng: docs/PLAN-LOAI-CHUA-CO-3D.md. A1 giao R2, A2 giao T2; B1 giao agent mới NGAY khi có một chỗ trống (ưu tiên hơn D2, S5, đợt 0).
  22:55 User chê màn Hệ Mặt Trời chưa điện ảnh: worktree ../game-hemattroi, nhánh vu-tru-dien-anh (từ main), mốc docs/STATE-VUTRU-HE-MAT-TROI.md ở đó. T2 Bầu Trời TẠM DỪNG (nối lại agent acf85390ea024abca). Khi có chỗ: T2, B1 tìm 3D, D2.
  23:10 R2 + A1 "Xem thêm" XONG, Opus kiểm lại 9/45 loài + ảnh, commit. Giao B1 tìm 3D nhóm Việt Nam (mốc docs/STATE-TIM-3D.md) kèm sửa tu-căng, vẹt đỏ, đom đóm. Trước deploy Rừng Xanh: đẩy giọng ke/ lên R2. ĐANG CHẠY: giọng chữ cái | sổ b20-b09 | siêu trăng | Hệ Mặt Trời | B1. TẠM DỪNG: T2, D2 (phần dở nằm trong cây, chưa commit).
  23:35 USER (đi ngủ): quota kế reset 02:00 sáng 25/12, "chạy lại làm cho done hết những việc tồn đọng, hi vọng sáng mai mình thấy kết quả". Đã hẹn 02:04.
  Siêu trăng (../game-sukien) XONG, Opus duyệt ảnh, đang chạy lại kiểm rồi commit; CHỜ user nói deploy. Sổ b20 (anh/sotay-b20-du.jpg) Opus duyệt ảnh, chờ agent báo cổng rồi commit.
  THỨ TỰ KẾ khi có chỗ: T2 Bầu Trời (nối acf85390ea024abca, phim 14 loài 3D + "Xem thêm") → D2 Lòng Đất (nối a1296ca1621d96dbb, + "Xem thêm") → sổ b03 → S5 Titanic → A4 "Xem thêm" Đại Dương → B2, B3 tìm 3D → Tin học đợt 0 → đợt 1.
  Máy quá tải thì Chrome không mở nổi (phép kiểm in lỗi launch hoặc in rỗng): KHÔNG coi là đạt, chạy lại riêng. Giữ ≤ 4 agent dùng Chrome.
  THỨ TỰ KẾ (tối đa 3–4 agent dùng Chrome cùng lúc): duyệt mẫu sổ → làm trọn sổ b05 → áp cho b20, b09, b03 → đợt 0 (rút code/py/story/kit vào core) → đợt 1 (b19 b17 b21 | b11 b08 b10 | b04 b06 b01) → đợt 2–4. Song song: Q0 xong → phim từng loài Rừng Xanh, Bầu Trời, Lòng Đất.
- **ĐỢT KẾ (giao tối đa 3 agent cùng lúc, sau khi máy khởi động lại; bật lại server 8123: `(cd landing && python3 -m http.server 8123 --bind 127.0.0.1)`, 8124 ở game-tinhoc):**
  1. Đại Dương: G nhạc 5 bài + 3 thanh + chế độ bé + hải quỳ, rồi Q0 tách bộ phim chung (1 agent, tuần tự).
  2. T1b Bầu Trời + D1b Lòng Đất + R1b Rừng Xanh (docs/PLAN-3-KHU-DIEN-ANH.md; mỗi khu 1 agent).
  3. Tin học: sửa sót b05/b20, b09 kiểu truyện, b03 (game-tinhoc/docs/STATE-TINHOC-V3.md).
  4. Sau Q0: R2/T2/D2 phim từng loài.
- [x] Titanic + vá Tin học 10 đã deploy v1074 (main 1be4bf69).
- [x] Nhạc nền đã chốt: Overheat mặc định, Carefree cho bé, 5 bài chọn trong Cài đặt. Việc G giao SAU agent I.
- [x] Trang Mới M1+M2 đã deploy v1075 (main e95e3657); M3–M5 xong, Opus duyệt, commit trên trang-moi, CHƯA deploy (chờ user nói).
- [x] I. Chạm con vật C0–C2: Opus duyệt ảnh; đã commit cùng N+M.
- [ ] Việc kế cho Đại Dương sau N+M: hải quỳ cá hề trông như cỏ khô (làm lại; trong phim cũng cần hải quỳ); 43 lệnh vẽ ở cá quỷ đen; G nhạc + chế độ bé; Q0 tách bộ phim chung.
- [ ] T1 Bầu Trời xong bản đầu, còn T1b; D1 Lòng Đất xong bản đầu, còn D1b (mốc docs/state-3-khu/BT.md, LD.md). R1b rà con vật Rừng Xanh: chưa giao.
- [x] R1 cảnh Rừng Xanh xong, commit. Tin học V1 b05 đã duyệt, commit 127c59fb (tinhoc-va); xong b05 + sổ tay + b20, commit d756a20b; kế: sửa sót rồi b09 kiểu truyện, b03 (mốc game-tinhoc/docs/STATE-TINHOC-V3.md).
- [ ] 3 khu điện ảnh: docs/PLAN-3-KHU-DIEN-ANH.md (Q0 sau agent I; R1/T1/D1 look+env giao ngay khi có chỗ trống agent).
Mốc sạch: commit `b51684e9` trên máy ở `daiduong` (KHÔNG push). 3 agent Sonnet đang chạy:
- [ ] H. Trang Mới v2 M1+M2 (user duyệt): worktree /Users/lap60775/a4b/game-moi, mốc docs/STATE-TRANG-MOI.md ở đó; xong M2 cho USER XEM rồi mới M3–M5.
- [ ] A3. Tin học V1: T1 BỊ USER BÁC (khung viền, như bài thi), lưu ở nhánh luu-tinhoc-t1; bản vá T0 sạch ở 335ab477. Hướng mới docs/PLAN-TINHOC-V3-CHOI-DE-HIEU.md, đang dựng b05 "Căn nhà mất điện"; worktree game-tinhoc, mốc docs/STATE-TINHOC-V3.md ở đó.
- [x] (commit trên nhánh tinhoc-va, CHƯA deploy, chờ user bảo) A. Vá Tin học T0: worktree `/Users/lap60775/a4b/game-tinhoc`, nhánh `tinhoc-va` tách từ main. Mốc: `/Users/lap60775/a4b/game-tinhoc/docs/STATE-TINHOC-VA.md`.
- [x] B. Đại Dương §8 mục 1-6: xong, Opus đã xem ảnh, đã commit.
- [x] (xong, Opus xem ảnh, commit) B2. Sửa sót (cánh cụt hoàng đế, 2 mô hình cá ốc thiếu, bụi rạn, desktop + màn ngang): mốc docs/state-dai-duong/P6.md.
- [x] B2 việc 7 (user 24/12): tiêu đề điện ảnh CHỈ hiện lúc giới thiệu loài; tan hẳn rồi mới kể, khi kể chỉ còn phụ đề (dòng chính + dòng dịch kiểu Vũ Trụ), khối thông tin dời vào thẻ ⓘ. Áp cho cả đổi vùng.
- [x] B2 việc 8 (user báo): phụ đề trễ hơn giọng → dùng mốc câu thật (audio/<lang>/manifest.json, scripts/shared/do-moc-cau.py), không chia theo số chữ; lệch cho phép -0,2..+0,05 s. Titanic làm cùng cách ở worktree game-titanic.
- [x] (Opus đã xem ảnh, commit) F. Thẻ loài (user 24/12): ✕ cố định góc trên thay nút "Đóng thẻ" giữa nội dung; Nguồn gập lại, bấm mới hiện; bố cục gọn. Mốc docs/state-dai-duong/THE.md.
- [ ] I. Chạm con vật thì phản ứng (user đồng ý 24/12): docs/PLAN-CHAM-CON-VAT.md; ĐANG LÀM C0–C2 (6 loài), mốc docs/state-dai-duong/CHAM.md; xong cho user thử.
- [x] K. Nút Home hình ngôi nhà cho 4 trang động vật: xong, commit.
- [x] N+M. XONG 24/12 (chưa nghe bằng tai; khi deploy PHẢI đẩy R2 cùng lúc vì mp3 cũ Đại Dương đổi lời giữ tên): đưa lời đã chốt vào narration, sinh giọng ke + nhe, mốc docs/state-dai-duong/GIONG.md. Gắn landing/giong-ke/ (nhánh giong-ke) + phụ đề khớp mốc vào Rừng Xanh, Bầu Trời, Lòng Đất, Đại Dương.
- [x] (USER CHỐT LỜI 24/12) L. Nháp lời kể cho loài còn thiếu (Đại Dương 25, Rừng Xanh 18, Bầu Trời 3; Lòng Đất đủ): docs/state-dai-duong/LOI-KE-THEM.md. User duyệt lời → build-narration → sinh giọng ke (và nhe).
- [x] (XONG, commit) G. Âm thanh êm + chế độ bé (user duyệt 24/12): docs/PLAN-DAI-DUONG-AM-THANH-BE.md. N1 đã có 5 bản, CHỜ USER CHỌN (docs/state-dai-duong/NHAC.md); phần còn lại SAU B2.
- [x] (USER CHỐT LỜI 24/12; Opus đã sửa 2 dữ kiện sai: đốm ngực cánh cụt, mắt mực) D. Nháp lời kể mới Đại Dương: docs/state-dai-duong/LOI-KE-MOI.md (chỉ nháp, chờ user duyệt).
- [x] (user đã chốt giọng; đang sinh hàng loạt + làm UI Titanic) C. Giọng kể G0: `scripts/shared/gen-giong-ke.py`, clip thử ở scratchpad phiên 221197755476 `giong/`. Mốc: docs/state-dai-duong/GIONG.md.
**Start lại:** chỉ đọc mục này + tệp mốc của việc chưa tích; agent cũ mất thì giao 1 agent Sonnet mới cho mỗi việc dở ("đọc tệp mốc, làm tiếp mục chưa tích"), không làm lại mục đã tích.
Sau đó: Opus duyệt ảnh + diff, commit trên máy; Tin học T1 (3 bài mẫu b03, b05, b20) trong worktree game-tinhoc; user nghe giọng rồi mới sinh hàng loạt. Push/deploy chỉ khi user bảo.

## Bối cảnh trong 5 dòng
- User: 4 thế giới bị phiên trước push khi chưa duyệt, nên main đã revert và deploy v1072. Bản gốc ở `daiduong`.
- User: "cần điện ảnh mà nhìn giống đồ chơi trẻ con" → nâng cấp Đại Dương.
- User: bấm từng loài phải quay phim loài đó + giới thiệu, ở lại tới khi user muốn "Về đại dương".
- User: lúc loài xuất hiện phải có góc máy xoay khám phá quanh nó (360°).
- User: đủ theme Sáng/Tối/Kính mờ (`glass`, chuẩn như rubik/titanic/trang chủ), chỉ đổi giao diện, cảnh 3D giữ nguyên. Đã giao P3a.
- User (24/12): khi kể chuyện chỉ hiện phụ đề, không tiêu đề, không khối thông tin.
- User: tiêu đề phải là tiêu đề điện ảnh (thẻ tên lớn, chữ hoa mảnh giãn rộng, hiện trong cú xoay rồi tan; cùng hệ cho mở trang và đổi vùng). Đã giao P3a, làm sau theme.
- Thiết kế đầy đủ: docs/PLAN-DAI-DUONG-DIEN-ANH.md (chỉ đọc mục cần: §3 luật hình, §4 ngân sách, §6 phim loài).

## Tiến độ
| Pha | Trạng thái | Tệp |
|---|---|---|
| P1 Look | xong bản đầu, Opus đã xem ảnh | `js/look/`, `dd-light.js`, `dd-scene.js` |
| P2 Env | xong bản đầu, Opus đã xem ảnh | `js/env/`, `env/`, `scripts/daiduong/{build-env,env-*}.js` |
| P3a Phim từng loài + theme + tiêu đề | VÒNG CUỐI: cá ốc hỏng (dựng lại), applyLook, linh vật nhỏ/giao diện tự mờ, chạy lại mọi kiểm. Mốc: docs/state-dai-duong/P3a.md | `js/cine/`, `css/dd-cine.css`, `dd-ui/narration/card-extra.js`, `models/` |
| P3b Dàn sinh vật cảnh chung | xong bản đầu, Opus đã xem ảnh: vùng nông đạt, dưới 600 m chưa | `js/life/`, `dd-crowd/lanes/whale/fallback.js` |
| P4 Tinh chỉnh vùng sâu (look/env/life) | xong, Opus đã xem ảnh: đạt | danh sách dưới |

## Việc P4 (gom 1 agent, 1 lượt)
- [x] Rạn mobile thưa, nhiều cát trống → dày hơn, giữ env ≤75k tam giác.
- [x] Vùng sâu ngả nâu, mép nón đèn gắt; ống khói như khung dây; 600 m trống; sứa, dumbo, mực ma cà rồng, cánh cụt trơn như nhựa.
- [x] Đá/củ mangan gần máy quay và ống khói vùng sâu còn thô; san hô gần hơi thô.
- [x] Tổng mobile: đỉnh 124k tam giác, ≤39 lệnh vẽ; desktop ≤320k (agent đo 24/12).
- [ ] Linh vật và nhãn vùng không đè cảnh; ghi công `env/credits.json` hiện trên trang (CC BY bắt buộc).
- [ ] Opus xem ảnh 5 vùng × desk/mobile + bảng ảnh 40 loài (cú xoay 0/25/50/75%).
- [ ] Cổng docs/MOBILE-AGENT-GATE.md mục D (sáng/tối, fs1+fs4).
- [ ] Bump sw.js (trên v1073; main đã có thêm bản Quốc ca Vũ Trụ bdf7b1a1, hai tệp vt-ui-anthem trong cây daiduong giống hệt bản đó) chỉ khi user cho deploy; phải thử iPhone thật.

## Làm tiếp ít quota
1. Đọc tệp này + tệp mốc của pha dở. Xem `git status --short`. KHÔNG đọc lại cả plan, transcript, hay mọi tệp js.
2. Agent phiên cũ không còn thì giao 1 agent Sonnet MỚI cho mỗi pha dở, brief ngắn: "đọc STATE + tệp mốc, làm tiếp mục chưa tích". Tối đa 1–2 agent cùng lúc.
3. Không làm lại mục đã tích; chỉ chụp ảnh phần vừa đổi, ghép 1 bảng ảnh thay vì mở từng ảnh.
4. Server: `(cd landing && python3 -m http.server 8123)`. Chụp: `scripts/daiduong/shot.js` (cách dùng ở đầu tệp); tìm puppeteer-core: `ls -d /private/tmp/claude-501/s/*/scratchpad/node_modules/puppeteer-core`, mất thì `npm i puppeteer-core` trong scratchpad.
5. Kiểm: `?debug=1`, `window.__kp.bar.set(m)`, `window.__ddStats`, `window.__cine.open(id)/shot(i,k)/close()`.

## GHI CHÚ KIỂM 24/12 (chỉ báo, CHƯA sửa, chờ user)
- Giọng: Vũ Trụ (user thấy tự nhiên) = vi Mỹ Duyên (đọc truyện), en bm_george 0.93, đọc từng câu + nghỉ 0,32 s giữa đoạn, mp3 48k, 65 từ/clip, 24 từ/câu. Titanic/Đại Dương (giống review) = vi Trúc Ly (tu_nhien), en af_sarah, 32k, 21–37 từ/clip, 13 từ/câu. Cũng Trúc Ly: rungxanh, bautroi, longdat.
- Tin học 10: (1) widgets/truth.js:55 gắn `sel` thay vì `sel.el` → "[object Object]", không đổi được dạng, b05 kẹt ở nhiệm vụ 4/9; (2) th-play.js onEvent không nhớ việc đã làm ở tab chơi trước → làm xong rồi vẫn không qua (đã thử b03, phải bấm "Nối lại"); sortmatch/quiz-pick không có nút làm lại, 30 nhiệm vụ/16 bài có nguy cơ; (3) bong bóng .say che nút phím ở b31-t2, b30-t2, b13-t0, b01-t2, b04-t2; (4) nút đang chọn chữ tối nền tối b01-t0, b04-t2, b13-t1; (5) sweep-tinhoc.js không bắt được các lỗi này.
