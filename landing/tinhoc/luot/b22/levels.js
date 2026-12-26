/* Bảy việc của ga tàu (bài 22). Không dính three.js để robot kiểm chạy bằng node. */
export const GUESTS = ["An", "Bi", "Cò", "Na", "Vy"];
export const NUMS = [-2, 3, 0, 4];
export const SPEEDS = [3, 9, 1, 12, 5];
export const CREW = ["An", "Bi", "Cò", "Na", "Vy", "Tí"];
export const MAXCARS = 5;

export const pyList = (a) => "[" + a.map((v) => (typeof v === "string" ? `"${v}"` : v)).join(", ") + "]";
/* danh sách tên dài thì ngắt dòng trong ngoặc: vẫn là Python đúng */
const crewLines = (ids) => {
  const names = ids.map((i) => `"${CREW[i]}"`);
  if (names.length <= 3) return [`A = [${names.join(", ")}]`];
  return [`A = [${names.slice(0, 3).join(", ")},`, `     ${names.slice(3).join(", ")}]`];
};
export const crewIds = (s) => [...String(s)].map(Number).filter((n) => n < CREW.length).slice(0, MAXCARS);

export const LEVELS = [
  { id: "call", title: "Gọi khách", noRun: false, params: { i: 0 }, ctl: {},
    code: (p) => [`A = ${pyList(GUESTS)}`, `print(A[${p.i}])`], intro: "Ghế số 1 là toa thứ hai?! Chạm một toa." },
  { id: "back", title: "Đi ngược", noRun: true, params: { i: 1 }, ctl: {},
    code: (p) => [`A = ${pyList(NUMS)}`, `print(A[${p.i}])`], intro: "Kéo mũi tên lùi qua số 0 xem sao." },
  { id: "ghost", title: "Toa ma", noRun: true, params: { i: "len(A) - 1" }, ctl: {},
    code: (p) => [`A = ${pyList(NUMS)}`, `print(A[${p.i}])`], intro: "Đoàn có 4 toa. Thử gọi A[len(A)]!" },
  { id: "edit", title: "Đổi, nối, tháo", noRun: true, params: { k: 2, ops: [] }, ctl: {},
    code: (p) => [`A = ${pyList(NUMS)}`, ...p.ops], intro: "Chạm toa để chọn, rồi ra lệnh." },
  { id: "sum", title: "Soát vé", params: { c: ">" }, ctl: {},
    code: (p) => [`A = ${pyList(NUMS)}`, "S = 0", "for i in range(len(A)):", `    if A[i] ${p.c} 0:`, "        S = S + A[i]", "print(S)"],
    manual: true, intro: "Đạp bàn đạp: chỉ cộng toa dương." },
  { id: "max", title: "Cờ to nhất", params: { c: ">" }, ctl: {},
    code: (p) => [`A = ${pyList(SPEEDS)}`, "m, k = A[0], 0", "for i in range(1, len(A)):", `    if A[i] ${p.c} m:`, "        m = A[i]", "        k = i", "print(m, k)"],
    manual: true, intro: "Giơ cờ cho toa to nhất. Bấm ▶!" },
  { id: "crew", title: "Đoàn tàu lớp em", noRun: true, params: { crew: "" }, ctl: {},
    code: (p) => (p.crew ? [...crewLines(crewIds(p.crew)), "print(A[-2])"] : ["A = []", "# chạm tên bên dưới"]),
    intro: "Xếp đoàn tàu lớp em, ít nhất 3 bạn.", dareIntro: "Đố: A[-2] là ai? Chạm đúng toa." },
];
