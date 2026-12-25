# LÀM TIẾP (ghi 25/12 lúc đổi phiên)
Worktree /Users/lap60775/a4b/game-tom, nhánh tom-giong. KHÔNG commit, push, deploy. Trả lời tiếng Việt.
Việc ghi XONG là đã làm; còn lại chưa làm. build.js chạy được. Không còn máy chủ 8792.
Trang sinh bằng `node scripts/tomgiong/build.js` từ scripts/tomgiong/trang/*.html, không sửa tay index.html.
Đọc thêm: PLAN-TRAI-TOM-HUY-HOANG.md §16, §20. Ảnh lỗi: /private/tmp/claude-501/s/197343737827/scratchpad/bl-m.jpg, bl-d.jpg (có thể bị dọn).
Phân vùng (lúc giao việc): agent a8e9e2b704f2faa88 giữ trang chủ, tinh-nhanh, lien-he, khung.js, build.js, menu.css, cuoi.css, chat-lieu.css,
mau.css, cam-nang.*, so-bao.*, check*.js: không sửa, cần thì nhắn (phiên mới có thể không còn agent đó, hỏi người điều phối).

## Việc chưa làm
1. XONG (25/12): tôm trang Bệnh không còn cắt thân/chuỳ. js/tom3d/soi.js tự tính khung vừa khít từ anchor.js `diem()` (bỏ râu, càng tính 0.86
   nên đầu càng có thể chạm mép trái); mục 4 vẫn phóng gần.
2. XONG: đục cơ mờ dần đuôi -> đầu, còn vân đốt; mang đỏ nâu + xám đen viền mềm (js/tom3d/benh-to.js, lọc theo toạ độ, không theo mã bộ phận).
3. XONG: ảnh tĩnh 900x1800 (tôm giữa, nước phủ kín), css/benh.css bỏ mặt nạ tròn; scripts/tomgiong/3d/benh-anh.js đã chụp lại 24 ảnh.
4. XONG: Làm ao 5 bước đủ tương phản (đo điểm ảnh, thấp nhất 5,9:1; dải tối .cm-chu::before đi theo khối chữ, css/lam-ao.css).
5. Đường nối 1-5 cùng một kiểu mọi trang: Vận chuyển (.vc-duong) và Tài liệu đang làm riêng. Chuyển sang css/duong-nuoc.css + js/duong-nuoc.js,
   giữ hành vi (bấm số tới bước, tắt JS vẫn đọc được). Xoá mã trùng sau khi chắc không nơi nào dùng. Cẩm nang trang chủ: chỉ so cách nhìn
   (vòng số, đoạn đã qua, đốm sáng), lệch thì nhắn a8e9.
6. XONG: menu đủ tương phản (dải tối mềm .dau::before trong menu.css, thấp nhất 7,0:1). Rê menu làm mới: css/menu-re.css + js/menu-re.js (đốm ánh nước trượt,
   gợn một lần, bảng Kỹ thuật tự mở khi rê); đã bỏ việc cả thanh sẫm lại khi rê. Ảnh ghép scratchpad 425920831681/lamao/menu-re.jpg.
7. (Phần trang Bệnh XONG: phát video, bàn phím, rê chuột nguồn số liệu. check-re-chuot còn 16 lỗi tương phản mục menu lúc rê ở 1440,
   do css chung menu-re/menu, trang Tôm giống cũng bị.) Thử còn thiếu: bấm phát thật video ở Làm ao và Bệnh; đi hết hai trang bằng bàn phím; rê chuột các thứ chỉ hiện sau khi bấm
   (bảng Kỹ thuật, bảng màu, câu hỏi đã mở); điện thoại ngang 844x390 màn đầu Làm ao.

- XONG (theo ý user "làm mờ chiếm chỗ"): thanh đầu máy tính luôn 4rem nền đặc, bỏ .dau::before và dải mờ ở benh/van-chuyen; bảng xổ, tấm trượt, thanh đáy
  nền đặc. Menu thấp nhất 8,5:1. Ảnh scratchpad 425920831681/lamao/menu-gon.jpg. Đừng thêm lại dải tối hay blur cho menu.
- XONG: video mỗi lúc một cái (js/video.js, window.TomVideo.go/choi), thử thật 5 trang đạt. Vận chuyển đã dùng đường nước chung .dn.
- Trang Tài liệu làm lại ba màn (tl-rap, tl-san, js/tai-lieu.js; kệ sách tl-ke-sach.* agent khác giữ). Dải ảnh video: ảnh rời 4:5, viền ngoài. CHỜ DUYỆT.
  Còn: trang Tài liệu có hai khối gọi liền nhau ("Coi rồi còn chưa rõ?" và mảng gọi ở chân trang).

## Cách kiểm khi làm xong
NODE_PATH=/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules, Chrome thật; cổng 8792 (`node scripts/tomgiong/3d/server.js 8792`), tắt khi
xong; đừng đụng 8791, 8793, 8795, 8796. Cỡ 375x553, 390x844, 820x1180, 1180x820, 1440x900; 4 theme; chữ 130%. Chạy scripts/tomgiong/check.js và
check-re-chuot.js cho các trang Bệnh, Làm ao, Tôm giống, Chăm sóc, Vận chuyển, Tài liệu. Tối đa 3 Chrome, mỗi script khoảng một phút, output
chỉ in lỗi; tự nhìn ảnh. HTML <=300 dòng, JS/CSS <=400, dòng <=200 ký tự. Không đổi số liệu, câu chữ kỹ thuật.

# Trang con kiểu mới (PLAN §13, §14) - trang mẫu "Tôm giống" (25/12)
XONG, CHỜ DUYỆT, chưa commit. Kiểm: check.js đạt 8 trang × 8 cỡ (server `node scripts/tomgiong/3d/server.js 8796`).
Ảnh tải ở điện thoại (DPR 3, cả trang): 1,27 MB. Không nạp three.js.

## Tệp
- scripts/tomgiong/trang/tom-giong.html, hinh-kit.js (thẻ hình); build.js thêm 3 dòng thẻ + css/js cho tom-giong.
- css/con-moi.css (dùng chung), css/tom-giong.css (riêng), js/con-moi.js (đoạn dính màn; không có js/tom-giong.js).

## Dùng cho trang sau
1. build.js: T("trang", "", "Tên", ["con", "anh", "con-moi", "trang"], ["con-moi"], "mô tả").
2. Màn đầu: <section class="cm-mo"> {{nenNuoc}} hình tuyệt đối (z-index -1) + <div class="cm-mo-chu"><h1>..<em>..</em></h1><p>..</p></div>.
3. Đoạn dính màn: <section class="cm-ghim" data-ghim><div class="cm-san">{{nenNuoc toi}}<div class="cm-vach"><b><i></i></b>…(mỗi cảnh một vạch)</div>
   <article class="cm-canh"><div class="cm-hinh">…</div><div class="cm-chu"><h2 class="cm-lon">..</h2><p>..</p></div></article>…</div></section>
   CSS riêng dùng --t (0..1 trong bước), --o, --oc. Không JS / giảm chuyển động thì tự xếp dọc. Cảnh đầy khung: class "cm-hinh tran" + <figure class="kit-khung phu">.
4. Thẻ: {{kit ten|sizes|lớp|ngay|alt}}, {{chi ten|diem|chữ}} (trong .kit-khung), {{that ten|sizes|mo-tren mo-duoi}}, {{nguonGon 1 2 3 cong}}.
5. Nền trắng và màu trang XEN KẼ từng phần (css/tang-nen.css: tang-trang cl-sang, tang-sau, tang-mat, thêm tang-song làm mực nước); không còn luật "đoạn ngà tối đa một".
6. Màu: chỉ var()/color-mix; chữ nhấn var(--nhan, var(--kem)). Nền nước đọc --anh-nen-{doc,ngang}[-toi][-nho] (mau.css cấp, giá trị đầy đủ url()).

7. Ảnh thật: để lớn, tràn mép, chỉ .mo-tren/.mo-duoi/.mo-trai/.mo-phai (không .mo/.mo-2), hai ảnh kề chồng nhau, chú thích ở góc tối (xem khối .tg-that trong css/tom-giong.css).

## Còn lại
- Chờ img/kit/{duong,ngoc,la,dem}/ (nen-* và dan-bam-thanh): chưa có thì 4 bộ màu vẫn dùng nước xanh lá. Có ảnh rồi chạy lại build.js (mau-anh.js tự dò).
- Ảnh thật nguồn 540-720px nên ở máy tính bị phóng khoảng 1,4-1,6 lần; cần ảnh gốc nét hơn.

## Biểu đồ dùng chung (PLAN §17b) - cho lam-ao, tinh-nhanh
Trong build.js thêm css "bieu-do" và js "bieu-do" vào dòng của trang (thẻ có sẵn mọi trang). Trang nào cũng tự đổi màu theo bộ; đặt trong .cl-sang thì tự chuyển chữ tối.
- {{bdNhiet lo|hi|vùng|mốc|huong|tên}}: vùng "28-31" hoặc "Tên=20-25;Tên khác=20-22" (ra nút bấm); mốc "12=chết;29.5=vừa;35=sốc" (tối đa 3);
  huong "ngang" hoặc "doc" (đứng, số bên trái). Chữ trạng thái đổi bằng data-chu="Đúng|Thấp|Cao" nếu cần (mặc định "Vừa đúng|Lạnh hơn mức|Nóng hơn mức").
- {{bdVong tên|chữ số|đơn vị|lo|hi|tu|den|cỡ}}: vòng cung 270°, cỡ lon|vua|nho. Trang tự xếp vị trí (lệch nhịp, không lưới đều).
- {{bdAn số con|tên}}: đường cong thức ăn 28 ngày, kéo được. Đổi số con: `TomBieuDo.an(el, TomTinh.thucAn(n).ngay)` với el là `[data-bd="an"]`.
- Tệp: css/bieu-do.css, js/bieu-do.js (chạy cả node), scripts/tomgiong/bieu-do.js.

## Trang Làm ao làm lại (25/12, mốc 3)
- `trang/lam-ao.html` + `css/lam-ao.css`; build.js nạp thêm con-moi + bieu-do. Thứ tự: hình ao-nuoi tràn màn có số đo, dính màn 5 bước (ao-1..5), hai giai đoạn (kit ao-2gd), ruộng lúa (ruong-lua), ngưỡng nước (bdVong + bdNhiet), hỏi đáp, Gọi/Zalo (build tự chèn), nguonGon.
- Nhãn đo `.la-do`: toạ độ màn dọc `--x/--y/--t`, màn ngang `--xn/--yn/--tn` (% của hình, lấy từ kit.json `diem`); khung `.la-khung` giữ đúng tỷ lệ 9:16 / 16:9.
- Kit đợt 2 thêm `ao-2gd` (r-ao2.js, nền trong suốt, hai ao nuôi đúng tỷ lệ diện tích). ruong-lua đã sửa để mương bao thấy rõ hai bên.
- Đã xem 357x700, 390x844, 820x1180, 1180x820, 1440x900: 7,5-8,7 màn, không tràn ngang, không lỗi console, ảnh khoảng 1 MB.

## Vận chuyển: năm bước nối liền (25/12, xong)
- Đoạn ghim #dong-bao: 1 Nước, 2 Oxy, 3 Tôm con, 4 Đá, 5 Tới ao; đường nối .vc-duong (bấm số tới bước, Enter được), chữ trượt nối tiếp (.cm-truot: ngang ở máy dọc, dọc ở máy ngang), bước 5 bao trôi xuống ao (js/bao.js).
- Ba việc ở bờ ao là đường nước dọc; tôm mẹ: số 1-2-3 trên hình (tắt JS hiện đủ ba câu).
- con-moi.js phát sự kiện "ghim" {p,q,n} và đặt --q, --x, --ax. Chăm sóc dùng cùng kiểu trượt, giữ thước ngày.
- Đã xem 357×700, 375×553, 390, 820×1180, 1180×820, 1440 và 4 màu. test-tinh đạt.
- check.js còn lỗi không thuộc trang này viết: thanh kéo của so-bao nhỏ, "so-bao không dựng được" ở 390, tinh-nhanh lỗi click (agent a8e9 đang dựng lại).
- Chụp/kiểm lại: chưa chạy check.js sau lần sửa cuối chữ "trứng".

## Việc tiếp: trang Tài liệu và video (PLAN §18)

## Trang Bệnh làm lại (25/12, mốc 4)
- `trang/benh.html` + `css/benh.css` + `js/benh.js`: sân tôm dính (màn dọc 52svh ở trên, màn ngang 3/5 bên trái), cuộn qua từng dấu hiệu hoặc bấm số / chạm vào tôm; "Đừng tự pha thuốc" + Gọi/Zalo; nguonGon nền đậm.
- check.js: lam-ao và benh hết lỗi ở 8 cỡ (các lỗi còn lại thuộc trang khác). Máy tính 5,8 màn; điện thoại 4 màn.
- Tệp: scripts/tomgiong/video.js (dữ liệu + {{video ID[|câu]}}, {{videoSan ID...}}), bia-video.js (ảnh bìa vào img/video/),
  css/video.css, js/video.js, trang/tai-lieu.html, css/tai-lieu.css. Trang dùng video phải nạp css "video" và js "video".
- Thẻ video cho lam-ao/benh: {{video ID}} (ID trong scripts/tomgiong/video.js).
- Đã bỏ hẳn video Phú Thọ Evb63CoIt9E (bìa ghi sai đơn vị), lý do ghi ở PLAN §18.
- Giáo trình Cần Thơ đã kiểm bìa và trang 173 bằng PDFKit: chủ biên Trần Ngọc Hải, NXB ĐH Cần Thơ 2017, 220 trang.
- Đã nhờ agent a8e9e2b704f2faa88 thêm trang vào build.js, khung.js, menu, chân trang.
- Xong 25/12: trang /tomgionghuyhoang/tai-lieu/ đã vào build, menu, chân trang; video đã gắn vào tom-giong và cham-soc.
  Kiểm: 16 video nhúng phát được trong Chrome; liên kết sống; tắt JS mở YouTube; Tab/Enter được; check.js không còn lỗi ở
  tom-giong, cham-soc, tai-lieu. Còn lỗi của phần khác: thanh kéo so-bao (van-chuyen, tinh-nhanh), lam-ao chữ chồng 130%,
  lien-he tương phản TikTok/Facebook/YouTube.

## Đường nước 1-5, Bệnh một màn, Làm ao sửa (25/12)
- Dùng chung: css/duong-nuoc.css + js/duong-nuoc.js (`<nav class="dn"><ol><li><button><i>1</i><span>Tên</span></button></li>…`). Nằm trong [data-ghim] thì tự nối cuộn/bấm; chỗ khác gọi `TomDuong(nav, chon).dat(i)`. Trang tự chèn link/script ở đầu tệp trang/*.html.
- Bệnh: một màn đứng yên (.dinh), nước 3D kín màn, chữ trượt nối tiếp; không đủ chỗ thì .gon, rồi xếp dọc / hai cột (.cot). tom3d/soi.js đọc canvas.dataset tren/duoi/phai.
- Ảnh tĩnh Bệnh đủ 4 bộ: img/canh/benh-N.webp (duong) + img/canh/{ngoc,la,dem}/benh-N.webp; chụp lại: node scripts/tomgiong/3d/benh-anh.js --cong=8792.
- Video: lam-ao có BbG-WFZvoWE (ao lót bạt) và KN-QiWX7emk (ruộng lúa); benh có 7yYSVrP8nHU. Không dùng Evb63CoIt9E (ghi sai đơn vị số đo).

## Rê chuột (PLAN §20)
- css/re-chuot.css nạp sau cùng mọi trang; luật rê chuột gom về đây (hover chỉ trong `hover: hover` + `pointer: fine`, chạm thì lún nhẹ).
- Kiểm: node scripts/tomgiong/check-re-chuot.js http://localhost:<cổng> [--mau=duong,ngoc,la,dem] [--trang=…].

## Sửa theo góp ý (25/12)
- Bỏ video Phú Thọ (kể cả lam-ao, agent a63e thay bằng video ao lót bạt). Tài liệu: màn đầu video to, dải chọn cạnh bên (máy tính) hoặc một hàng vuốt ngang (điện thoại,
  tên gọn `ngan` trong video.js); sách và "Coi rồi còn chưa rõ?" nối bằng mép sóng, canh trái.
- Công tắc hai đầu .bd-chon (bieu-do.css); .cm-song.duoi = mép sóng ở đáy phần nền sáng.
- check.js báo "chữ ra ngoài mép" ở tên trong dải vuốt ngang của tai-lieu: cố ý (ló mục kế), check-trang.js chưa biết bỏ qua khung cuộn ngang.

## Liên hệ dáng mới (25/12 tối)
- Ba phần hai mảng (ảnh biển + đậm / ngà + ảnh đường vào / bao 3D + vàng bơ), mép sóng; bỏ tang-song/tang-mat. trang/lien-he.html, css/lien-he.css. Chép tin mở Zalo thử đạt. Ảnh: scratchpad nen/lien-he.jpg. Mảng đậm chờ lớp nắng chung trong tang-nen.css.

## LUẬT CHUNG CÁC TRANG KỸ THUẬT (user chê 25/12: "các page trong menu kỹ thuật cùng mắc lỗi chung")
Ảnh chụp lúc bị chê: scratchpad 425920831681/kt/{cham-soc,van-chuyen,lam-ao,benh}.jpg, tg-1280.jpg.

Lỗi chung: (1) trang nào cũng "cột chữ hẹp bên trái gần trống + hình bên phải", bước nào cũng y một khung; (2) mảng xanh phẳng; (3) tựa và mô tả cùng màu; (4) chữ mô tả nhỏ, lơ lửng giữa khoảng trống; (5) nhiều màn liền nhau cùng nền đậm; (6) lề trái mỗi phần một kiểu.

Luật:
1. Mỗi trang một bố cục riêng cho phần cuộn từng bước (bảng dưới). Trong một trang, các bước khác nhau về cảnh và màu mảng, nhưng thanh bước + khối chữ ĐỨNG YÊN một chỗ suốt phần cuộn (user chê 25/12: "lúc bên trái lúc bên phải"); thu ảnh còn 300px vẫn phân biệt được.
2. Mảng đậm dùng nền "nước có nắng" chung, không tô phẳng. Không hai phần liền nhau cùng nền đậm.
3. Chữ trên nền sáng ba bậc màu: tựa / từ khoá <em> / mô tả.
4. Mảng chữ phải đầy: tựa cỡ lớn, mô tả ≥1.125rem ở máy tính, khối chữ chiếm phần lớn bề ngang mảng. Chữ ít thì thu mảng lại cho hình to ra, không để trống quá nửa mảng.
5. Hình đúng với điều chữ nói, vật chính to. Không vật nào tràn vạch chia rồi bị cắt. Không lớp phủ tối lên hình. Ảnh thật không phóng tới mờ.
6. Mọi phần cùng một lề trái (--le), kể cả "Bà con hay hỏi", "Nguồn số liệu". Mép sóng cắt thẳng vào từng mảng, không dải màu thừa.
7. Giữ nguyên câu chữ, số liệu, số nguồn, chức năng.

| Trang | Bố cục phần từng bước |
|---|---|
| Tôm giống | Bốn cảnh thật: tôm lớn trong nước, tô trắng nền vàng bơ, thành bể, thau nước xoáy |
| Chăm sóc | Cảnh nước tràn hết bề ngang ở trên, dải ngà thấp ở dưới có tên bước lớn và thước 24 ngày chạy hết bề ngang; ấu trùng luôn to, kể cả ngày 1 (coi như qua kính lúp) |
| Vận chuyển | Chia đôi, bao tôm to; chữ và thanh bước luôn bên trái, mảng chữ luân phiên ngà và vàng bơ |
| Làm ao | Hình ao rất lớn; mảng chữ vàng bơ hoặc ngà thay cho xanh phẳng, chữ và thanh bước luôn một bên |
| Bệnh | Giữ cảnh tôm 3D tràn màn (đang tốt nhất) |
| Tài liệu | Giữ rạp, video, kệ sách |

- 25/12 Tôm giống: dựng lại theo dáng mới (bốn cảnh soi tôm ở css/tg-soi.css + js/tg-soi.js, tựa đứng một chỗ ở cả bốn bước; hình tg-to-deu, tg-bam sinh bằng 3d/kit/tg-anh.js, thau-tren bằng
  3d/kit/thau-video.js --ten=thau-tren; plGeoK có thêm dáng `gon`); ảnh trại bốn tấm bằng cỡ, bỏ lớp phủ và khối gọi trại; check.js sạch. Ảnh: scratchpad nen/tom-giong.jpg.
- 25/12 Chăm sóc: lịch ương theo bố cục mới (css/cs-lich.css: cảnh nước trên, dải ngà dưới, tên bước + thước 24 ngày đứng một chỗ; --ngay đặt trên .cs-truc vì con-moi.js xoá style của .cm-canh khi giảm chuyển động); 7 vòng nước ương
  gọn, thêm hình bể xả nước ngọt (kit cs-xa), bỏ lớp phủ và khối gọi trại. check.js chỉ còn lỗi mã màu cứng ở css/tn-mau.css (không thuộc phần này). Ảnh: scratchpad nen/cham-soc.jpg.

## Vận chuyển + Làm ao dáng mới (25/12 tối)
- Năm bước: thanh bước, tựa đứng yên một toạ độ (đo 0px, 6 cỡ), chữ luôn trái / ao, bao luôn phải; chỉ màu mảng đổi (.tang-nga / .tang-bo, js gắn theo bước). Đừng đổi bên giữa các bước.
- Ghép nối trên phần hai mảng: .song-cat + <i class="song-vien"> (css/mep-song.css). --lui (js) canh khối chữ.
- Nền mảng bơ đọc var(--nen-nhan, var(--kem)): chờ mau.css có --nen-nhan thì 4 bộ mới khác hẳn. Bộ lá: trang tự đặt --nuoc = --mat.
- Ảnh: scratchpad 425920831681/nen/{van-chuyen,lam-ao}.jpg (+ -truoc.jpg), lam-ao-4bo.jpg, noi-vc-la.jpg.

- Vận chuyển bước 3 (25/12 tối, lượt sau): tôm trong bao kết xuất lại bằng dáng pl-geo thân trong, rải đều (3d/kit/r-bag.js, `node kit.js bao`, đổi cả bao.webp dùng ở trang khác);
- Thanh bước Vận chuyển + Làm ao (user chốt): chỉ số 1-5 như trang Bệnh, không chữ dưới vòng (css/thanh-buoc.css); tên bước ở dòng đầu khối chữ, nút có aria-label.
- Ảnh ao bước 5 của Vận chuyển là img/canh/<bộ>/vc-5-*.webp, chụp bằng scripts/tomgiong/3d/vc-ao.js (tráo tôm dáng mới, không sửa phim trang chủ).
- Tựa Liên hệ tô đúng màu vật: "biển xanh" dùng --bien-xanh (mau.css, không đổi theo bộ), "chữ trắng." trắng.
