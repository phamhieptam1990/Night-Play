// b25: mọi mã hiện trong bài so với python3 thật; bàn phím, giảm chuyển động, fps. node extra-b25.js [py]
const { session, python, sleep } = require("./extra-train-lib.js");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");
const join = (lines, v) => lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n");

async function cases(fail) {
  const lv = await import(ROOT + "/b25/levels.js"), so = await import(ROOT + "/b25/so/code.js"), { run } = await import(ROOT + "/core/py.js");
  const src = (id, p) => join(lv.LEVELS.find((l) => l.id === id).code(p), p), out = [];
  const claim = (name, code, want) => { const r = run(code, { host: {} }), got = r.error ? r.error.split(":")[0] : r.output.trim(); if (got !== want) fail.push(`lời sai ${name}: ${got} ≠ ${want}`); };
  for (const q of ['"12"', '"AB"', '"b"', '"ab"']) out.push(src("find", { q }));
  out.push(src("chop", {}));
  for (const sep of ['" "', '","']) out.push(src("sep", { sep }));
  for (const j of ['" "', '"-"', '"+"', '""']) out.push(src("join", { j }));
  for (const ten of ['"Lê Văn An"', '"Nguyễn Thị Thu Hà"']) out.push(src("pop", { ten }));
  for (const way of ["str", "num"]) out.push(src("money", { way }));
  for (let n = 0; n < 4; n++) for (let k = 0; k < 3; k++) {
    out.push(src("nick", { n, k }));
    claim(`biệt danh ${n}.${k}`, src("nick", { n, k }), lv.nick({ n, k }));
  }
  const sv = { find: ['"b"', '"12"', '"AB"'].map((q) => ({ q })), split: [0, 1].map((o) => ({ o })), join: ['"-"', '" "', '"+"'].map((j) => ({ j })),
    hoten: ['"Lê Văn An"', '"Đỗ Thu Hà"'].map((ten) => ({ ten })), tungtu: [0, 1].map((o) => ({ o })) };
  for (const [id, list] of Object.entries(sv)) for (const v of list) out.push(join(so.SRC[id](v), v));
  for (const q of Object.values(so.QUIZ)) out.push(q.join("\n"));
  const text = fs.readFileSync(ROOT + "/b25/sotay.js", "utf8"), book = {};
  for (const name of ["FIND", "SPLIT", "JOIN", "NAME", "SUM"]) {
    out.push((book[name] = new RegExp(`const ${name} = \`([^\`]*)\``).exec(text)[1]));
  }
  claim("find 12", src("find", { q: '"12"' }), "6");
  claim("find AB", src("find", { q: '"AB"' }), "-1");
  claim("find b", src("find", { q: '"b"' }), "1");
  claim("split hai dấu cách", src("chop", {}), "['Lê', 'Văn', 'An']");
  claim("split phẩy", src("sep", { sep: '","' }), "['gà', 'vịt', 'chó']");
  claim("split cách", src("sep", { sep: '" "' }), "['gà,vịt,chó']");
  claim("join", src("join", { j: '"-"' }), "Lê-Văn-An");
  claim("pop", src("pop", { ten: '"Lê Văn An"' }), "An | Lê Văn");
  claim("cộng chữ", src("money", { way: "str" }), "12.53");
  claim("cộng số", src("money", { way: "num" }), "6.5");
  claim("đề 1", so.QUIZ.quiz1.join("\n"), "3");
  claim("đề 2", so.QUIZ.quiz2.join("\n"), "3");
  claim("bản chữ find", book.FIND, "1\n6\n-1");
  claim("bản chữ split", book.SPLIT, "['Lê', 'Văn', 'An']\n['gà', 'vịt', 'chó']");
  claim("bản chữ join", book.JOIN, "Lê-Văn-An");
  claim("bản chữ tên", book.NAME, "An | Lê Văn");
  claim("bản chữ tổng", book.SUM, "6.5");
  return { run, out };
}

(async () => {
  const fail = [], { run, out } = await cases(fail);
  const n = await python(run, out, fail);
  if (process.argv[2] === "py") return console.log(JSON.stringify({ python: n, fail: fail.slice(0, 8) }));
  const ui = await session("b25", { w: 390, h: 844, tag: "x", motion: true, store: { i: 0, p: {}, done: {} } }, async (t) => {
    await t.pg.focus('[data-k="run"]'); await t.pg.keyboard.press("Enter"); await sleep(2000);
    if (!(await t.cap()).startsWith('"12"')) t.fail.push("bàn phím chạy: " + (await t.cap()));
    await t.pg.evaluate(() => document.activeElement.blur());
    await t.pg.keyboard.press("ArrowDown"); await sleep(1200);
    if ((await t.floor()) !== 2) t.fail.push("phím xuống không lật cảnh");
    /* vuốt ngang trên hạt dấu cách là chém, không lật cảnh */
    const r = await t.pg.evaluate(() => { const b = document.querySelector('[data-k="space2"]').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await t.pg.touchscreen.touchStart(...r);
    for (let i = 1; i <= 6; i++) { await t.pg.touchscreen.touchMove(r[0] + i * 14, r[1] + i * 4); await sleep(30); }
    await t.pg.touchscreen.touchEnd(); await sleep(2500);
    if (!(await t.cap()).startsWith("Hai dấu cách")) t.fail.push("vuốt chém không chạy: " + (await t.cap()));
    if ((await t.floor()) !== 2) t.fail.push("vuốt chém làm lật cảnh");
    await t.pg.evaluate(() => window.__luot.pager.go(0)); await sleep(900);
    await t.pg.evaluate(() => document.querySelector('[data-k="run"]').click()); await sleep(200);
    await t.pg.evaluate(() => window.__luot.pager.go(3)); await sleep(3000);
    if (!(await t.cap()).startsWith("Chọn hạt nối")) t.fail.push("vòng cũ còn nói: " + (await t.cap()));
  });
  const slow = await session("b25", { w: 390, h: 844, tag: "s", store: { i: 5, p: {}, done: {} } }, async (t) => {
    await (await t.pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await t.pg.evaluate(() => document.querySelector('[data-k="num"]').click()); await sleep(5000);
    const s = await t.pg.evaluate(() => window.__luot.stats);
    if (s.fps < 50) t.fail.push("fps " + s.fps);
    console.error("cpu 4x", JSON.stringify(s));
  });
  console.log(JSON.stringify({ python: n, fail: [...fail, ...ui.fail, ...slow.fail], errs: [...ui.errs, ...slow.errs].slice(0, 6) }));
})();
