/* Bảy việc của trạm tưới: mã Python hiện trong cảnh, chỗ em chỉnh được. Không dính three.js để robot kiểm chạy bằng node.
   {tên} trong mã = chỗ chỉnh; { btn, text, tip } = dòng bấm được. */
export const BEDS = [20, 70, 35, 80];
/* ba tuần thời tiết; tuần nào cũng có luật đạt 7/7 ngày cây vui */
export const WEEKS = [
  ["nắng", "nắng", "mưa", "âm u", "nắng", "mưa", "nắng"],
  ["nắng", "âm u", "nắng", "mưa", "nắng", "nắng", "mưa"],
  ["âm u", "nắng", "mưa", "nắng", "mưa", "âm u", "nắng"],
];
export const DRY_DAY = { "nắng": 20, "âm u": 10, "mưa": -30 };
export const moodOf = (dat) => (dat > 70 ? "ung" : dat < 30 ? "kho" : "vui");
/* máy dọc thấp: luật cảnh 7 viết gọn kiểu một dòng (vẫn là Python đúng) để chừa chỗ cho vườn */
export const view = { short: false };
const list = (a) => `[${a.join(", ")}]`;

const weekRule = (rain) => view.short
  ? [...(rain ? ['if troi == "mưa": print("nghỉ")', "elif dat < {a}: tuoi({l})"] : ["if dat < {a}: tuoi({l})"]), 'else: print("nghỉ")']
  : [...(rain ? ['if troi == "mưa":', '    print("nghỉ")', "elif dat < {a}:"] : ["if dat < {a}:"]), "    tuoi({l})", "else:", '    print("nghỉ")'];
export const LEVELS = [
  {
    id: "lamp", title: "Mưa mà vẫn tưới?", sky: "rainy",
    params: { troi: "mưa", dat: 70, op: "<" },
    ctl: { troi: { options: ["mưa", "nắng", "âm u"] }, dat: { options: [10, 30, 50, 70, 90] }, op: { options: ["<", "<=", ">", ">=", "==", "!="] } },
    code: () => ['troi = "{troi}"', "dat = {dat}", 'print(troi == "mưa", dat {op} 50)'],
    intro: "Mưa mà robot vẫn tưới! Vặn trời, vặn đất.",
  },
  {
    id: "gate", title: "Khi nào robot đi?", sky: "cloudy",
    params: { troi: "mưa", dat: 30, op: "and", neg: "" },
    ctl: { troi: { options: ["mưa", "nắng"] }, dat: { options: [30, 70] }, op: { options: ["and", "or"] },
      neg: { options: ["", "not "], labels: { "": "(not)", "not ": "not" } } },
    code: () => ['troi = "{troi}"', "dat = {dat}", 'kho, nang = dat < 50, troi == "nắng"', "if {neg}kho {op} nang:", "    tuoi()"],
    intro: "Chạm đèn hoặc chữ để cổng mở.",
  },
  {
    id: "if", title: "Chỉ tưới luống khô", sky: "sunny",
    params: { op: "<", n: 90, els: 0, v: BEDS },
    ctl: { op: { options: ["<", ">"] }, n: { options: [10, 30, 50, 70, 90] } },
    code: (p) => [`for dat in ${list(p.v)}:`, "    if dat {op} {n}:", "        tuoi()",
      ...(p.els ? ["    else:", "        che()"] : []), { btn: "els", text: p.els ? "# có else" : "# chưa có else", tip: p.els ? "bỏ else" : "+ else" }],
    intro: "Tưới hết thì úng. Chỉnh điều kiện đi.",
  },
  {
    id: "indent", title: "Thụt vào, lùi ra", sky: "sunny",
    params: { in: 1 }, ctl: {},
    code: (p) => [`for dat in ${list(BEDS)}:`, "    if dat < 50:", "        tuoi()",
      { btn: "in", text: p.in ? "        cam_co()" : "    cam_co()", tip: p.in ? "⇤ lùi ra" : "⇥ thụt vào" }],
    intro: "Luống được tưới có cờ. Thử lùi cờ ra.",
  },
  {
    id: "elif", title: "Ba cổng xét đất", sky: "sunny",
    params: { dat: 15, swap: 0 }, ctl: { dat: { options: [15, 40, 70] } },
    code: (p) => {
      const hi = ["dat < 30", '    print("tưới nhiều")'], lo = ["dat < 50", '    print("tưới ít")'];
      const [a, b] = p.swap ? [lo, hi] : [hi, lo];
      return ["dat = {dat}", `if ${a[0]}:`, a[1], `elif ${b[0]}:`, b[1], "else:", '    print("nghỉ")'];
    },
    intro: "Luống rất khô chui qua ba cổng.",
  },
  {
    id: "meter", title: "Tiền sạc robot", sky: "evening",
    params: { k: 40 }, ctl: { k: { options: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150] } },
    code: () => ["k = {k}", "if k <= 50:", "    t = k*1.678", "elif k <= 100:", "    t = 83.9 + (k-50)*1.734",
      "else:", "    t = 170.6 + (k-100)*2.014", 'print(round(t), "nghìn đồng")'],
    intro: "Vặn số điện, xem bi lăn nhánh nào.",
  },
  {
    id: "week", title: "Luật của em", sky: "morning",
    params: { rain: 0, a: 30, l: 1, w: 0 }, ctl: { a: { options: [20, 30, 40, 50, 60, 70] }, l: { options: [1, 2, 3] } },
    code: (p) => [
      { btn: "rain", text: p.rain ? "# mưa: nghỉ" : "# chưa xét mưa", tip: p.rain ? "bỏ" : "+ luật mưa" },
      ...weekRule(p.rain)],
    intro: "Đặt luật, rồi thả một tuần trời.",
  },
];

/* dòng hiển thị + giá trị đang chọn -> mã chạy được (dòng bấm được chỉ đóng góp nếu là lệnh thật) */
export function source(lv, p) {
  return lv.code(p).map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => p[k]) : l.text)).join("\n");
}
export const HOST = { tuoi: { fn() {}, max: 1 }, che: { fn() {}, max: 0 }, cam_co: { fn() {}, max: 0 } };
/* một ngày của cảnh 7: chạy đúng luật bằng trình chạy Python rồi tính độ ẩm cuối ngày */
export function dayStep(run, lv, p, dat, troi) {
  const res = run(`troi = "${troi}"\ndat = ${dat}\n${source(lv, p)}`, { host: HOST });
  let liters = 0;
  for (const s of res.trace) if (s.act?.name === "tuoi") liters += s.act.args.length ? s.act.args[0] : 1;
  const after = Math.max(0, Math.min(100, dat + liters * 20 - DRY_DAY[troi]));
  return { res, liters, after, mood: moodOf(after) };
}
export function playWeek(run, lv, p) {
  let dat = 40;
  return WEEKS[p.w % WEEKS.length].map((troi) => {
    const d = dayStep(run, lv, p, dat, troi);
    const out = { troi, before: dat, ...d };
    dat = d.after;
    return out;
  });
}
