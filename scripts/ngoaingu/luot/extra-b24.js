// b24: mọi mã hiện trong bài so với python3 thật; bàn phím, giảm chuyển động, fps. node extra-b24.js [py]
const { session, python, sleep } = require("./extra-train-lib.js");
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");
const join = (lines, v) => lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n");

async function cases(fail) {
  const lv = await import(ROOT + "/b24/levels.js"), so = await import(ROOT + "/b24/so/code.js"), { run } = await import(ROOT + "/core/py.js");
  const src = (id, p) => join(lv.LEVELS.find((l) => l.id === id).code(p), p), out = [];
  const claim = (name, code, want) => { const r = run(code, { host: {} }), got = r.error ? r.error.split(":")[0] : r.output.trim(); if (got !== want) fail.push(`lời sai ${name}: ${got} ≠ ${want}`); };
  for (const i of ["0", "1", "2", "3", "4", "5", "-1", "len(s)"]) out.push(src("read", { i }));
  for (const c of ['"J"', '"M"', '"X"']) out.push(src("pull", { c }));
  for (let a = 0; a <= 6; a++) for (let b = 0; b <= 6; b++) out.push(src("cut", { a, b }));
  for (const m of ["cut", "mid"]) out.push(src("make", { m }));
  for (const way of ["ch", "i"]) for (const c of ["!=", "=="]) out.push(src("sieve", { way, c }));
  for (const S of ['"0101"', '"111"', '"ba"']) for (const q of ['"10"', '"ab"']) out.push(src("scan", { S, q }));
  for (let n = 0; n < 6; n++) for (let w = 0; w < 6; w++) for (let k = 1; k < lv.NAMES[n].length; k++) {
    out.push(src("wrist", { n, w, k }), src("wrist", { n, w, k, a: k, b: k + lv.WORDS[w].length, dare: 1 }));
  }
  const sv = { xau: [0, 1, 2].map((k) => ({ k })), chiso: [0, 1, 5, -1, -6, 6].map((i) => ({ i })), sua: [0, 1].map((o) => ({ o })),
    cat: [0, 1, 2, 3].flatMap((a) => [3, 4, 5, 6].map((b) => ({ a, b }))), duyet: ["!=", "=="].map((c) => ({ c })),
    con: ['"10"', '"11"', '"01"', '"ab"'].map((q) => ({ q })) };
  for (const [id, list] of Object.entries(sv)) for (const v of list) out.push(join(so.SRC[id](v), v));
  for (const q of Object.values(so.QUIZ)) out.push(q.join("\n"));
  const text = fs.readFileSync(ROOT + "/b24/sotay.js", "utf8"), book = {};
  for (const name of ["BASIC", "LOI", "CUT", "LE", "INDEX", "DO"]) {
    out.push((book[name] = new RegExp(`const ${name} = \`([^\`]*)\``).exec(text)[1]));
  }
  claim("s[2:5]", src("cut", { a: 2, b: 5 }), "tho");
  claim("s[-1]", src("read", { i: "-1" }), "n 6");
  claim("s[len(s)]", src("read", { i: "len(s)" }), "IndexError");
  claim("gán kí tự", src("pull", { c: '"J"' }), "TypeError");
  claim("cắt + XY", src("make", { m: "cut" }), "thoXY Python");
  claim("chèn giữa", src("make", { m: "mid" }), "PytXYhon Python");
  claim("số lẻ", src("sieve", { way: "ch", c: "!=" }), "173");
  claim("số chẵn", src("sieve", { way: "i", c: "==" }), "82");
  claim("0101 có 10", src("scan", { S: '"0101"', q: '"10"' }), "True True");
  claim("ab trong ba", src("scan", { S: '"ba"', q: '"ab"' }), "False False");
  claim("111 có 10", src("scan", { S: '"111"', q: '"10"' }), "False False");
  claim("đề 1", so.QUIZ.quiz1.join("\n"), "TypeError");
  claim("đề 2", so.QUIZ.quiz2.join("\n"), "yth");
  claim("bản chữ cơ bản", book.BASIC, "10\nT n\nTrue");
  claim("bản chữ lỗi", book.LOI, "TypeError");
  claim("bản chữ cắt", book.CUT, "tho\nPyXYthon");
  claim("bản chữ số lẻ", book.LE, "173");
  claim("bản chữ chỉ số", book.INDEX, "8 1 7 2 3");
  claim("bản chữ dò", book.DO, "True True");
  return { run, out };
}

(async () => {
  const fail = [], { run, out } = await cases(fail);
  const n = await python(run, out, fail);
  if (process.argv[2] === "py") return console.log(JSON.stringify({ python: n, fail: fail.slice(0, 8) }));
  const ui = await session("b24", { w: 390, h: 844, tag: "x", motion: true, store: { i: 0, p: {}, done: {} } }, async (t) => {
    await t.pg.focus('[data-k="last"]'); await t.pg.keyboard.press("Enter"); await sleep(1200);
    if (!(await t.cap()).startsWith("s[-1]")) t.fail.push("bàn phím s[-1]: " + (await t.cap()));
    await t.pg.evaluate(() => document.activeElement.blur());
    await t.pg.keyboard.press("ArrowDown"); await sleep(1200);
    if ((await t.floor()) !== 2) t.fail.push("phím xuống không lật cảnh");
    /* kéo cái kéo b bằng tay thật */
    await t.pg.evaluate(() => window.__luot.pager.go(2)); await sleep(1500);
    const r = await t.pg.evaluate(() => { const b = document.querySelector('[data-k="sc-b"]').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await t.pg.touchscreen.touchStart(...r);
    for (let i = 1; i <= 8; i++) { await t.pg.touchscreen.touchMove(r[0] + i * 20, r[1]); await sleep(30); }
    await t.pg.touchscreen.touchEnd(); await sleep(800);
    const to = await t.pg.evaluate(() => window.__luot.params.b);
    if (!(to > 2)) t.fail.push(`kéo b không đổi: ${to}`);
    if ((await t.floor()) !== 3) t.fail.push("kéo cái kéo làm lật cảnh");
    /* lật cảnh giữa lúc đang rây thì chuyện cũ dừng */
    await t.pg.evaluate(() => window.__luot.pager.go(4)); await sleep(900);
    await t.pg.evaluate(() => document.querySelector('[data-k="run"]').click()); await sleep(200);
    await t.pg.evaluate(() => window.__luot.pager.go(0)); await sleep(2500);
    if (!(await t.cap()).startsWith("Tên là một chuỗi")) t.fail.push("vòng cũ còn nói: " + (await t.cap()));
  });
  const slow = await session("b24", { w: 390, h: 844, tag: "s", store: { i: 4, p: {}, done: {} } }, async (t) => {
    await (await t.pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await t.pg.evaluate(() => document.querySelector('[data-k="run"]').click()); await sleep(5000);
    const s = await t.pg.evaluate(() => window.__luot.stats);
    if (s.fps < 50) t.fail.push("fps " + s.fps);
    console.error("cpu 4x", JSON.stringify(s));
  });
  console.log(JSON.stringify({ python: n, fail: [...fail, ...ui.fail, ...slow.fail], errs: [...ui.errs, ...slow.errs].slice(0, 6) }));
})();
