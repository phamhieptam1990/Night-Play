/* Sáu đơn hàng của bài 31: mã Python hiện trong cảnh. Không dính three.js để robot kiểm chạy bằng node. */

export const BLOCKS = { a: "if m % k == 0:", b: "NT.append(k)", c: "m = m // k", d: "k = k + 1" };
export const SHUFFLED = ["d", "b", "a", "c"];
export const MACHINES = { tach: "tách thừa số", ucln: "tìm ƯCLN" };
export const PACK_N = [48, 60, 84, 100];
export const CARDS = ["-2", "0", "-7", "5"];

export const LOOP = (n) => [`m, k, NT = ${n}, 2, []`, "while m > 1:", "    if m % k == 0:", "        NT.append(k)", "        m = m // k",
  "    else:", "        k = k + 1", "print(NT)"];

export const blockLines = (l) => {
  const at = (i) => (l[i] ? BLOCKS[l[i]] : `# ô ${i + 1}`);
  return ["m, k, NT = 100, 2, []", "while m > 1:", "    " + at(0), "        " + at(1), "        " + at(2), "    else:", "        " + at(3), "print(NT)"];
};

export const PT2 = ["a, b, c = {a}, {b}, {c}", "if a == 0:", "    if b != 0:", '        print("x =", round(-c / b, 1))', "    elif c == 0:",
  '        print("Vô số nghiệm")', "    else:", '        print("Vô nghiệm")', "else:", "    d = b * b - 4 * a * c", "    if d > 0:", "        r = d ** 0.5",
  "        x1 = round((-b + r)/(2*a), 1)", "        x2 = round((-b - r)/(2*a), 1)", '        print("x1 =", x1, "x2 =", x2)', "    elif d == 0:",
  "        x = round(-b/(2*a), 1)", '        print("x kép =", x)', "    else:", '        print("Vô nghiệm")'];

export const GATE = ['a = float(input("a = "))', "{w} a <= 0:", '    print("Nhập lại!")', '    a = float(input("a = "))', 'print("Mở cổng, a =", a)'];

export const TACH = ["def tach(n):", "    k, NT = 2, []", "    while n > 1:", "        if n % k == 0:", "            NT.append(k)",
  "            n = n // k", "        else:", "            k = k + 1", "    return NT", "print(tach({n}))"];
export const UCLN = ["def ucln(a, b):", "    while b != 0:", "        a, b = b, a % b", "    return a", "print(ucln({n}, 18))"];

export const LEVELS = [
  {
    id: "brick", title: "Đơn 1: xếp gạch", sky: "sunny", run: ["▶", "Cho chương trình tự chạy"],
    params: { n: 100 }, ctl: { n: { options: [100, 60, 97] } },
    code: () => LOOP("{n}"),
    intro: "Đơn 1: tách 100 viên gạch. Chia thử cho k!",
    changed: (p) => `Đống mới: ${p.n} viên. Chia thử đi!`,
  },
  {
    id: "blocks", title: "Ráp đơn thành mã", sky: "morning", errors: true, run: ["▶", "Chạy mã vừa ráp"],
    params: { l: "" }, ctl: {},
    code: (p) => blockLines(p.l),
    intro: "Khối mã bị xáo. Chạm khối theo đúng thứ tự.",
  },
  {
    id: "fire", title: "Đơn pháo hoa", sky: "evening", run: ["Bắn", "Bắn pháo: chạy mã"],
    params: { a: 1, b: -2, c: -3 }, ctl: { a: { options: [1, -1, 0] }, b: { options: [-2, 2, 0] }, c: { options: [-3, 1, 0, 3] } },
    code: () => PT2,
    intro: "Đơn pháo hoa: nổ đúng chỗ chạm đất. Bắn thử!",
    changed: () => "Đường bay đổi rồi. Bắn thử!",
  },
  {
    id: "gate", title: "Đơn cổng tự động", sky: "cloudy", auto: true, errors: true, run: ["▶", "Chạy lại với các thẻ đã đưa"],
    params: { w: "if", q: "" }, ctl: { w: { options: ["if", "while"] } },
    code: () => GATE,
    src: (p) => GATE.join("\n"),
    intro: "Cổng chỉ nhận a > 0. Đưa thẻ số cho cổng!",
  },
  {
    id: "floor", title: "Đơn lát sàn", sky: "sunny", run: ["Cắt", "Cắt ô vuông lớn nhất: một vòng while"],
    params: { a: 48, b: 18 }, ctl: { a: { options: [48, 30, 36] }, b: { options: [18, 12, 27] } },
    code: () => ["a, b = {a}, {b}", "while b != 0:", "    a, b = b, a % b", "print(a)"],
    intro: "Lát sàn bằng ô vuông to nhất. Bấm Cắt!",
    changed: (p) => `Sàn mới ${p.a} × ${p.b}. Bấm Cắt!`,
  },
  {
    id: "pack", title: "Đóng gói cho bạn", sky: "morning", run: ["▶", "Cho máy chạy"],
    params: { m: "tach", n: 84 }, ctl: { n: { options: PACK_N } },
    code: (p) => (p.m === "tach" ? TACH : UCLN),
    intro: "Chọn một máy em vừa ráp, rồi đóng gói.",
    changed: (p) => `Máy ${MACHINES[p.m]} nhận số ${p.n}.`,
  },
];
