# Theme linh vật Ngoại Ngữ — phong cách "Neon Glass" (BẮT BUỘC khi đổi / thêm linh vật)

Trạng thái: **ĐẶC TẢ, CHƯA LÀM** (chủ site yêu cầu 2026-12-11). Làm xong, chủ site duyệt ảnh thì đổi dòng này thành "ĐÃ DUYỆT <ngày>".

Đọc kèm: [MOBILE-LAYOUT-RULES.md](MOBILE-LAYOUT-RULES.md) (luật CẤM), [MOBILE-STYLE-V3.md](MOBILE-STYLE-V3.md) (số đo, cách nạp CSS),
[MASCOT-ART-RULES.md](MASCOT-ART-RULES.md) §12 (linh vật Mực Tí). Tệp này KHÔNG thay các luật đó: nó chỉ quyết định **chất liệu và ánh sáng** của theme.

## 0. Vì sao có tệp này
Hiện tại chọn linh vật (`js/persona-theme.js` → `html[data-persona]`, `css/persona-theme.css`) chỉ đổi **màu viền + màu nhấn**.
Nền vẫn phẳng một màu, thẻ là hộp viền mảnh, không có chiều sâu, không có điểm sáng. Đổi bạn đồng hành mà trông như cùng một trang đổi màu bút:
chủ site chấm "chưa chuẩn". Mục tiêu mới: mỗi linh vật là **một bộ theme cao cấp** đúng tinh thần một concept mobile app trên Dribbble:

> dark gradient background · glowing isometric 3D object as hero · frosted glass cards · soft cyan neon light · toggle switches · premium · sắc nét 4k

## 1. Năm thành phần bắt buộc (thiếu một = chưa xong)
| # | Thành phần | Tóm tắt | Mục |
|---|---|---|---|
| 1 | Nền gradient tối | Đậm ở đáy, ánh màu linh vật ở đỉnh, quầng cyan mờ góc dưới; không sao lấm tấm, không ảnh | §3 |
| 2 | Vật thể 3D isometric phát sáng (hero) | Một đồ vật của tình huống linh vật, khối isometric 3 mặt trên bệ kính có viền neon | §4 |
| 3 | Thẻ kính mờ | Nền trong 6–9%, viền sáng 1px, vệt sáng mép trên, bóng sâu; thẻ chọn thì phát sáng neon | §5 |
| 4 | Ánh neon mềm | Neon chính = màu linh vật; neon phụ = cyan `#5ff3ff` CHUNG cho mọi linh vật (ánh viền) | §2 |
| 5 | Công tắc gạt | Mọi cài đặt bật/tắt dùng công tắc neon có nhãn | §6 |

## 2. Bảng màu (token) — một hàng cho mỗi linh vật
Đặt trên `html[data-persona="<id>"]` (không chọn = hàng "mặc định"). Chỉ khai báo 2 màu gốc; mọi màu khác SUY RA bằng `color-mix` ở §2b.

| id | Tên | `--nx` neon chính | `--nk` nền sâu (lấy `--pk` cũ) | Vật thể hero (§4) |
|---|---|---|---|---|
| (mặc định) | Mực Tí | `#5ff3ff` | `#10183a` | Bong bóng thoại + sóng âm |
| buddy | Bubi | `#b39bff` | `#25173f` | Tai nghe trên bục |
| cafe-order | Sunny | `#ffa877` | `#5a1a3a` | Ly cà phê có khói |
| new-friend | Quinn | `#b5ec6a` | `#6a1c40` | Thẻ tên + ngôi sao |
| lost-toy | Momo | `#f59be3` | `#3e1450` | Khối đồ chơi xếp chồng |
| shop-clothes | Vivi | `#5fe8d4` | `#063f46` | Túi mua sắm |
| ask-way | Zippy | `#86b0ff` | `#1c1858` | Bản đồ gấp + ghim |
| pet-shop | Jojo | `#ff7a9c` | `#5a1626` | Bát thức ăn + khúc xương |
| school-lunch | Cocoa | `#7fe57a` | `#1a1656` | Hộp cơm bento |
| rainy-day | Misty | `#ffd76e` | `#5b1f52` | Chiếc ô + giọt mưa |

Đổi 2026-12-11 (bài đo §7 trượt): new-friend `#ffc65c`→`#b5ec6a` (trùng hue rainy-day), school-lunch `#a596ff`→`#6ee69a` (trùng hue buddy).
Đổi lần 2 (2026-12-11): pet-shop →`#ff7a9c` (hồng đỏ; cũ trùng cafe-order), school-lunch →`#7fe57a` (xanh lá; cũ gần shop-clothes). Ngưỡng §7 theo theme: xem check-persona-diff.js.
Quy tắc chọn `--nx` cho linh vật MỚI: lấy màu thân giữa (`--pm`) của linh vật, tăng sáng tới độ sáng tương đối ≥ 0,40 (chữ `#0b0d1a` trên nó đạt ≥ 7:1),
giữ sắc độ (hue). Không dùng màu bão hoà 100% (chói); không trùng hue với linh vật khác ±12°, trừ khi chủ site đồng ý.

### 2b. Token suy ra (viết MỘT lần trong `css/persona-neon.css`, dùng chung)
```css
html[data-persona], html.pn-default {             /* tối */
  --cy: #5ff3ff;                                   /* neon phụ, cố định */
  --bg0: color-mix(in srgb, var(--nk) 62%, #07070f);   /* đỉnh nền */
  --bg1: #05060c;                                  /* đáy nền */
  --glass: color-mix(in srgb, #fff 7%, transparent);
  --glass-hi: color-mix(in srgb, #fff 14%, transparent);  /* viền + vệt sáng */
  --glass-on: color-mix(in srgb, var(--nx) 14%, transparent);
  --glow: color-mix(in srgb, var(--nx) 45%, transparent);
  --glow-cy: color-mix(in srgb, var(--cy) 30%, transparent);
  --ink: #eef1ff; --muted: color-mix(in srgb, #eef1ff 62%, transparent);
  --accent: var(--nx); --on-accent: #0b0d1a;      /* nút nền neon: chữ TỐI */
}
```
Các biến cũ (`--accent --panel --line --bg --hero1 --pa`) vẫn phải được gán từ token mới để mọi CSS cũ (m-flat, m-*-v3…) tự ăn theo — KHÔNG sửa từng tệp màn.
Bảng `--pt/--pm/--pb/--pk` trong `persona-theme.css` và `rp-call-skin.css` giữ nguyên (thân linh vật SVG vẫn dùng).

## 3. Nền gradient tối
```css
body {
  background:
    radial-gradient(120% 60% at 70% -10%, color-mix(in srgb, var(--nx) 26%, transparent), transparent 60%),   /* ánh linh vật đỉnh phải */
    radial-gradient(90% 50% at -10% 105%, var(--glow-cy), transparent 65%),                                  /* quầng cyan đáy trái */
    linear-gradient(180deg, var(--bg0) 0%, var(--bg1) 72%);
  background-attachment: fixed;   /* màn cuộn trong thì không lộ mép nền */
}
```
- Thay cả nền sao của `dark.css` khi có persona (sao + gradient = rối). Không ảnh bitmap, không noise nặng (tối đa một lớp noise SVG 2% opacity).
- Quầng sáng đỉnh nằm SAU vật thể hero (§4) để vật thể như đang chiếu sáng nền.
- Màn toàn màn hình (`mFs`), sheet, popup dùng CÙNG nền, không quay lại `--panel` đặc.

## 4. Vật thể 3D isometric phát sáng (hero)
**Là gì:** một đồ vật của tình huống (cột cuối bảng §2), vẽ isometric chuẩn 30°, 3 mặt đổ bóng, đặt trên bệ kính hình thoi có cạnh neon, lơ lửng.
KHÔNG phải linh vật thứ hai (luật mobile: 1 linh vật mỗi màn — linh vật vẫn là nút nổi). Vật thể không có mắt/mặt.

**Vẽ (SVG, sinh tự động):** `scripts/ngoaingu/gen-iso-hero.js` → `landing/ngoaingu/assets/iso/<id>.svg` (TỆP SINH, không sửa tay). Mỗi vật thể khai báo trong
`scripts/ngoaingu/iso-objects.js` (một khối/linh vật: danh sách khối hộp/trụ isometric + chi tiết nhỏ). Bộ sinh lo đổ bóng và ánh sáng, không vẽ tay từng mặt.
- viewBox `0 0 240 240`; vật thể chiếm vùng giữa 150×150, bệ 180×60 ở đáy; chừa ≥ 20 đơn vị mép để glow không bị cắt.
- Ba mặt: trên = `--nx` pha 55% trắng; trái = `--nx`; phải = `--nx` pha 40% `--nk`. Cạnh trên-trước viền sáng 1,5 `--cy` opacity .8 (ánh viền cyan).
- Vệt phản chiếu: một dải trắng opacity .35 chéo trên mặt trái. Bóng tiếp xúc: elip `--nx` 35% mờ 12 dưới vật thể, trên mặt bệ.
- Bệ: hình thoi isometric kính (`--glass`) + viền 1,5 `--cy` + đường sáng `--nx` ở mép trước; dưới bệ là quầng elip `--glow` blur 24.
- Màu dùng `var(--nx, <hex>)` trong SVG khi nhúng inline, để đổi linh vật không cần tải tệp khác. Bản `<img>` dùng hex của linh vật đó.
- Sắc nét "4k": chỉ vector; nếu buộc phải xuất bitmap (ảnh chia sẻ, App Store) thì @3x WebP ≤ 60 KB.

**Chuyển động** (chỉ `transform`/`opacity`, tắt khi `prefers-reduced-motion`): vật thể lơ lửng `translateY(0 → -6px)` 4 s ease-in-out vô hạn;
quầng dưới bệ thở `opacity .55 ↔ .85` cùng nhịp; khi ĐỔI linh vật: vật thể cũ mờ + hạ 8px (180 ms), vật thể mới nảy lên từ bệ (scale .9 → 1, 320 ms).

**Đặt ở đâu (mobile 375×553, không được làm trang cuộn):**
| Màn | Cách đặt | Cỡ vật thể |
|---|---|---|
| Trang chủ khu (lưới chủ đề) | Thay hàng tiến độ trên cùng bằng **thẻ hero kính**: vật thể trái + "A1–A2 · 0/60 câu" + thanh tiến độ neon phải; 🌐 giữ góc phải | 88px; màn thấp ≤640px: 64px |
| Chọn độ tuổi / màn chào | Vật thể thay icon trong thẻ lớn được chọn | 96px |
| Sheet "Tôi" → chọn bạn đồng hành | Vật thể của bạn đang xem lớn ở đầu sheet, lưới 5 cột bên dưới; bấm bạn khác là vật thể đổi (§4 chuyển động) | 120px |
| Kết thúc bài / trạng thái rỗng | Vật thể giữa màn + 1 dòng chữ | 120–140px |
| Desktop `.hero`, `.vp-hero` | Vật thể bên phải hero, chữ bên trái | 280–360px |
Không chèn hero vào màn học tập trung (thẻ từ, gọi AI, câu hỏi): ở đó chỉ dùng nền + kính + neon.

## 5. Thẻ kính mờ
```css
.pn-card {                                   /* áp cho thẻ chính, thẻ chủ đề, sheet, popup, thanh trên */
  background: linear-gradient(160deg, var(--glass-hi) 0%, var(--glass) 38%, color-mix(in srgb, #fff 3%, transparent) 100%);
  border: 1px solid var(--glass-hi);
  border-radius: 24px;                         /* hàng 16px, nút 12–14px như MOBILE-STYLE-V3 §3 */
  box-shadow: inset 0 1px 0 color-mix(in srgb, #fff 18%, transparent),   /* vệt sáng mép trên */
              0 18px 40px -18px rgb(0 0 0 / .7);                            /* bóng sâu */
}
.pn-card[aria-selected="true"], .pn-card.on {  /* thẻ đang chọn / đang học */
  background: linear-gradient(160deg, var(--glass-on), var(--glass));
  border-color: color-mix(in srgb, var(--nx) 55%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--nx) 30%, transparent), inset 0 1px 0 color-mix(in srgb, #fff 22%, transparent),
              0 0 28px -6px var(--glow), 0 18px 40px -18px rgb(0 0 0 / .7);
}
```
- **`backdrop-filter: blur(18px) saturate(140%)` CHỈ cho phần tử nổi trên nội dung** (thanh trên dính, sheet, popup, nút nổi). Thẻ nằm trên nền gradient
  thì dùng kính "giả" ở trên (nền gradient không có chi tiết, nhìn y hệt) — lưới 10 thẻ có blur thật làm iPhone giật khi cuộn.
- Ô icon trong thẻ: giữ icon 3D hiện có, thêm bóng màu `drop-shadow(0 6px 10px <màu icon 35%>)`; không đóng khung ô icon.
- Sao/tiến độ chưa đạt: `--muted` 40%; đạt: `--nx` có `drop-shadow(0 0 6px var(--glow))`. Thanh tiến độ: rãnh kính, phần đã xong gradient `--nx → --cy` + glow.
- Chữ trên kính: `--ink` (tiêu đề 700–800), `--muted` (phụ). Không chữ màu neon cho câu dài (neon chỉ cho số, nhãn ngắn, icon).
- Nút chính: nền gradient `--nx → color-mix(--nx 60%, --cy)`, chữ `--on-accent` tối, `box-shadow: 0 8px 24px -8px var(--glow)`; bỏ bóng "đế" `0 4px 0` kiểu đồ chơi cũ.
- Nút phụ / ghost: kính + viền `--glass-hi`, chữ `--ink`. Nút ‹ tròn: kính + icon `--ink`.

## 6. Công tắc gạt
Mọi cài đặt BẬT/TẮT (Âm thanh, Đọc chậm, Hiện nghĩa, Cách đọc, Phụ đề, Nhắc học…) dùng một thành phần chung `css/pn-toggle.css` + `<button role="switch" aria-checked>`.
- Rãnh 52×32 bo tròn; núm 26px trắng, bóng `0 2px 6px rgb(0 0 0/.4)`; vùng chạm cả hàng ≥ 44px (MOBILE-STYLE-V3: công tắc phải có nhãn chữ bên cạnh).
- TẮT: rãnh `--glass` + viền `--glass-hi`. BẬT: rãnh gradient `--nx → --cy`, `box-shadow: 0 0 16px -2px var(--glow)`, núm trượt phải 20px (200 ms).
- Lựa chọn nhiều giá trị (Sáng|Tối, VI|EN, Trẻ em|Người lớn) VẪN là điều khiển phân đoạn `.m-seg`, chỉ đổi chất liệu: rãnh kính, mục chọn nền neon chữ tối.

## 7. Chế độ sáng — đổi linh vật phải THẤY KHÁC NGAY
Concept là tối, nhưng người dùng chọn Sáng thì vẫn cùng ngôn ngữ (gradient + kính + neon + hero), và **đổi linh vật ở chế độ sáng phải nhìn
thấy khác ngay trên TOÀN màn, không chỉ viền mảnh** (lỗi bản cũ: nền xám ngà `#f4f2ee` + thẻ trắng giống hệt nhau ở mọi linh vật, chỉ viền đổi màu).

Sáu chỗ BẮT BUỘC đổi theo linh vật ở chế độ sáng:
| # | Chỗ | Cách làm (sáng) |
|---|---|---|
| 1 | Nền cả màn | `linear-gradient(180deg, color-mix(in srgb, var(--nx) 38%, #fff) 0%, color-mix(in srgb, var(--nx) 16%, #fff) 45%, color-mix(in srgb, var(--nx) 9%, #f6f7fb) 100%)` + quầng `--nx` 30% đỉnh phải + quầng `--cy` 16% đáy trái. Đáy màn vẫn ÁNH màu linh vật, cấm xám trung tính |
| 2 | Thẻ kính | nền `color-mix(in srgb, #fff 58%, transparent)` + phủ `--nx` 7%; viền `color-mix(--nx 35%, #fff)`; vệt sáng mép trên trắng 90%; bóng màu `0 14px 32px -16px color-mix(in srgb, var(--nk) 40%, transparent)` (bóng ánh màu linh vật, không bóng xám) |
| 3 | Vật thể hero | giữ nguyên màu + glow như tối (là điểm nhận diện mạnh nhất); quầng dưới bệ opacity .5 |
| 4 | Màu nhấn | `--accent: oklch(from var(--nx) 0.52 min(c, 0.15) h)` (dự phòng `color-mix(in oklch, var(--nx) 52%, #000)`; làm tối chính --nx, giữ sắc, không pha --nk ⇒ không nâu đục; chữ trắng ≥4,5:1 cả 10 linh vật): nút chính, thanh tiến độ, sao đạt, công tắc BẬT, mục chọn `.m-seg`, chữ số tiến độ |
| 5 | Thanh trên + sheet + popup | kính sáng phủ `--nx` 10% (blur thật); ‹ và nút tròn nền `--nx` 14% |
| 6 | Nút linh vật nổi | vòng `--accent` 3px + quầng `--nx` 35% phía sau; chấm "?" nền `--accent` |

Ô icon 3D của chủ đề giữ màu riêng (để phân biệt chủ đề), chỉ thêm bóng ánh `--nx`.

**Đo được, không chỉ nhìn** — `scripts/ngoaingu/check-persona-diff.js` (tạo cùng đợt): chụp cùng một màn ở chế độ sáng (và tối) với từng linh vật,
lấy màu trung bình của 4 vùng: (a) dải đỉnh 15% cao, (b) nền giữa các thẻ, (c) lòng một thẻ, (d) dải đáy 15%. Đạt khi:
- Hai linh vật bất kỳ khác hue: ΔE2000 ≥ 10 ở (a), ≥ 6 ở (b) và (d), ≥ 3 ở (c).
- Mỗi linh vật so với "mặc định": ΔE2000 ≥ 6 ở (a) và (d).
- Hai linh vật gần hue (cafe-order ↔ pet-shop): chỉ bắt (a) ≥ 6; còn lại do vật thể hero phân biệt.
- Màn đo mặc định: `/ngoaingu/hoc/` (chọn tuổi, có thẻ); trang chủ mobile màn đầu không có thẻ nên (b)(c) không đo được.
Không đạt thì tăng tỉ lệ pha `--nx` ở nền/kính (tối đa nền đỉnh 45%, thẻ 10%) — KHÔNG đổi màu chữ để bù.

## 8. Khi ĐỔI hoặc THÊM linh vật — làm đủ các bước
1. Thêm/sửa một hàng §2 (`--nx`, `--nk`, vật thể) trong `css/persona-neon.css` VÀ bảng ở tệp này.
2. Thêm khối vật thể vào `scripts/ngoaingu/iso-objects.js`, chạy `node scripts/ngoaingu/gen-iso-hero.js`, mở `assets/iso/preview.html` (bộ sinh tạo) xem cả bộ cạnh nhau.
3. Linh vật mới: thêm id + tên vào `IDS/NAMES` của `js/persona-theme.js`, bảng `--p*` ở `persona-theme.css` + `rp-call-skin.css`, SVG theo MASCOT-ART-RULES §12.
4. Chụp ma trận: 3 cỡ (375×553, 390×664, 360×600) × sáng/tối × màn {trang chủ, chọn tuổi, sheet Tôi, một thẻ từ, cài đặt có công tắc, desktop 1440 trang chủ}.
   Ít nhất linh vật vừa đổi + `buddy` + một linh vật nhấn sáng (`rainy-day` hoặc `new-friend`).
5. Chạy `scripts/ngoaingu/check-persona-diff.js` (§7, sáng + tối, phải ✓), `scripts/check-contrast.js` (phải ✓), `scripts/check-mobile-layout.js --real` cho các màn trên (không trang-cuộn, không bị-cắt), `scripts/ngoaingu/check-mobile.js`.
6. TỰ NHÌN ảnh theo §9 rồi mới báo xong; gửi chủ site một ảnh ghép (contact sheet) các linh vật cạnh nhau.

## 9. Tiêu chí duyệt ảnh (nhìn ảnh trả lời "có" cả 9 câu)
1. Nhìn lướt biết ngay đang ở theme nào (vật thể + màu neon), không cần nhìn linh vật.
2. Có đúng MỘT điểm sáng chính (vật thể hero hoặc thẻ đang chọn); không 5 thứ cùng phát sáng.
3. Nền có chiều sâu: đỉnh có ánh màu, đáy gần đen, góc có cyan; không mảng phẳng một màu.
4. Thẻ đọc ra là kính: thấy vệt sáng mép trên + viền sáng + bóng; không phải hộp viền mảnh.
5. Chữ dễ đọc (tương phản ✓); neon không dùng cho đoạn chữ dài.
6. Vật thể đúng isometric (các cạnh song song, 3 mặt sáng/vừa/tối nhất quán hướng sáng trên-trái), không mờ nhoè, không bị cắt glow.
7. Linh vật vẫn chỉ một (nút nổi), không trùng màu nền tới mức chìm.
8. Trang vẫn một màn, không cuộn, khoảng cách theo MOBILE-STYLE-V3 §3.
9. Đặt 2 ảnh CHẾ ĐỘ SÁNG của hai linh vật cạnh nhau (thu nhỏ còn 1/4): vẫn nhận ra ngay là hai theme khác nhau (nền, thẻ, hero, nút đều khác màu).

## 10. Không làm
- Không đổi bố cục, thứ tự, số lượng khối khi đổi linh vật — chỉ chất liệu, ánh sáng, vật thể hero.
- Không glow ngoài khung cho nút tròn ở mép màn (GAME_RULES §12: lệch mép) — dùng `inset` hoặc bóng mờ không lan quá 2px ở cạnh.
- Không `backdrop-filter` trên phần tử lặp trong lưới/danh sách cuộn. Không hoạt ảnh `box-shadow`/`filter` liên tục (iPhone giật) — chỉ `transform/opacity`.
- Không bitmap cho nền/vật thể. Không thêm linh vật thứ hai làm hero. Không dùng màu neon làm nền cho vùng lớn (> 1 nút).
- Không vá màu trong từng tệp `m-*-v3.css`: mọi thứ đi qua token §2b; màn nào không ăn token thì sửa màn đó cho dùng biến, không viết hex.

## 11. Tệp sẽ tạo / sửa (giữ ≤ 400 dòng mỗi tệp)
| Tệp | Việc |
|---|---|
| `landing/ngoaingu/css/persona-neon.css` | Token §2/§2b, nền §3, chế độ sáng §7; nạp ngay sau `persona-theme.css` |
| `landing/ngoaingu/css/pn-glass.css` | Thẻ kính §5, nút, thanh tiến độ, sao; ánh xạ lên lớp sẵn có (`.ng-sit`, `.ng-lang`, thẻ chủ đề, `.pt-pop`, sheet) |
| `landing/ngoaingu/css/pn-toggle.css` | Công tắc §6 + `.m-seg` kính |
| `landing/ngoaingu/css/m-persona-neon.css` | Mobile ≤600px: thẻ hero trang chủ, vị trí vật thể §4; thêm vào danh sách `"*"` của `scripts/ngoaingu/m-pages/p1.json` |
| `landing/ngoaingu/js/persona-hero.js` | Chèn/đổi vật thể hero theo `data-persona`, chuyển động đổi linh vật; nghe sự kiện `storage` như persona-theme.js |
| `scripts/ngoaingu/gen-iso-hero.js` + `iso-objects.js` | Bộ sinh SVG isometric §4 + `assets/iso/preview.html` |
| `landing/ngoaingu/assets/iso/*.svg` | TỆP SINH |
| `scripts/ngoaingu/check-persona-diff.js` | Đo khác biệt màu giữa các linh vật §7 (puppeteer, sáng + tối) |
| `docs/CHECKLIST-NGOAINGU-PERSONA-NEON.md` | Danh sách việc khi bắt tay làm (theo thói quen task lớn có checklist) |

## 12. Tin học 10 — 6 bạn linh vật-theme (bộ chọn RIÊNG, không vào lưới 9 bạn Ngoại Ngữ)
Trang Tin học 10 đặt cứng `html[data-persona="<id>"]`; `js/persona-theme.js` (IDS/NAMES) KHÔNG đổi. Dữ liệu một chỗ: `js/th10-personas.js` (`window.TH10_PERSONAS`). Hue đo theo HLS; 6 bạn cách nhau ≥ 46°.
Không thể cách ≥ 25° với cả 9 bạn Ngoại Ngữ (chúng đã phủ gần hết vòng màu; thử ngẫu nhiên 300 nghìn bộ 6 hue cách nhau ≥ 45° chỉ được cách xa nhất ~11°), nên chọn bộ hue xa nhất rồi đo bằng check-persona-diff (ngưỡng §7 giữ nguyên): Cyber Fox đạt cả sáng + tối.
| id | Tên | Chủ đề sách | `--nx` | `--nk` | hue | Vật thể hero | Trạng thái |
|---|---|---|---|---|---|---|---|
| cyber-fox | Bit, chim cánh cụt (mặc định; id giữ `cyber-fox`) | 1 Máy tính và xã hội tri thức | `#4cb2fa` | `#122d3f` | 205 | Chip / bo mạch có mạch phát sáng | ĐÃ LÀM, đo ✓ |
| mang | Lưới, nhện đeo kính (thân teal #2AB5A5, gọng vàng) | 2 Mạng máy tính, Internet | `#cd42f0` | `#380a45` | 290 | Router phát sóng | ĐÃ LÀM, đo ✓ |
| ho-phap | Hộ Pháp, rùa ôm khiên (thân lục #5DAA3F, mai nâu, khiên đỏ-san hô) | 3 Đạo đức, pháp luật số | `#f5493d` | `#450e0b` | 4 | Khiên + ổ khoá | ĐÃ LÀM, đo ✓ |
| hoa-si | Hoạ Sĩ, mèo hồng đội mũ nồi navy, đeo kính (gọng cyan) | 4 Đồ hoạ, xử lí ảnh | `#f1e022` | `#3d3a05` | 56 | Bảng màu + bút | ĐÃ LÀM, đo ✓ |
| lap-trinh | Pi, rắn Python vàng #F4B820 đeo kính (gọng xanh đậm, π trên bụng) | 5 Python | `#0ff09d` | `#043d2a` | 158 | Màn hình dòng lệnh | ĐÃ LÀM, đo ✓ |
| huong-nghiep | La Bàn, cáo cam #F2701E cầm la bàn (không kính) | 6 Hướng nghiệp | `#4bf906` | `#143d06` | 107 | La bàn | ĐÃ LÀM, đo ✓ |
Cyber Fox: màu cam là thân (cùng hue cafe-order/pet-shop nên KHÔNG dùng làm neon); neon lấy theo bảng gốc của ảnh mẫu (xanh cyan-lam), sáng tương đối 0,40, chữ `#0b0d1a` trên nó 8,3:1.
Linh vật: Bit, chim cánh cụt chibi (thân navy #1B4A6B, mặt + bụng trắng, mỏ/chân cam, tai nghe cyan, `</>` trên bụng), dựng bằng `gen-rp-mascot.js` + `rp-mascot-penguin.js` (cùng khuôn mặt/lớp biểu cảm 9 bạn Ngoại Ngữ, viewBox 256 vuông); bản tĩnh `cyber-fox-{idle,happy,think,talk,head}.svg` do `rp-mascot-poses.js`. Id/tên tệp giữ `cyber-fox` để khung không hỏng.
Đo Cyber Fox: `check-persona-diff.js` có hằng `HARD` (bạn chỉ của Tin học, được thêm vào IDS khi đo).
Đợt 5 bạn còn lại (2026-12-18): 3 KHÔNG kính (Bit chim cánh cụt navy, Hộ Pháp rùa lục, La Bàn cáo cam) + 3 CÓ kính tròn gọng mảnh (Lưới nhện teal, Hoạ Sĩ mèo hồng, Pi rắn vàng). Màu thân đối lập với neon theme của chính nó (đỏ↔lục, tím↔teal, vàng↔hồng, mint↔vàng, lục chanh↔cam, cyan↔navy). Neon theme chỉnh bão hoà/đổi hue so với bảng đầu để qua check-persona-diff (sáng ΔE≥8 đỉnh): Hộ Pháp san hô → đỏ cà chua, Pi teal → mint-lục, Hoạ Sĩ/Lưới/La Bàn tăng bão hoà.
Bộ sinh: `rp-mascot-th10.js` (PAL + phụ kiện), `rp-mascot-th10a.js` (rùa, cáo), `rp-mascot-th10b.js` (nhện, mèo, rắn), `rp-mascot-glasses.js` (kính), `rp-bg-th10.js` (nền), `rp-iso-th10.js` (vật thể hero). `check-persona-diff.js` + `check-active-contrast.js` có hằng id Tin học để đo.
