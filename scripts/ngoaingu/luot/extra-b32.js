// b32: mọi đoạn mã hiện trên màn (cảnh, sổ tay, bản chữ) so với python3 thật; bàn phím, giảm chuyển động, fps CPU chậm 4×.
// node extra-b32.js [py]
const path = require("path"), fs = require("fs");
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");
const { combos, fill, python, browse } = require("./extra-order-lib.js");

async function cases() {
  const L = await import(ROOT + "/b32/levels.js"), out = [];
  const code = (lines, v) => lines.join("\n").replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  const by = Object.fromEntries(L.LEVELS.map((l) => [l.id, l]));
  for (const it of L.ITEMS) out.push(["thẻ " + it.expr, [...L.SETUP, `x = ${it.expr}`, "print(x)", "print(type(x) == list)"].join("\n")]);
  const sp = by.split;
  for (const v of combos({ g: [0, 1, 2], h: sp.ctl.h.options, d: sp.ctl.d.options, n: sp.ctl.n.options })) out.push(["tách", code(sp.src(v).split("\n"), v)]);
  for (const v of combos({ i: [0, 1, 2, 3], s: [0, 1], P0: by.weigh.ctl.P0.options })) out.push(["cân", code(L.weighLines(v), v)]);
  for (const y of L.YEARS) out.push(["lịch", code(L.LEAP, { y })]);
  for (const n of by.prime.ctl.n.options) out.push(["cổng", code(L.PRIME, { n })]);
  for (const v of combos({ t: L.BADGE_NAMES, P0: L.BADGE_P0 })) out.push(["huy hiệu", code(L.BADGE, v)]);
  /* sổ: pages.js dính three.js nên đọc riêng phần SRC, QUIZ từ tệp */
  const text = fs.readFileSync(`${ROOT}/b32/so/pages.js`, "utf8");
  const part = text.slice(text.indexOf("const NAMES"), text.indexOf("const scene = "));
  const { SRC, QUIZ } = new Function(part.replace(/export /g, "") + "; return { SRC, QUIZ };")();
  for (const v of combos({ t: [0, 1], o: [0, 1, 2] })) out.push(["sổ xâu", fill(SRC.string(v), v)]);
  for (const i of [0, 1, 2, 3]) out.push(["sổ song song", fill(SRC.pair(), { i })]);
  for (const y of [2000, 1900, 2100, 2024]) out.push(["sổ nhuận", fill(SRC.leap(), { y })]);
  for (const n of [49, 97, 91]) out.push(["sổ break", fill(SRC.break(), { n })]);
  for (const [id, q] of Object.entries(QUIZ)) out.push(["sổ " + id, q.join("\n")]);
  for (const m of fs.readFileSync(`${ROOT}/b32/sotay.js`, "utf8").matchAll(/export const \w+ = `([^`]*)`/g)) out.push(["bản chữ", m[1]]);
  return out;
}

(async () => {
  const fail = [], errs = [], out = {};
  out.python = await python(await cases(), fail);
  if (process.argv[2] === "py") return console.log(JSON.stringify({ ...out, fail }));
  await browse({ bai: "b32", fail, errs }, async ({ open, cap, sleep }) => {
    /* bàn phím: mũi tên đổi chip, không lật cảnh; Enter trên nút chạy */
    let pg = await open(3);
    await pg.focus('[data-k="ctl-y"]'); await pg.keyboard.press("ArrowUp"); await sleep(600);
    await pg.focus('[data-k="run"]'); await pg.keyboard.press("Enter"); await sleep(3500);
    out.kbd = [await pg.evaluate(() => window.__luot.floor), await cap(pg)];
    if (out.kbd[0] !== 4 || !out.kbd[1].startsWith("2000 chia hết")) fail.push("bàn phím: " + out.kbd);
    await pg.close();
    pg = await open(2, { motion: true });
    await pg.focus('[data-k="p1"]'); await pg.keyboard.press("Enter"); await sleep(2500);
    out.reduce = await cap(pg);
    if (!out.reduce.startsWith("✓ i = 1")) fail.push("giảm chuyển động: " + out.reduce);
    await pg.close();
    /* lật cảnh giữa lúc đang chạy thì dừng hẳn */
    pg = await open(0);
    await pg.evaluate(() => document.querySelector('[data-k="to-l"]').click()); await sleep(150);
    await pg.evaluate(() => window.__luot.pager.go(1)); await sleep(2500);
    out.left = await cap(pg);
    if (!out.left.startsWith("Đoàn khách")) fail.push("vòng cũ còn chạy: " + out.left);
    await pg.close();
    out.fps = {};
    for (const [i, k] of [[0, "to-l"], [1, "run"], [2, "p3"], [3, "run"], [4, "kinc"], [5, "part0"]]) {
      pg = await open(i, { slow: true });
      await pg.evaluate((k) => document.querySelector(`[data-k="${k}"]`).click(), k);
      await sleep(5000);
      const s = await pg.evaluate(() => window.__luot.stats);
      out.fps[i + 1] = `${s.fps}fps ${s.calls}lệnh`;
      if (s.fps < 50) fail.push(`fps cảnh ${i + 1}: ${s.fps}`);
      await pg.close();
    }
  });
  console.log(JSON.stringify({ ...out, fail: fail.slice(0, 20), errs: errs.slice(0, 6) }));
})();
