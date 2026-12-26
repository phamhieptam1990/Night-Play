# E. Ga tàu dữ liệu (b22–b25)
Cảnh chung: đường ray 3D (hoặc SVG), toa có số chỉ số; dây hạt chữ cho xâu; khối mã b20.
Cần `py.js` thêm: danh sách, xâu, chỉ số, cắt lát, len, phương thức.

## b22 · Danh sách
Ý: danh sách; chỉ số từ 0, âm; IndexError; sửa; append, del; duyệt, cộng dồn, lớn nhỏ.
Móc: "Ghế số 1 là toa thứ hai?!"
1. Chạm toa để gọi khách: `A[3]` mở cửa toa thứ tư → chỉ số từ 0.
2. Kéo kim chỉ số qua trái quá 0 → vòng sang đuôi tàu → `A[-1]` là toa cuối.
3. Gọi toa `A[len(A)]` → kim chỉ ra ray trống, còi IndexError → chỉ số tới len − 1.
4. Mở nóc toa thả hàng khác vào → sửa; móc thêm toa đuôi, tháo một toa → append, del.
5. Đạp bàn đạp cho robot soát vé đi từng toa, túi tiền dày dần → duyệt và cộng dồn (chỉ toa dương).
6. Giơ cờ "to nhất", cờ chuyển khi gặp toa to hơn → tìm lớn nhất, nhỏ nhất và vị trí.
7. Xếp đoàn tàu lớp em.
Gửi bạn: đoàn tàu + câu đố "A[-2] là ai?".
Sổ: Danh sách; Chỉ số; Chỉ số âm; IndexError; append và del; Duyệt; Lớn nhất.

```python
A = [-2, 3, 0, 4]
S = 0
for i in range(len(A)):
    if A[i] > 0:
        S = S + A[i]
print(S)   # 7
```

## b23 · Lệnh với danh sách
Ý: insert (cả ngoài phạm vi), remove (lần đầu, ValueError), in, xoá khi duyệt, append.
Móc: "Chen ngang hợp pháp."
1. Kéo toa mới xuống giữa hai toa → các toa sau lùi, số ghế đổi → `insert(k, x)`.
2. Thả toa ở tít ngoài đầu và đuôi (`insert(-10, 1)`, `insert(100, 2)`) → tự dính đầu/đuôi, không lỗi.
3. Hô tên hàng cần tháo (chạm chip) → chỉ toa đầu tiên trùng rời đi → `remove(x)`.
4. Hô tên không có → loa ga kêu ValueError.
5. Rọi đèn pin dọc tàu tìm số → đèn xanh True, hết tàu False → `x in A`.
6. Dọn toa âm: robot đi và xoá; bản luôn tiến bước để sót một toa → sau remove toa sau dồn lên.
7. Điều độ: biến đoàn A thành đoàn B bằng ít lệnh nhất.
Gửi bạn: thách bạn xếp ít lệnh hơn.
Sổ: append; insert; remove; in; Xoá khi duyệt.

```python
A = [1, 2, 6, 10]
A.insert(2, 5)
A.remove(1)
print(2 in A)   # True
print(A)        # [2, 5, 6, 10]
```

## b24 · Xâu kí tự
Ý: chỉ số, len; không sửa được (TypeError); cắt [a:b]; duyệt hai cách; kiểm tra xâu con; nối.
Móc: "Đổi một chữ trong tên: không được!"
1. Chạm từng hạt của "Python" → đọc s[0]…s[5], s[-1] → xâu là dãy có chỉ số.
2. Cố giật hạt đầu thay chữ khác → dây giữ chặt, TypeError → xâu không sửa được.
3. Đặt hai cái kéo cắt dây → lấy đoạn từ a tới trước b: `s[2:5]` là "tho".
4. Xâu chuỗi mới từ đoạn cắt + "XY" → muốn đổi thì tạo xâu mới.
5. Kéo cái rây dọc "81723", chỉ số lẻ rơi vào tô → `for ch in s`.
6. Trượt khung hai hạt dò "10" trong "0101" → khung sáng khi trùng; `"ab" in "ba"` tối → xâu con.
7. Làm vòng tay mật mã từ tên.
Gửi bạn: vòng tay chữ, bạn cắt ra từ giấu trong đó.
Sổ: Xâu; Chỉ số và len; Không sửa được; Cắt xâu; Duyệt; Xâu con.

## b25 · Lệnh với xâu
Ý: find (−1), split, join, pop, tách họ tên, tính tổng từ xâu nhập.
Móc: "Tên em bị máy đảo lộn."
1. Phóng kính tìm chạy dọc dây, dừng ở hạt đầu khớp → `find` cho vị trí; "AB" khác "ab" → −1.
2. Vuốt chém ở dấu cách → dây đứt thành toa từ → `split()`; hai dấu cách liền không sinh từ rỗng.
3. Đổi kéo sang dấu phẩy → đoạn ra khác → `split(",")`.
4. Chọn hạt nối rồi quàng các đoạn → `"-".join(ds)`.
5. Nhấc toa cuối (`pop`) làm Tên, nối phần còn lại làm Họ đệm.
6. Đổ "1 2.5 3" vào máy đếm tiền: chưa đổi số thì dính chùm, `float` thì ra 6.5.
7. Làm biệt danh từ họ tên.
Gửi bạn: bảng tên đảo kiểu Tây, kèm mã.
Sổ: find; split; join; Họ tên; Xử lí từng từ.

```python
ten = "Lê Văn An"
sline = ten.split()
last = sline.pop()
print(last, "|", " ".join(sline))   # An | Lê Văn
```

## Ý gốc → cảnh / sổ
| Bài | Ý bài gốc | Cảnh | Trang sổ |
|---|---|---|---|
| b22 | Danh sách, chỉ số 0…len−1, âm | 1, 2 | Danh sách; Chỉ số |
| b22 | IndexError | 3 | IndexError |
| b22 | Sửa, append, del | 4 | append và del |
| b22 | Duyệt range(len), cộng dồn | 5 | Duyệt |
| b22 | Lớn/nhỏ nhất; đoạn con | 6 | Lớn nhất ("Vì sao?": đoạn) |
| b23 | append, insert | 1, 2 | append; insert |
| b23 | remove, ValueError | 3, 4 | remove |
| b23 | in, index | 5 | in |
| b23 | Xoá khi duyệt; for k in A | 6 | Xoá khi duyệt |
| b23 | Fibonacci (ví dụ "Chạy thử") | không | append, "Vì sao?" |
| b24 | Xâu, chỉ số, len, IndexError, in | 1, 6 | Xâu; Chỉ số |
| b24 | Bất biến | 2, 4 | Không sửa được |
| b24 | s[a:b] | 3 | Cắt xâu |
| b24 | Duyệt hai cách, lọc số lẻ | 5 | Duyệt |
| b24 | Kiểm tra "10"; chèn xâu vào giữa | 4, 6 | Xâu con |
| b25 | find, −1 | 1 | find |
| b25 | split, dấu tách; join | 2–4 | split; join |
| b25 | pop, họ tên | 5 | Họ tên |
| b25 | Tổng các số trong xâu | 6 | Xử lí từng từ |
