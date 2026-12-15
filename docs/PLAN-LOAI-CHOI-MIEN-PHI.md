# Kế hoạch: mở MIỄN PHÍ "loại chơi" ở mọi game, Night Pass chỉ còn khoá GIAO DIỆN

Ngày lập: 2026-12-15. Giai đoạn 1 = điều tra + kế hoạch (chưa sửa mã).
Yêu cầu chủ site: loại chơi (play type 1–3, `#play.dataset.ty`, ô loại chơi trên màn chọn) mở cho mọi người ở Pop Play + Night Play. Night Pass chỉ cần khi chọn GIAO DIỆN (skin). Font, nền gradient, hiệu ứng, huy hiệu 👑, dùng thử NPTrial… GIỮ NGUYÊN.

## 1. Cơ chế hiện tại (đã đọc mã)

- Mã game free tự chứa LUẬT của mọi loại chơi: ở game sinh tự động, `types:[[emoji,vi,en]…]` + hàm `newGame(seed,mode,t,…)` nằm trong `scripts/cozygame/specs/<id>.js` (ví dụ `xay-cau-tre.js:6`, dùng `D.t` ở dòng 122…). Cả 30 spec đều có đúng 4 loại (0 free, 1–3 bị khoá).
- Chỉ có MỘT CỜ khoá ở trình duyệt: `PF.types = TYPES.map((_,i)=>i===0)` (`scripts/cozygame/tpl.html:147`), `tLocked=t=>!PF.types[t]` (`tpl.html:149`).
- Mã Pro `server/pro/<id>.js` của 30 game sinh tự động chỉ đụng 3 thứ: `PF.skins` (giao diện), `PF.types=[true,true,true,true]` (dòng 7–8, MỞ CỜ), `PF.pro` (đã đo bằng grep toàn bộ). Vậy loại chơi KHÔNG phụ thuộc mã Pro, chỉ phụ thuộc cờ.
- Nơi cờ được dùng trong `tpl.html`: `renderTypes` (167: thêm class `lock`, bấm ô khoá = `openPay`), `begin` (173: `if(tLocked(t))t=0`), `openCh/chGo` (202, 204: thách đấu loại khoá = dùng thử), `openPay` (212) + `pwTrial` (214: dùng thử ép `t=f.t>0?f.t:1`), `PF.lockPro` (227: đặt lại `PF.types` về khoá, `if(tLocked(TY))TY=0`), các `PF.lockPro()` sau ván dùng thử (190–193).
- Giao diện ô loại: `shared/typeui.css:6-12` (`.ty:not(:first-child)::before` = 👑 góc trái; `.ty.lock` nét đứt + nền sọc; `.ty.lock::after` = 🔒; `#play.pro .ty.on` quầng sáng). CSS riêng trong `tpl.html:37-38` (`.ty.lock{opacity:.8}`, `::after` 🔒). Không có JS nào khác vẽ khoá loại chơi (`lockhint.js` chỉ là gợi ý giữ 3 giây của nút khoá phụ huynh, KHÔNG liên quan; `bridge.js`, `resume.js` không đụng loại chơi).
- Khoá phía server: `server/app.js:933-1062` các route `GET /api/pro/<id>.js` (kiểm token qua `authPass`, vé chơi hộ `authHelper`, dùng thử `?trial=1` 1 lần/ngày/IP) rồi trả `require("./pro/<id>").source({trial})`; 30 game Cozy sinh tự động đi qua bảng `PRO_MODS` (`app.js:1077+`, require literal cho Netlify). Server KHÔNG kiểm "loại chơi" ở đâu cả (chấm điểm/thách đấu `NEW_GAMES`/`COZY_NEW` ở `app.js:786-822` chỉ kiểm điểm tối đa theo loại), nên không cần sửa server cho phần loại chơi.
- Bảng sự thật công khai: `docs/FREE-VS-NIGHTPASS.md` (mục 2 dòng "Loại chơi (types)", mục 3.1 từng game).

## 2. Có cần tách mã Pro không? Kết luận theo nhóm

Không cần thêm chế độ "free" cho `/api/pro/<id>.js`. Với phần lớn game chỉ cần chuyển cờ/cấu hình loại chơi vào MÃ FREE (trang game), vì đây là hằng số, không lộ giao diện trả phí. Mã giao diện (`PF.skins`, css, vẽ nền, nhân vật…) vẫn chỉ giao qua `/api/pro/<id>.js`. Dòng `PF.types=[true…]` còn trong mã Pro vô hại (có thể xoá sau).

| Nhóm | Số game | Loại chơi đang khoá bằng | Mức độ |
|---|---|---|---|
| (a) Cozy sinh tự động | 30 | cờ `PF.types` (tpl) | DỄ: sửa `tpl.html` + `gen.js all` |
| (b1) Cozy viết tay, chỉ là cờ | Đường Ray (`duong-ray`: cờ `PF.types` dòng 141), Mê Cung Truyền Tay (`me-cung-truyen-tay`: cờ `PF.ok[]` dòng 155, pro dòng 8) | cờ | DỄ |
| (b2) Cozy viết tay, cấu hình loại nằm trong Pro | Gà Mẹ Bắn Trứng (`ga-me-ban-trung`: `PF.modeCfg[1..4]` ở `server/pro/ga-me-ban-trung.js:8-11`, tpl khoá `modeCfg` dòng 152), Chở Hàng Kiểu Việt (`cho-hang-kieu-viet`: `PF.modeCfg[1..3]` + `PF.cargoTet` hàng Tết, pro dòng 8-11) | dữ liệu cấu hình thật | VỪA: chép cấu hình (vài dòng) + `cargoTet` từ pro sang trang game free; xoá khỏi pro |
| (b3) Cozy viết tay, loại gắn với nội dung phức tạp | Xe Cà Phê (`xe-ca-phe`: Giờ cao điểm + Quán đêm; Pro cấp `PF.types`, `recPro` công thức, `ingPro` nguyên liệu, `evPro` sự kiện, `limits` nâng cấp; tpl 202-204), Đổi Đời 2048 (`doi-doi-2048`: 3 loại = bộ thang ô `PF.lad/hue/ranks` ở pro:8-15, vừa là loại vừa là "giao diện ô"), Bạn Có Hiểu Tôi Không? (`ban-co-hieu-toi`: 3 gói câu hỏi Cặp đôi/Công ty/Gia đình = `PF.packs[1..3]` ở pro:9-60, 108 dòng nội dung; cờ `tLocked=!PF.packs` dòng 235), Đập Deadline (`dap-deadline`: `DD.modes/diffs/grids/packs` do `server/pro/dap-deadline.js` 289 dòng đăng ký; Vô tận, Thử thách ngày, Boss, Dễ/Khó, bàn 4–6, gói) | nội dung + luật | KHÓ/CẦN QUYẾT (xem mục 6) |
| (b4) Không có loại chơi bị khoá | Cánh Nhỏ (`cozy-wings`: `PF.types.*` ở chính trang game, chỉ skin khoá), Đoán Giá Chợ Việt (`gia-cho-viet`), Sếp Ơi Em Xin Nghỉ (`xin-nghi`: 4 sếp = skin + câu trả lời riêng) | không | KHÔNG SỬA (chỉ kiểm) |
| (c) Pop Play | 20 | Đã MIỄN PHÍ hoàn toàn: mã Pro của cả 20 game chỉ đăng ký giao diện (grep `PF.types|modes|packs` = 0 ở `server/pro/*.js` của Pop; hai game có `PF.types` trong trang game là CẤU TRÚC trò chơi của `pop-fly`, không khoá); `FREE-VS-NIGHTPASS.md` mục 3.2 xác nhận "MỌI loại chơi và MỌI cấp đều miễn phí" | KHÔNG SỬA mã; chỉ rà chữ |

Tổng: 30 + 11 viết tay Cozy = 41 thư mục `cozyplay/games`; 20 Pop.

Lưu ý tách "loại chơi" khỏi "giao diện": nơi loại gắn với dữ liệu vẽ (nhóm b3 Đổi Đời 2048) cần chủ site quyết định ranh giới (mục 6).

## 3. Mẫu sửa chung

Nhóm (a) `scripts/cozygame/tpl.html`:
1. Dòng 147: `types:TYPES.map(()=>true)` (hoặc bỏ `PF.types`, đổi `tLocked=t=>false`; giữ hàm để bớt đụng mã).
2. Dòng 227 `PF.lockPro`: bỏ `PF.types=TYPES.map(...)`, bỏ `if(tLocked(TY))TY=0` (giữ nếu `tLocked` còn tồn tại).
3. Dòng 167 `renderTypes`: bỏ class `lock` + `openPay` khi bấm (`e.onclick=()=>{TY=i;LS.set(...);renderHome()}`).
4. Dòng 173 `begin`: bỏ `if(tLocked(t))t=0` (an toàn, giữ cũng được).
5. Dòng 202 `openCh` + 204 `chGo`: bỏ nhánh "thách đấu loại khoá = dùng thử" (mọi thách đấu vào thẳng; `chL` thành thừa).
6. Dòng 212/214 `openPay`/`pwTrial`: dùng thử giờ chỉ để thử GIAO DIỆN: đổi `const t=f.t>0?f.t:1;TY=t` thành giữ loại hiện tại (`TY`), `payFor.t` bỏ.
7. Dòng 37-38 + `shared/typeui.css:6,11-12` (`.ty:not(:first-child)::before` 👑, `.ty.lock`, `.ty.lock::after` 🔒): xoá 👑/🔒 ở ô loại chơi (👑 ở ô loại không còn nghĩa). `#play.pro .ty.on{animation}` giữ (hiệu ứng skin).
8. `scripts/cozygame/gen.js` i18n `lockP` (vi dòng ~9, en ~14): đổi câu thành "Giao diện này dành cho Night Pass. Dùng thử 1 ván mỗi ngày hoặc mở khoá tất cả." (bỏ chữ "Loại chơi"); `chL` (thách đấu dùng loại Night Pass) thành thừa, có thể xoá.
9. Chạy `node scripts/cozygame/gen.js all` (sinh lại 30 `cozyplay/games/<id>/index.html`, không sửa tay).
10. (Dọn, không bắt buộc ngay) xoá dòng `PF.types = [true…]` trong 30 `server/pro/<id>.js`; nếu xoá thì `tpl.html` PHẢI đã bỏ phụ thuộc trước, nếu không game cũ cache còn mã cũ… (xem rủi ro cache).

Nhóm (b1): `duong-ray/index.html:141,143,300,225,275` và `me-cung-truyen-tay/index.html:155,157,273,280-281,289,402`: cùng mẫu bước 1–7 (cờ `PF.types`/`PF.ok` khởi tạo = true).

Nhóm (b2): `ga-me-ban-trung` (dòng 148 `modeCfg:[{…},null,null,null,null]`, 152, 393 `lockPro` đặt `modeCfg[t]=null` cho t=1..4) và `cho-hang-kieu-viet` (155, 159, 374): chép cấu hình `modeCfg[1..n]` (+ `cargoTet` cho Chở Hàng) vào `PF` khởi tạo của trang game; `lockPro` không còn null hoá; xoá các dòng tương ứng ở `server/pro/*.js` (hoặc để, ghi đè giống nhau).

## 4. Chỗ khác nhắc "cần Night Pass để chọn loại chơi / mở thêm chế độ" (cần rà chữ)

Nội dung công khai (sửa chữ, KHÔNG bắt buộc đổi mã):
- `subscribe.html:356-382` (vi/en): `sub:"Mở thêm chế độ, …"`, `f1b:"Tất cả, mở thêm chế độ"`, `f5/f5a/f5b` "Chế độ & độ khó / Chế độ cơ bản", `inc1:"Thêm chế độ và độ khó riêng của từng game"`, `expired:"…các chế độ và giao diện Night Pass"`.
- `nightpass.html:119,136`: `noneS:"Mua gói để mở khoá giao diện và chế độ mới."` / EN "new looks and modes".
- `play/index.html:226,231`, `cozyplay/index.html:532-534`, `popplay/index.html:548-550`: nhãn nút `upgrade:"Night Pass: thêm chế độ & giao diện"` (và EN). Pop không nên nhắc 👑/Night Pass theo GAME_RULES 0a-17 nhưng nhãn này còn đó.
- `landing/index.html:161,164,181` (+ `landing/en/index.html`, `landing/san-pham/index.html`, `landing/en/products/index.html`, JSON-LD dòng 54): "Night Pass: mở thêm chế độ và giao diện".
- `landing/moi/launches.json`: các mục game có "Night Pass adds three modes…" (ví dụ dòng 197, 205, 240, 250, 285) và facts "Three modes: …". Sinh lại bằng `node scripts/build.js` + `check-moi.js`; `shared/newbadge.js` sinh bằng `node scripts/gen-newbadge.js` nếu đổi id/ngày (không đổi nếu chỉ sửa chữ).
- `docs/FREE-VS-NIGHTPASS.md` (nguồn sự thật): đổi mục 1 (a), mục 2 dòng "Loại chơi", mục 3.1 cột Free/Night Pass của ~16 game có "N loại", mục 4/5; rồi chữ công khai sửa theo file này (file tự dặn: cập nhật nó TRƯỚC).
- `GAME_RULES.md`: mục 0 bước 1 (`server/pro/<id>.js (Night Pass)` mô tả đúng hơn là "giao diện"), mục 5 dòng 120 ("Mỗi loại chơi Night Pass (type 1–3) mở được" -> loại chơi 1–3 MIỄN PHÍ, tất cả mở sẵn ở bản free; Night Pass = skin), dòng 122 ("Popup chọn loại chơi/giao diện: … 👑, 🔒 + gợi ý cho loại bị khoá" -> chỉ popup GIAO DIỆN), mục 1b dòng 98 ("loại trả phí có 👑 và 🔒" -> bỏ), mục 5i dòng 218 (Đập Deadline: Dễ/Khó/Sếp thuộc Night Pass, tuỳ quyết định mục 6), mục 5 dòng 127 giữ. `check-skins` ("4 skin phải khác hẳn free") vẫn đúng.
- `CLAUDE.md`: không nhắc loại chơi khoá, không cần sửa.

Bài đo/kiểm bị ảnh hưởng (đã grep):
- `scripts/cozygame/check-pwpopup.js:26-28`: thử bấm `.skc.lock` trước, rồi `.ty.lock` như phương án dự phòng, vẫn đạt vì skin còn khoá (kiểm lại).
- `check-layout.js:23-43`, `check-layout-hand.js:35-43`: kiểm kích thước `.ty` (≥51.5×83.5, icon ≥56px): không phụ thuộc khoá; nhưng nếu bỏ 👑/🔒 thì cân nhắc kích thước vẫn đạt (nên chạy).
- `check-skins.js`, `check-landscape.js`, `check-widebg.js`: lặp 4 skin; nếu có đoạn đặt `PF.types` thủ công (grep chỉ thấy selector chung), kiểm lại.
- Không tìm thấy bài đo nào khẳng định "loại chơi bị khoá khi free" (không có `.ty.lock` bắt buộc), nhưng PHẢI chạy `check.js` + `check-pwpopup.js` + `check-layout.js` để xác nhận.
- Chạy theo trí nhớ của chủ site (MEMORY: chỉ check phạm vi đã sửa): chạy các bài đo trên theo danh sách game đã sửa (`check-skins.js <id>`, `check-layout.js <id>`), không chạy cả repo.

## 5. KẾ HOẠCH TỪNG BƯỚC (chia việc, mỗi agent Sonnet một tệp riêng)

Bước 0 (Opus, không code): chủ site trả lời các câu ở mục 6 (đặc biệt Đập Deadline, Xe Cà Phê, Bạn Có Hiểu Tôi, Đổi Đời 2048), rồi cập nhật `docs/FREE-VS-NIGHTPASS.md` TRƯỚC.

Đợt 1 (3 agent song song, tệp không giao nhau):
- Agent A: nhóm (a). Sửa `scripts/cozygame/tpl.html`, `scripts/cozygame/gen.js` (i18n lockP/chL), `shared/typeui.css` (bỏ 👑/🔒 ô loại), chạy `node scripts/cozygame/gen.js all`; (tuỳ chọn) xoá `PF.types=…` trong 30 `server/pro/<id>.js` bằng một script ở `scripts/`. Kiểm: `check.js` phạm vi 30 game sinh tự động, `check-layout.js`, `check-pwpopup.js`.
- Agent B: nhóm (b1)+(b2): `duong-ray`, `me-cung-truyen-tay`, `ga-me-ban-trung`, `cho-hang-kieu-viet` (4 tệp `index.html` + 4 `server/pro/*.js` để chuyển cấu hình). Kiểm `check-layout-hand.js <id>`, `check-skins.js <id>`, `check-landscape.js <id>`, ảnh puppeteer.
- Agent C: chữ công khai: `subscribe.html`, `nightpass.html`, `play/index.html`, `cozyplay/index.html`, `popplay/index.html` (chỉ nhãn nút `upgrade`), `landing/index.html`, `landing/en/index.html`, `landing/san-pham/index.html`, `landing/en/products/index.html`, `landing/moi/launches.json`, `docs/FREE-VS-NIGHTPASS.md`, `GAME_RULES.md`. Sau đó `node scripts/build.js`, `check-moi.js`, `check-subscribe.js`. KHÔNG chạm nhóm (b3) cho đến khi mục 6 chốt.

Đợt 2 (sau quyết định mục 6): 1–2 agent cho nhóm (b3), mỗi agent một game (Xe Cà Phê + Đổi Đời 2048 cùng một agent vì cùng mẫu "chuyển dữ liệu từ pro sang free"; Bạn Có Hiểu Tôi + Đập Deadline là việc riêng, nhiều việc nhất).

Đợt cuối (Opus): duyệt diff, chụp ảnh puppeteer (360×640, 380×760, ngang 844×390, 1200×640; bản free + một skin Night Pass; màn chọn, vào chơi loại 1–3 ở tài khoản free, popup giao diện còn 🔒/👑, thách đấu `#ch=` loại 1–3 vào thẳng), tăng `sw.js` `CACHE`, `node scripts/gen-newbadge.js` nếu cần, commit (không push nếu chưa yêu cầu; deploy theo lệnh chủ site).

Ước lượng: nhóm (a) + (b1) + (b2) + chữ công khai ≈ 1 buổi làm (3 agent Sonnet song song) + 1 buổi duyệt/ảnh; nhóm (b3) thêm 1–2 buổi tuỳ quyết định.

## 6. Rủi ro và điểm cần chủ site quyết

1. Đập Deadline: chế độ Vô tận/Boss, mức Dễ/Khó/Sếp, bàn 4×4–6×6, "2 loại game" (Critters, …), thử thách ngày đều đăng ký từ `server/pro/dap-deadline.js` (289 dòng). Coi là "loại chơi" (mở free) hay là "tính năng riêng" (giữ Night Pass)? Mở free = phải chuyển cả luật/dữ liệu vào trang game (việc lớn, rủi ro lộ cả skin nếu chuyển nhầm). Gợi ý: GIỮ riêng (vì FREE-VS-NIGHTPASS gọi là "tính năng riêng").
2. Xe Cà Phê: loại Giờ cao điểm/Quán đêm mở free nhưng công thức, nhân viên, nâng cấp tối đa, sự kiện là "tính năng riêng". Mở loại mà không mở nguyên liệu/công thức có thể làm loại 1–2 mất ý nghĩa. Cần chốt: mở nguyên bộ hay chỉ mở ô loại.
3. Bạn Có Hiểu Tôi Không?: "3 gói câu hỏi" là loại chơi hay nội dung? Mở free = chuyển 108 dòng câu hỏi sang trang free; ranh giới "giới hạn bảng 5 người, 3 lần đổi câu, 4 avatar" giữ Night Pass.
4. Đổi Đời 2048: 3 loại (Ẩm thực/Vũ trụ/Tiền tài) = bộ thang ô + 16 skin. Loại chơi và giao diện gần như trùng; mở loại ⇒ cần bản "mặc định" của mỗi loại (có `basic` per loại?) nếu không, mở loại là mở hết skin. Cần chủ site quyết.
5. Thông điệp bán gói: sau thay đổi, Night Pass chỉ còn "giao diện + tính năng riêng (Đập Deadline, Xe Cà Phê, Bạn Có Hiểu Tôi) + huy hiệu 👑 + dùng thử". Giá trị Night Pass càng mỏng (FREE-VS-NIGHTPASS mục 5.2 đã cảnh báo). Cần chốt câu chữ mới (ví dụ "Chơi hết mọi loại miễn phí; Night Pass là bản đẹp: giao diện riêng, nhân vật, hiệu ứng").
6. Popup chọn loại chơi: bỏ 👑 và 🔒 ở ô loại (đề xuất); popup GIAO DIỆN giữ 👑/🔒/gợi ý. `shared/typeui.css` dùng chung nên sửa một lần.
7. Dùng thử (NPTrial): nút "Dùng thử 1 ván" hiện ép loại 1 (`tpl.html:214`); phải đổi để dùng thử giao diện ở loại đang chọn, nếu không vừa lạ vừa vô nghĩa.
8. Thách đấu `#ch=`: loại 1–3 vào thẳng, không còn bước "dùng thử"; kiểm đường link cũ.
9. Chống mất đồng bộ / cache: trang game `cozyplay/games/*/index.html` được service worker cache; phải tăng `sw.js` `CACHE` để người đang cài bản cũ nhận mã mới. Mã Pro cũ (có `PF.types=[true…]`) vẫn chạy được với trang mới, nên xoá dòng đó ở server là an toàn sau khi trang mới đã phát hành, không ngược lại.
10. Điểm/bảng xếp hạng: bảng điểm có thể gom theo game (cờ `pro` là huy hiệu 👑 chứ không phải loại). Cần kiểm `server/app.js:854-867` và `NEW_GAMES`/`COZY_NEW` có giới hạn `maxSc` theo loại, nếu loại 1–3 điểm cao hơn loại 0 thì đã được kiểm (không đổi).
11. Pop Play: không cần sửa mã, nhưng rà `docs` + chữ "mở thêm chế độ" ở cổng.
12. Quy tắc cấu trúc tệp (CLAUDE.md): `tpl.html` hiện 245 dòng (≤300 OK); các tệp game viết tay vốn dài; khi sửa, KHÔNG nhồi thêm, cấu hình chuyển sang free thì để gọn (vài dòng) hoặc tách `js/` nếu quá 400 dòng.
13. Yêu cầu khác của CLAUDE.md: chỉ báo "xong" khi ảnh tự nhìn xong, `check.js` phạm vi sửa ✓, không push khi chưa được yêu cầu, không commit `code.md`.
