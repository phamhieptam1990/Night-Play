/* Kiểm bộ thông dịch Python tối giản (landing/tinhoc/engine/js/th-py-*.js) so với python3 thật nếu có.  node scripts/ngoaingu/test-th-py.js  (chỉ in lỗi) */
const fs = require("fs"), path = require("path"), cp = require("child_process");
global.window = global;
const D = path.join(__dirname, "..", "..", "landing/tinhoc/engine/js/");
["lex", "fstr", "parse", "lib", "built", "eval"].forEach((f) => require(D + "th-py-" + f + ".js"));
const P = global.TH.py;
let hasPy = true;
try { cp.execFileSync("python3", ["--version"]); } catch (e) { hasPy = false; }
const C = [
  ['print(12)\nprint(10, 3.4 + 4.1, "hòa bình")\nprint("3 + 7 =", 3+7)'],
  ['print("13 + 10*3/2 - 3*2 = ", 13 + 10*3/2 - 3*2)'],
  ["print(7/2, 7//2, 7%2, -7//2, -7%3, 2**10, 2**-1, 7.5//2, 7.5%2)"],
  ["print(2**100, 10**20 + 1)"],
  ['a = int(input())\nb = float(input())\nprint(a + b, type(a), type(b))', "3\n4.5"],
  ['ten = input("Tên: ")\ntuoi = int(input("Tuổi: "))\nprint("Bạn", ten, tuoi, "tuổi")', "Hòa Bình\n15"],
  ["x = 5\nprint(x > 3 and x < 10, x == 5 or x == 6, not x == 5, 1 < x <= 5)"],
  ["n = int(input())\nif n % 2 == 0:\n    print('chẵn')\nelse:\n    print('lẻ')", "7"],
  ["d = 6.5\nif d >= 8:\n    print('Giỏi')\nelif d >= 6.5:\n    print('Khá')\nelif d >= 5:\n    print('TB')\nelse:\n    print('Yếu')"],
  ["for i in range(5):\n    print(i, end=' ')\nprint()"],
  ["for i in range(2, 10, 3):\n    print(i)\nfor j in range(5, 0, -2):\n    print(j)"],
  ["for i in range(1, 4):\n    for j in range(1, 4):\n        print(i, 'x', j, '=', i * j)"],
  ["for c in 'Python':\n    print(c, end='-')\nprint()\nfor x in [3, 1, 2]:\n    print(x * 2)"],
  ["i = 0\ns = 0\nwhile i < 10:\n    i += 1\n    if i % 2 == 0:\n        continue\n    if i > 7:\n        break\n    s += i\nprint(s, i)"],
  ["n = 684500\nngay = n // 86400\nr = n % 86400\nprint(ngay, r // 3600, r % 3600 // 60, r % 60)"],
  ["a = [3, 1, 2]\na.append(5)\nprint(a, len(a), a[0], a[-1], a[1:3], a[::-1], a[:2])"],
  ["a = [5, 2, 9]\na.sort()\nprint(a)\na.sort(reverse=True)\nprint(a, sorted([3,1,2]), sum(a), max(a), min(a))"],
  ["a = [1, 2, 3]\na[1] = 20\na.insert(0, 9)\nprint(a, a.pop(), a, a.index(20), 20 in a, 7 not in a)"],
  ["s = 'Xin chào'\nprint(len(s), s.upper(), s.lower(), s[0], s[-1], s[2:5], s + '!', s * 2)"],
  ["s = 'a,b,c'\nprint(s.split(','), '-'.join(['x', 'y']), s.replace(',', ';'), 'abc'.find('c'), ' hi '.strip())"],
  ["def tong(a, b):\n    return a + b\nprint(tong(2, 3))\nprint(tong(1.5, 2))"],
  ["def gt(n):\n    if n <= 1:\n        return 1\n    return n * gt(n - 1)\nprint(gt(10), gt(25))"],
  ["def chao(ten='bạn'):\n    print('Chào', ten)\nchao()\nchao('Hoa')"],
  ["x = 10\ndef f():\n    global x\n    x = 20\nf()\nprint(x)"],
  ['ten = "Hoa"\ntuoi = 15\nprint(f"{ten} {tuoi + 1} tuổi, {3.14159:.2f} {tuoi:>5}|{ten:<6}|{ten:^7}|{1234567:,}")'],
  ['print("{} có {} tuổi".format("Hoa", 15), "{0}{1}{0}".format("a", "b"), "{:.1f}".format(2.25))'],
  ["print(round(2.5), round(3.5), round(2.675, 2), round(-0.5), round(1234.5678, 1), abs(-4), abs(-2.5))"],
  ["print(min(3, 1, 2), max(1.5, 2), sum([1, 2.5]), int(3.9), int(-3.9), float(3), str(5) + 'x', bool(0), bool('a'))"],
  ["print(0.1 + 0.2, 1/3, 1e20, 1e-5, 2.0**0.5, 100.0, 1e16, 3.0e5, 123456789.123)"],
  ["print([1, 'a', 2.0, True, None, (1, 2), (3,)])"],
  ["print('a' < 'b', [1, 2] == [1, 2], (1, 2) < (1, 3), 'abc' == 'abc', 1 == 1.0, True + 1)"],
  ["import math\nprint(math.sqrt(16), math.pi, math.floor(2.7), math.ceil(2.1), math.gcd(12, 18))"],
  ["from math import sqrt\nprint(sqrt(2))"],
  ["a, b = 1, 2\na, b = b, a\nprint(a, b)\nfor i, c in enumerate('ab'):\n    print(i, c)"],
  ["print([x * x for x in range(5)], [x for x in range(10) if x % 3 == 0], list(range(3)), list('ab'))"],
  ["x = 5\nprint('lớn' if x > 3 else 'nhỏ')\nprint(chr(65), ord('a'), bin(10), hex(255), divmod(17, 5), pow(2, 5))"],
  ['print("""Dòng 1\nDòng 2""")\nprint("a\\tb\\\\c", \'it\\\'s\', repr("a\'b"))'],
  ["print(\"Ab\" * 0, 'abc'[1], 'abc'.isdigit(), '12'.isdigit(), 'hello world'.title(), 'x'.center(5, '*'))"],
  ["a = [1, 2]\nb = a\nb.append(3)\nprint(a, a is b)\nc = a.copy()\nc.append(4)\nprint(a, c)"],
  ["print(sep='', end='')\nprint(1, 2, sep=', ')\nprint('a', 'b', end='!\\n')"],
  ["print(int('12') + 1, float('3.5') * 2, int(True), str(3.0), str([1]), len(range(10)), int('ff', 16))"],
  // lỗi (so với python: cả hai phải lỗi)
  ["print(x)", null, "NameError"],
  ["print('a' + 1)", null, "TypeError"],
  ["print(1 / 0)", null, "ZeroDivisionError"],
  ["print(int('abc'))", null, "ValueError"],
  ["a = [1]\nprint(a[5])", null, "IndexError"],
  ["if 1 == 1\n    print(1)", null, "SyntaxError"],
  ["if x = 1:\n    pass", null, "SyntaxError"],
  ["print('abc)", null, "SyntaxError"],
  ["print(1\nx = 2", null, "SyntaxError"],
  ["for i in range(3):\nprint(i)", null, "SyntaxError"],
  ["x = 1\n  y = 2", null, "SyntaxError"],
  ["x = input()", "", "EOFError"],
  ["while True:\n    pass", null, "StepLimit", true],
  ["def f(n):\n    return f(n + 1)\nf(0)", null, "RecursionError"],
  ["Print(1)", null, "NameError"],
  ["s = 'abc'\ns[0] = 'x'", null, "TypeError"],
  ["print(len(5))", null, "TypeError"],
];
let fail = 0, n = 0;
function py(src, inp) {
  const r = cp.spawnSync("python3", ["-I", "-c", src], { input: inp || "", encoding: "utf8", timeout: 5000 });
  return { out: r.stdout, err: r.status !== 0 };
}
C.forEach(([src, inp, errKind, noPy], i) => {
  n++;
  const r = P.run(src, { inputs: inp || "", echoInput: false });
  let msg = "";
  if (errKind) {
    if (!r.error) msg = "cần lỗi " + errKind + " nhưng chạy được";
    else if (r.error.kind !== errKind) msg = "lỗi " + r.error.kind + " ≠ " + errKind + ": " + r.error.msg;
    else if (!r.error.line || !/[a-zàáạảãâăđêôơưéèíóòúùý]/i.test(r.error.msg)) msg = "thiếu dòng/thông báo";
    if (!msg && hasPy && !noPy && !py(src, inp).err) msg = "python thật không lỗi";
  } else if (r.error) msg = "lỗi: " + r.error.kind + " dòng " + r.error.line + ": " + r.error.msg;
  else if (hasPy) {
    const p = py(src, inp);
    if (p.err) msg = "python thật lỗi (ca sai?)";
    else if (p.out !== r.out) msg = "khác python:\n--- python\n" + p.out + "--- ta\n" + r.out;
  }
  if (msg) { fail++; console.log("CA " + (i + 1) + " FAIL: " + JSON.stringify(src).slice(0, 90) + "\n  " + msg); }
});
/* trace */
const t = P.run("x = 1\nfor i in range(2):\n    x += i\nprint(x)", { trace: true });
if (t.error || t.events.length < 6 || t.events[0].line !== 1 || !t.events[t.events.length - 1].end) { fail++; console.log("TRACE FAIL", JSON.stringify(t.events.map((e) => e.line))); }
n++;
if (fail) { console.log(fail + "/" + n + " ca lỗi"); process.exit(1); }
if (process.argv.includes("-v")) console.log("✓ " + n + " ca đạt" + (hasPy ? " (so với python3)" : " (không có python3)"));
