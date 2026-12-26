# Trình chạy Python thu nhỏ (Tin học lớp 10)

## LÀM TIẾP TỪ ĐÂY
- XONG. b20 đã chuyển sang core/py.js (đợt 0). Dùng cho b16–b19, b21–b32 (TINHOC-CORE-KIT.md).
- Kiểm: `node scripts/ngoaingu/luot/check-py.js [số ngẫu nhiên] [hạt giống] [-v]` (khoảng 6 giây, mặc định 3000; so với python3 3.14). Không cần Chrome.

## Mốc
- [x] py.js (API), py-lex, py-parse, py-expr, py-check, py-run, py-call, py-value, py-ops, py-lib, py-method (landing/tinhoc/luot/core/)
- [x] scripts/ngoaingu/luot/check-py.js + check-py-{harness.py,corpus,edge,gen,api}
- [x] Lần chạy cuối: 0 khác biệt (mặc định và hạt giống 1, 2, 3 x 12000)

## API
- `run(mã, {host, inputs, maxSteps=2000, maxOps})` -> `{trace:[{line,vars,act}], error, errorInfo, vars, reprs, output}`
- `createProgram(mã, opts).next(dữ liệu)` -> `{type:"step"|"input"|"done", line, act, vars, fn, depth}`; có `.vars() .reprs() .output .error`
- `outcome(res)`, `pyError(tên, lời)`, `pyRange`, `pyMod`, `GARDEN_HOST`. line đếm từ 0.
- act.name: print, input, assign, test, next, done, def, enter, return, break, continue, del, pass, global, eval, hoặc tên hàm của trang (act.host = true).
- errorInfo.kind: python | unsupported (chưa hỗ trợ) | limit (chạm giới hạn).

## Chưa hỗ trợ (báo "chưa hỗ trợ", không chạy sai)
dict/set, f-string và %/format, lambda, class, import, try/raise/with/assert, nonlocal, yield, is, toán tử bit, :=, *args, chú thích kiểu,
gán/xoá lát cắt, số phức, key= của sort/max/min, biểu thức sinh ngoài sum/max/min/sorted/list/tuple/join, int() cơ số.

## Lệch đã biết
- `**` với số mũ không nguyên (khác 0.5) có thể lệch chữ số cuối so với Python.
- Giới hạn riêng: 2000 bước, 20000 phần tử, hàm lồng 100 lần (Python 1000), số 40000 bit.
