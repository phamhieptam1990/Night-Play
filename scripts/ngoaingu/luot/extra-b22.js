// b22: mọi mã hiện trong bài so với python3 thật; bàn phím, giảm chuyển động. node extra-b22.js [py]
const { session, python, sleep } = require("./extra-train-lib.js");
const path = require("path"), fs = require("fs");
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");

async function cases(fail) {
  const lv = await import(ROOT + "/b22/levels.js"), so = await import(ROOT + "/b22/so/code.js"), { run } = await import(ROOT + "/core/py.js");
  const src = (id, p) => lv.LEVELS.find((l) => l.id === id).code(p).join("\n"), out = [];
  for (let i = 0; i < 5; i++) out.push(src("call", { i }));
  for (let i = -4; i < 4; i++) out.push(src("back", { i }));
  for (const i of ["len(A)", "len(A) - 1"]) out.push(src("ghost", { i }));
  /* mọi chuỗi tối đa 3 lệnh của cảnh sửa, k hợp lệ */
  const grow = (ops, n) => {
    out.push(src("edit", { ops }));
    if (ops.length >= 3) return;
    for (let k = 0; k < n; k++) { grow([...ops, `A[${k}] = 9`], n); grow([...ops, `del A[${k}]`], n - 1); }
    if (n < 6) grow([...ops, "A.append(5)"], n + 1);
  };
  grow([], 4);
  for (const c of [">", "<"]) out.push(src("sum", { c }), src("max", { c }));
  for (const crew of ["", "013", "01234", "543"]) out.push(src("crew", { crew }));
  const sv = { ds: [0, 1, 2, 3].map((k) => ({ k })), chiso: [0, 1, 2, 3].map((i) => ({ i })), am: [-1, -2, -3, -4].map((i) => ({ i })),
    loi: [4, 3, -5, -4].map((i) => ({ i })), sua: [0, 1, 2].map((o) => ({ o })), duyet: [">", "<"].map((c) => ({ c })), max: [">", "<"].map((c) => ({ c })) };
  const { join } = { join: (lines, v) => lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n") };
  for (const [id, list] of Object.entries(sv)) for (const v of list) out.push(join(so.SRC[id](v), v));
  for (const q of Object.values(so.QUIZ)) out.push(q.join("\n"));
  const text = fs.readFileSync(ROOT + "/b22/sotay.js", "utf8"), book = {};
  for (const name of ["BASIC", "EDIT", "SUM", "MAX", "PART"]) out.push((book[name] = new RegExp(`const ${name} = \`([^\`]*)\``).exec(text)[1]));
  /* lời khẳng định trong bài */
  const claim = (name, code, want) => { const r = run(code, { host: {} }), got = r.error ? r.error.split(":")[0] : r.output.trim(); if (got !== want) fail.push(`lời sai ${name}: ${got} ≠ ${want}`); };
  claim("A[3] khách", src("call", { i: 3 }), "Na");
  claim("A[-1]", src("back", { i: -1 }), "4");
  claim("A[len(A)]", src("ghost", { i: "len(A)" }), "IndexError");
  claim("tổng dương", src("sum", { c: ">" }), "7");
  claim("tổng âm", src("sum", { c: "<" }), "-2");
  claim("to nhất", src("max", { c: ">" }), "12 3");
  claim("nhỏ nhất", src("max", { c: "<" }), "1 2");
  claim("đề 1", so.QUIZ.quiz1.join("\n"), "IndexError");
  claim("đề 2", so.QUIZ.quiz2.join("\n"), "1");
  claim("bản chữ cơ bản", book.BASIC, "3 5 4\n[1, 2, 3, 4] [0, 0, 0]");
  claim("bản chữ sửa", book.EDIT, "[7, 1, 5, 6]");
  claim("bản chữ tổng", book.SUM, "7");
  claim("bản chữ max", book.MAX, "12 3");
  claim("bản chữ đoạn", book.PART, "1 5 6");
  return { run, out };
}

(async () => {
  const fail = [], { run, out } = await cases(fail);
  const n = await python(run, out, fail);
  if (process.argv[2] === "py") return console.log(JSON.stringify({ python: n, fail: fail.slice(0, 8) }));
  const ui = await session("b22", { w: 390, h: 844, tag: "x", motion: true, store: { i: 1, p: {}, done: {} } }, async (t) => {
    await t.pg.focus('[data-k="back"]'); await t.pg.keyboard.press("Enter"); await sleep(600); await t.pg.keyboard.press("Enter"); await sleep(1500);
    if (!(await t.cap()).includes("A[-1]")) t.fail.push("bàn phím lùi: " + (await t.cap()));
    await t.pg.evaluate(() => document.activeElement.blur());
    await t.pg.keyboard.press("ArrowDown"); await sleep(1200);
    if ((await t.floor()) !== 3) t.fail.push("phím xuống không lật cảnh");
    /* kéo mũi tên bằng tay thật */
    await t.pg.evaluate(() => window.__luot.pager.go(1)); await sleep(1200);
    const from = await t.pg.evaluate(() => window.__luot.params.i);
    const r = await t.pg.evaluate(() => { const b = document.querySelector('[data-k="arrow"]').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await t.pg.touchscreen.touchStart(...r);
    for (let i = 1; i <= 8; i++) { await t.pg.touchscreen.touchMove(r[0] + i * 16, r[1]); await sleep(30); }
    await t.pg.touchscreen.touchEnd(); await sleep(800);
    const to = await t.pg.evaluate(() => window.__luot.params.i);
    if (!(to > from)) t.fail.push(`kéo mũi tên không đổi: ${from} -> ${to}`);
    if ((await t.floor()) !== 2) t.fail.push("kéo mũi tên làm lật cảnh");
    /* lật cảnh giữa lúc đang chạy thì chuyện cũ dừng */
    await t.pg.evaluate(() => window.__luot.pager.go(5)); await sleep(900);
    await t.pg.evaluate(() => document.querySelector('[data-k="run"]').click()); await sleep(150);
    await t.pg.evaluate(() => window.__luot.pager.go(2)); await sleep(2500);
    if (!(await t.cap()).startsWith("Đoàn có 4 toa")) t.fail.push("vòng cũ còn nói: " + (await t.cap()));
  });
  const slow = await session("b22", { w: 390, h: 844, tag: "s", store: { i: 4, p: {}, done: {} } }, async (t) => {
    await (await t.pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await t.pg.evaluate(() => document.querySelector('[data-k="run"]').click()); await sleep(5000);
    const s = await t.pg.evaluate(() => window.__luot.stats);
    if (s.fps < 50) t.fail.push("fps " + s.fps);
    console.error("cpu 4x", JSON.stringify(s));
  });
  console.log(JSON.stringify({ python: n, fail: [...fail, ...ui.fail, ...slow.fail], errs: [...ui.errs, ...slow.errs].slice(0, 6) }));
})();
