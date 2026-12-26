// b31: mọi đoạn mã hiện trên màn (cảnh, sổ tay, bản chữ) so với python3 thật; bàn phím, giảm chuyển động, fps CPU chậm 4×.
// node extra-b31.js [py]
const path = require("path"), fs = require("fs");
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");
const { combos, fill, python, browse } = require("./extra-order-lib.js");

async function cases() {
  const L = await import(ROOT + "/b31/levels.js"), out = [];
  const code = (lines, v) => lines.join("\n").replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  const by = Object.fromEntries(L.LEVELS.map((l) => [l.id, l]));
  for (const n of by.brick.ctl.n.options) out.push(["gạch " + n, code(L.LOOP("{n}"), { n })]);
  /* ráp khối: mọi thứ tự, kể cả kẹt và chạy mãi (chạy mãi không đưa cho python) */
  const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
  for (const p of perms(["a", "b", "c", "d"])) out.push(["khối " + p.join(""), L.blockLines(p.join("")).join("\n"), { loop: true }]);
  for (const v of combos({ a: by.fire.ctl.a.options, b: by.fire.ctl.b.options, c: by.fire.ctl.c.options })) out.push(["pháo", code(L.PT2, v)]);
  const cards = L.CARDS, seq = [...cards.map((a) => [a]), ...combos({ a: cards, b: cards }).map((v) => [v.a, v.b]), ["-2", "0", "5"], ["-7", "-2", "0", "5"]];
  for (const w of ["if", "while"]) for (const q of seq) out.push([`cổng ${w} ${q}`, code(L.GATE, { w }), { inputs: q }]);
  for (const v of combos({ a: by.floor.ctl.a.options, b: by.floor.ctl.b.options })) out.push(["sàn", code(by.floor.code(), v)]);
  for (const n of L.PACK_N) out.push(["gói tách " + n, code(L.TACH, { n })], ["gói ƯCLN " + n, code(L.UCLN, { n })]);
  /* sổ: pages.js dính three.js nên đọc riêng phần SRC, QUIZ từ tệp */
  const text = fs.readFileSync(`${ROOT}/b31/so/pages.js`, "utf8");
  const part = text.slice(text.indexOf("export const SRC"), text.indexOf("const scene = "));
  const { SRC, QUIZ } = new Function(part.replace(/export /g, "") + "; return { SRC, QUIZ };")();
  for (const v of combos({ n: [100, 12, 7] })) out.push(["sổ thừa số", fill(SRC.factor(), v)]);
  for (const v of combos({ a: [1, 0], b: [-2, 0, 2], c: [-3, 1, 3] })) out.push(["sổ trường hợp", fill(SRC.cases(), v)]);
  for (const x of [-2, 0, 7]) out.push(["sổ nhập lại", fill(SRC.retry(), { x }), { inputs: [String(x), "5"] }]);
  for (const v of combos({ a: [48, 30, 36], b: [18, 12, 27] })) out.push(["sổ euclid", fill(SRC.euclid(), v)]);
  for (const [id, q] of Object.entries(QUIZ)) out.push(["sổ " + id, q.join("\n")]);
  for (const m of fs.readFileSync(`${ROOT}/b31/sotay.js`, "utf8").matchAll(/(?:export const \w+ = |pre\()`([^`]*)`/g))
    out.push(["bản chữ", m[1], { inputs: ["-1", "0", "4"] }]);
  return out;
}

(async () => {
  const fail = [], errs = [], out = {};
  out.python = await python(await cases(), fail);
  if (process.argv[2] === "py") return console.log(JSON.stringify({ ...out, fail }));
  await browse({ bai: "b31", out, fail, errs }, async ({ open, cap, sleep }) => {
    /* bàn phím: mũi tên đổi chip, không lật cảnh; Enter trên nút chạy */
    let pg = await open(4);
    await pg.focus('[data-k="ctl-a"]'); await pg.keyboard.press("ArrowUp"); await sleep(600);
    await pg.focus('[data-k="run"]'); await pg.keyboard.press("Enter"); await sleep(2500);
    out.kbd = [await pg.evaluate(() => window.__luot.floor), await cap(pg)];
    if (out.kbd[0] !== 5 || !out.kbd[1].startsWith("Cắt 1 ô cạnh 18")) fail.push("bàn phím: " + out.kbd);
    await pg.close();
    pg = await open(2, { motion: true });
    await pg.focus('[data-k="run"]'); await pg.keyboard.press("Enter"); await sleep(2500);
    out.reduce = await cap(pg);
    if (!out.reduce.startsWith("delta > 0")) fail.push("giảm chuyển động: " + out.reduce);
    await pg.close();
    /* lật cảnh giữa lúc đang chạy thì dừng hẳn */
    pg = await open(0);
    await pg.evaluate(() => document.querySelector('[data-k="run"]').click()); await sleep(900);
    await pg.evaluate(() => window.__luot.pager.go(1)); await sleep(3000);
    out.left = await cap(pg);
    if (!out.left.startsWith("Khối mã bị xáo")) fail.push("vòng cũ còn chạy: " + out.left);
    await pg.close();
    out.fps = {};
    for (const [i, k] of [[0, "run"], [2, "run"], [3, "card5"], [4, "run"], [5, "run"]]) {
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
