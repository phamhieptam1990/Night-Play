# F. Xưởng phần mềm (b26–b32, b34)
Cảnh chung: xưởng máy hàm (phễu, ống ra, phòng kính) và bàn thử đèn xanh/đỏ; khối mã b20.
Mạch: làm máy → cho ăn → phòng kín → máy hỏng → thử máy → nhận đơn → ca trực → giao sản phẩm.
Cần `py.js` thêm: def, return, global, lỗi có tên, break.

## b26 · Hàm
Ý: hàm có sẵn; def, tham số, thân; gọi; return và None; dùng lại (prime); đủ đối số.
Móc: "Chép 8 lần một đoạn mã? Thôi."
1. Thả đồ vào các máy bán sẵn `abs`, `len`, `int`, `round` → đồ ra khác → hàm có sẵn.
2. Kéo dòng lệnh vào vỏ máy, dán tên `def f(x):` → máy mới nằm im → định nghĩa chưa chạy.
3. Thả số 5 vào phễu, kéo cần → x = 5, ra 10 → gọi hàm.
4. Hai máy giống nhau: một `print`, một `return`; hứng ống ra → máy print cho giỏ rỗng None.
5. Đóng máy `prime` một lần, đổ 1…20 qua → 8 số nguyên tố lọt sàng → dùng lại.
6. Đặt tên và lắp máy riêng của em.
Gửi bạn: link máy bí ẩn, bạn thả số đoán công thức.
Sổ: Hàm có sẵn; def; Gọi hàm; return; print khác return.

```python
def prime(n):
    C = 0
    for k in range(1, n):
        if n % k == 0:
            C = C + 1
    return C == 1
print([n for n in range(1, 21) if prime(n)])
```

## b27 · Tham số của hàm
Ý: tham số/đối số; theo thứ tự; đủ số lượng (TypeError); đối số là biểu thức; ví dụ f_sum, gộp xâu.
Móc: "Máy pha trà: đường vào ống sữa."
1. Máy ba phễu dán nhãn a, b, c; thả ba viên → nhãn là tham số, viên là đối số.
2. Kéo đổi hai viên trong `chia(12, 4)` → 3.0 hoá 0.33 → đúng thứ tự.
3. Thả thiếu hoặc thừa một viên rồi kéo cần → máy khựng, TypeError.
4. Thả cả phép `x + 1` → phễu tính xong mới nuốt.
5. Gạt công tắc b của máy `f_sum(A, b)` → cộng tất cả (−2) hay chỉ số dương (4).
6. Pha món của em: máy gộp hai xâu xen kẽ tên em với tên bạn.
Gửi bạn: "tên lai" hai đứa kèm mã.
Sổ: Tham số; Đối số; Thứ tự; Đủ đối số; Đối số là biểu thức.

```python
def f_sum(A, b):
    s = 0
    for x in A:
        if b == 0 or x > 0:
            s = s + x
    return s
A = [1, -2, 3, -4]
print(f_sum(A, 0), f_sum(A, 1))   # -2 4
```

## b28 · Phạm vi của biến
Ý: cục bộ (cả tham số) / toàn cục; hàm đọc được biến ngoài; NameError; global; cùng tên khác biến.
Móc: "Hai biến tên t. Ai thật?"
1. Sân ngoài có hộp t = 10; chạm gọi hàm → một phòng kính dựng lên, biến trong đó hiện ra.
2. Chạy `t = n + 1` trong phòng → hộp t mới mọc trong phòng, t ngoài không đổi.
3. Từ trong phòng chạm vào biến ngoài sân → đọc được qua kính.
4. Phòng đóng, em thò tay tìm `b` → trống, NameError.
5. Cắm thẻ `global t` → không mọc hộp mới; tay robot luồn ra sửa hộp ngoài sân.
6. Đoán bằng cách đặt cờ lên hộp nào sẽ đổi, rồi chạy xem.
Gửi bạn: câu đố hai biến trùng tên.
Sổ: Cục bộ; Toàn cục; NameError; global; Che biến.

```python
t = 10
def f(n):
    t = n + 1
    return t
print(f(5), t)   # 6 10
```

## b29 · Nhận biết lỗi
Ý: cú pháp, ngoại lệ, logic; các mã lỗi; đọc tên lỗi và dòng.
Móc: "Máy không kêu. Vẫn sai."
1. Chạm ▶ ba cỗ máy hỏng: không nổ máy / chết giữa đường / chạy êm ra số bậy → ba loại lỗi.
2. Kéo dán dấu `)` bị rơi → máy đầu nổ → lỗi cú pháp chặn trước khi chạy.
3. Vặn dữ liệu nhập: "7 2" chạy; "7 0", "7", "a 2" khói mỗi kiểu → ZeroDivisionError, IndexError, ValueError.
4. Bắt sáu loại "bọ lỗi" bằng cách gây ra nó → vào lọ có nhãn (NameError, TypeError, thụt lề…).
5. Đếm kẹo cùng máy `range(3)`: tay đếm 6, máy báo 3 → chỉnh `range(1, 4)`.
6. Gài một lỗi vào máy tốt cho bạn tìm.
Gửi bạn: link máy gài bọ.
Sổ: Ba loại lỗi; Lỗi cú pháp; Ngoại lệ và mã lỗi; Lỗi logic; Đọc thông báo.

## b30 · Kiểm thử và gỡ lỗi
Ý: bộ test (vào, mong đợi); biên và ngoài miền; in trung gian, điểm dừng; test lại; ƯCLN; chèn.
Móc: "Test qua 3 lần. Vẫn có bọ."
1. Ném điểm 5, 9 vào máy xếp loại → đèn xanh, bọ vẫn cười → test qua chưa hết lỗi.
2. Trượt thước điểm sát 8 → đèn đỏ đúng chỗ ranh giới → test biên, cả 0, 10, ngoài miền.
3. Cắm cờ dừng vào một dòng → máy đứng hình, soi được `diem` → thấy `8 > 8` sai.
4. Đổi chip `>` thành `>=`, chạy lại cả dãy đèn → test lại.
5. Gắn loa `print(m, n)` vào máy ƯCLN 20, 16 → nghe từng cặp tới 4.
6. Máy xếp bài chèn: lá đầu không bao giờ nhúc nhích → sửa `j > 1` thành `j > 0`.
7. Viết bộ 4 test bắt được bọ bạn gài.
Gửi bạn: bộ test của em đấu máy của bạn.
Sổ: Kiểm thử; Test biên; Điểm dừng, in trung gian; Test lại.

```python
def loai(diem):
    if diem >= 8:
        return "Giỏi"
    return "Chưa giỏi"
print(loai(8), loai(7.5))
```

## b31 · Thực hành viết chương trình
Ý: phân tích thừa số; phương trình bậc hai đủ trường hợp; nhập lại bằng while; Euclid chia dư.
Móc: "Ba đơn hàng. Khách đang đợi."
1. Đơn xếp gạch: chạm thử chia đống 100 viên cho k → chia đều thì tách, không thì k tăng → 2·2·5·5.
2. Ráp đơn đó thành mã từ các khối đã xáo → chạy trên đúng đống gạch.
3. Đơn pháo hoa: vặn a, b, c, quỹ đạo cắt mặt đất 2, 1, 0 điểm → ba nhánh delta.
4. Đơn cổng: khách nhập a = 0, cổng bắt nhập lại tới khi hợp lệ → `while`.
5. Đơn lát sàn: cắt hình vuông lớn nhất khỏi 48×18 tới hết → `a, b = b, a % b` ra 6.
6. Chọn một máy vừa ráp, đóng gói cho bạn.
Gửi bạn: link máy nhận số của bạn.
Sổ: Phân tích thừa số; Xét đủ trường hợp; Nhập lại; Euclid.

```python
a, b = 48, 18
while b != 0:
    a, b = b, a % b
print(a)   # 6
```

## b32 · Ôn tập Python
Ý: split, join, lát; hai danh sách song song; năm nhuận; break và thử tới căn bậc hai.
Móc: "Ca trực cuối của xưởng."
1. Phát thẻ: thả họ tên qua máy, chọn ống ra "danh sách" hay "xâu" → biết kiểu kết quả.
2. Nối dây tách Họ, Đệm, Tên cho đoàn khách.
3. Cân vũ trụ: chạm hành tinh, hai dãy tên và g cùng sáng một chỉ số → P = 490·g/9.8.
4. Lật lịch tới 29/02 của 1900, 2000, 2100 → cửa mở hay khoá theo luật nhuận.
5. Cổng số nguyên tố: tự tay thử k = 2, 3…; gặp ước thì kéo phanh → `break`, chỉ tới `k*k <= n`.
6. Huy hiệu tốt nghiệp: ghép máy từ các cảnh cũ.
Gửi bạn: cân nặng của em trên sao Hoả.
Sổ: Xâu và danh sách; Danh sách song song; Năm nhuận; break, căn bậc hai.

```python
n = 49
k = 2
while k * k <= n:
    if n % k == 0:
        break
    k = k + 1
print(k)   # 7
```

## b34 · Nghề phát triển phần mềm (chuyện có lựa chọn)
Ý: 7 công đoạn; vai trò; tố chất; kiểm thử; bảo trì mở vòng mới; lĩnh vực; nhân lực thay đổi.
Móc: "Cô căng tin muốn một cái app."
1. Chọn câu hỏi cô bán hàng → thiếu hỏi thì về sau app sai → khảo sát, phân tích.
2. Vẽ màn hình bằng cách xếp nút → cô bấm thử bản giấy → thiết kế.
3. Chia việc: kéo đầu việc cho lập trình viên, kĩ sư, quản lí dự án; giao nhầm thì trễ hạn.
4. Bỏ qua thử app hay không: bỏ thì giờ ra chơi app sập → kiểm thử.
5. Cài cho cô, chỉ cô dùng → chuyển giao; tua một tháng, có món mới → bảo trì, vòng mới.
6. Xem lại dây bảy đốt đã đi, chạm đốt nào tua về đó.
7. Nhận thẻ vai hợp cách em vừa chọn (gợi ý, không chấm).
Gửi bạn: thẻ vai của em, rủ bạn lập đội.
Sổ: Bảy công đoạn; Vai trò; Tố chất; Cơ hội nghề (thay đổi theo thời gian).

## Ý gốc → cảnh / sổ
| Bài | Ý bài gốc | Cảnh | Trang sổ |
|---|---|---|---|
| b26 | Hàm có sẵn abs, round, len, int, ord, chr | 1 | Hàm có sẵn |
| b26 | def, thân thụt lề, gọi | 2, 3 | def; Gọi hàm |
| b26 | return, None | 4 | return |
| b26 | Dùng lại prime; đủ đối số | 5 | def, "Vì sao?" |
| b27 | Tham số, đối số | 1 | hai trang |
| b27 | Thứ tự; đủ; biểu thức | 2–4 | Thứ tự; Đủ đối số |
| b27 | f_sum, gộp xâu | 5, 6 | "Vì sao?" |
| b28 | Cục bộ, toàn cục, đọc được | 1–3 | Cục bộ; Toàn cục |
| b28 | NameError | 4 | NameError |
| b28 | global; che biến; biến ngoài không đổi | 2, 5, 6 | global; Che biến |
| b29 | Ba loại lỗi | 1, 2 | Ba loại |
| b29 | Sáu mã lỗi, đọc dòng | 3, 4 | Mã lỗi |
| b29 | Lỗi logic range(3) | 5 | Lỗi logic |
| b30 | Kiểm thử, test biên, ngoài miền | 1, 2 | Kiểm thử; Test biên |
| b30 | Điểm dừng, chạy từng bước, in trung gian | 3, 5 | Gỡ lỗi |
| b30 | Test lại | 4 | Test lại |
| b30 | ƯCLN trừ dần; lỗi chèn; cộng xâu | 5, 6 | "Vì sao?" (cộng xâu: b18) |
| b31 | Thừa số | 1, 2 | Thừa số |
| b31 | Bậc hai, a = 0 | 3 | Đủ trường hợp |
| b31 | Nhập lại | 4 | Nhập lại |
| b31 | Euclid | 5 | Euclid |
| b32 | split, join, lát, upper | 1, 2 | Xâu và danh sách |
| b32 | Hai danh sách song song, P = P0·g/9.8 | 3 | Song song |
| b32 | Năm nhuận | 4 | Năm nhuận |
| b32 | break, căn bậc hai | 5 | break |
| b34 | Bảy công đoạn nối kết quả | 1–6 | Bảy công đoạn |
| b34 | Ba vai; tố chất; quản lí bao trùm | 3, 7 | Vai trò; Tố chất |
| b34 | Lĩnh vực, nhu cầu thay đổi | 7 | Cơ hội nghề |
