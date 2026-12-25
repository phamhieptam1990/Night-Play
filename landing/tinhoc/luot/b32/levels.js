/* Sáu việc ca trực cuối (bài 32): mã Python hiện trong cảnh. Không dính three.js để robot kiểm chạy bằng node. */

export const SETUP = ['ho_ten = "Lan Hương"', "so = [5, 2, 9]", "cac_tu = ho_ten.split()"];
/* thẻ phát qua máy: lệnh và kiểu kết quả (l = danh sách, s = xâu) */
export const ITEMS = [
  { expr: "ho_ten.split()", kind: "l" }, { expr: '"-".join(cac_tu)', kind: "s" }, { expr: "so + [1]", kind: "l" },
  { expr: "ho_ten[0]", kind: "s" }, { expr: "so[1:3]", kind: "l" },
];
export const GUESTS = ["Nguyễn Thị Mai Hương", "Trần Văn An", "Lê Bảo"];
export const SPLIT = ["t = ho_ten.split()", 'print("Họ:", t[{h}])', "dem = t[1:{d}]", 'print("Đệm:", " ".join(dem))', 'print("Tên:", t[{n}])'];

export const PLANETS = ["Mặt Trăng", "Hỏa tinh", "Kim tinh", "Mộc tinh"];
const G = ["1.62", "3.711", "8.87", "24.79"];
export const weighLines = (p) => ["P0 = {P0}", 'ten = ["Trăng", "Hỏa", "Kim", "Mộc"]',
  `g = [${(p.s ? [...G.slice(1), G[0]] : G).join(", ")}]`, "i = {i}", "P = round(P0 * g[i] / 9.8, 1)", "print(ten[i], P)"];

export const YEARS = [1900, 2000, 2100, 2024];
export const LEAP = ["nam = {y}", "nhuan = nam % 400 == 0 or (", "    nam % 4 == 0 and nam % 100 != 0)", "if nhuan:",
  '    print("29/02: hợp lệ")', "else:", '    print("29/02: không hợp lệ")'];

export const PRIME = ["n = {n}", "la_nt = n > 1", "k = 2", "while k * k <= n:", "    if n % k == 0:", "        la_nt = False",
  "        break", "    k = k + 1", "print(k, la_nt)"];

export const BADGE_NAMES = ["Lan Hương", "Văn An", "Gia Bảo"];
export const BADGE_P0 = [392, 490, 588];
export const BADGE = ['ho_ten = "{t}"', "ten = ho_ten.split()[-1]", "P = round({P0} * 3.711 / 9.8, 1)", 'print(ten, "trên Hỏa tinh:", P, "N")'];

export const LEVELS = [
  {
    id: "sort", title: "Phát thẻ: danh sách hay xâu", sky: "evening",
    params: {}, ctl: {}, run: ["?", "Nhắc lại thẻ đang xét"],
    code: () => [...SETUP, "x = …", "print(x)"],
    intro: "Ca trực cuối! Mỗi thẻ ra ống nào?",
  },
  {
    id: "split", title: "Tách Họ, Đệm, Tên", sky: "cloudy",
    params: { g: 0, h: 1, d: "2", n: 0 }, ctl: { h: { options: [1, 0, -1] }, d: { options: ["2", "len(t) - 1", "len(t)"] }, n: { options: [0, 1, -1] } },
    code: () => SPLIT,
    src: (p) => `ho_ten = "${GUESTS[p.g]}"\n` + SPLIT.join("\n"),
    intro: "Đoàn khách đến. Chỉnh số cho đúng Họ, Đệm, Tên!",
    changed: (p) => `Khách: ${GUESTS[p.g]}. Chạy thử!`,
  },
  {
    id: "weigh", title: "Cân vũ trụ", sky: "evening", auto: true,
    params: { i: 0, s: 0, P0: 490 }, ctl: { P0: { options: [490, 392, 588] }, i: { options: [0, 1, 2, 3] } },
    code: weighLines,
    intro: "Vật nặng P0 trên Trái Đất. Chạm một hành tinh!",
  },
  {
    id: "leap", title: "Lật lịch tới 29/02", sky: "morning", run: ["Lật", "Lật tới ngày 29/02: chạy mã"],
    params: { y: 1900 }, ctl: { y: { options: YEARS } },
    code: () => LEAP,
    intro: "Cửa 29/02 chỉ mở vào năm nhuận. Lật thử!",
    changed: (p) => `Năm ${p.y}. Em đoán cửa mở hay khoá?`,
  },
  {
    id: "prime", title: "Cổng số nguyên tố", sky: "cloudy", run: ["↺", "Thử lại từ k = 2"],
    params: { n: 49 }, ctl: { n: { options: [49, 97, 91, 2] } },
    code: () => PRIME,
    intro: "Thử ước k = 2, 3… Gặp ước thì kéo phanh!",
    changed: (p) => `n = ${p.n}. Bắt đầu từ k = 2.`,
  },
  {
    id: "badge", title: "Huy hiệu tốt nghiệp", sky: "evening", run: ["▶", "In huy hiệu"],
    params: { t: BADGE_NAMES[0], P0: 490 }, ctl: { t: { options: BADGE_NAMES }, P0: { options: BADGE_P0 } },
    code: () => BADGE,
    intro: "Ghép hai máy cũ, rồi in huy hiệu của em.",
    changed: (p) => `${p.t}, nặng ${p.P0} N. Ghép máy rồi in!`,
  },
];
