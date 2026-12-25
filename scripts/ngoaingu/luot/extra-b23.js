// b23: mọi mã hiện trong bài so với python3 thật; bàn phím, giảm chuyển động, kéo toa. node extra-b23.js [py]
const { session, python, sleep } = require("./extra-train-lib.js");
const path = require("path"), fs = require("fs");
const ROOT = path.resolve(__dirname, "../../../landing/tinhoc/luot");

async function cases(fail) {
  const lv = await import(ROOT + "/b23/levels.js"), so = await import(ROOT + "/b23/so/code.js"), { run } = await import(ROOT + "/core/py.js");
  const src = (id, p) => lv.LEVELS.find((l) => l.id === id).code(p).map((l) => (typeof l === "string" ? l : l.text)).join("\n"), out = [];
  for (const k of [null, 0, 1, 2, 3, 4]) out.push(src("chen", { k }));
  const all = (id, list, max) => { const grow = (ops) => { out.push(src(id, { ops })); if (ops.length < max) for (const o of list) grow([...ops, o]); }; grow([]); };
  all("far", ["A.insert(-10, 1)", "A.insert(100, 2)", "A.insert(-1, 9)"], 3);
  all("remove", ["cam", "táo", "nho"].map((n) => `A.remove("${n}")`), 3);
  all("horn", ["xoài", "Cam", "táo"].map((n) => `A.remove("${n}")`), 3);
  for (const x of [null, 3, 8, 7]) out.push(src("seek", { x }));
  for (const fix of [0, 1]) out.push(src("clean", { fix }));
  all("plan", Object.values(lv.MOVES), 4);
  const join = (lines, v) => lines.map((l) => (typeof l === "string" ? l.replace(/\{(\w+)\}/g, (m, k) => v[k]) : l.text(v))).join("\n");
  const sv = { append: [0, 1, 2].map((o) => ({ o })), insert: [2, 0, -1, -10, 100].map((k) => ({ k })), remove: [2, 6, 1, 7].map((x) => ({ x })),
    in: [6, 7, 10, 1].map((x) => ({ x })), for: [1, 2, 10].map((m) => ({ m })), fibo: [8, 5, 6].map((n) => ({ n })), xoa: [0, 1].map((f) => ({ f })) };
  for (const [id, list] of Object.entries(sv)) for (const v of list) out.push(join(so.SRC[id](v), v));
  for (const q of Object.values(so.QUIZ)) out.push(q.join("\n"));
  const text = fs.readFileSync(ROOT + "/b23/sotay.js", "utf8"), book = {};
  for (const name of ["BASIC", "FAR", "FIND", "EACH", "CLEAN"]) out.push((book[name] = new RegExp(`const ${name} = \`([^\`]*)\``).exec(text)[1]));
  const claim = (name, code, want) => { const r = run(code, { host: {} }), got = r.error ? r.error.split(":")[0] : r.output.trim(); if (got !== want) fail.push(`lời sai ${name}: ${got} ≠ ${want}`); };
  claim("chen 2", src("chen", { k: 2 }), "[1, 2, 5, 6, 10]");
  claim("-10", src("far", { ops: ["A.insert(-10, 1)"] }), "[1, 2, 5, 6]");
  claim("100", src("far", { ops: ["A.insert(100, 2)"] }), "[2, 5, 6, 2]");
  claim("-1", src("far", { ops: ["A.insert(-1, 9)"] }), "[2, 5, 9, 6]");
  claim("cam", src("remove", { ops: ['A.remove("cam")'] }), "['táo', 'cam', 'nho']");
  claim("xoài", src("horn", { ops: ['A.remove("xoài")'] }), "ValueError");
  claim("Cam", src("horn", { ops: ['A.remove("Cam")'] }), "ValueError");
  claim("tìm 8", src("seek", { x: 8 }), "True\n1");
  claim("tìm 7", src("seek", { x: 7 }), "False");
  claim("sót", src("clean", { fix: 0 }), "[0, 1, -10, 5]");
  claim("sạch", src("clean", { fix: 1 }), "[0, 1, 5]");
  claim("3 lệnh A", src("plan", { ops: ["A.remove(1)", "A.insert(1, 5)", "A.append(7)"] }), "[2, 5, 6, 10, 7]");
  claim("đề 1", so.QUIZ.quiz1.join("\n"), "[1, 3, 2]");
  claim("đề 2", so.QUIZ.quiz2.join("\n"), "[1, 2, 9, 6]");
  claim("fibo", join(so.SRC.fibo(), { n: 8 }), "[0, 1, 1, 2, 3, 5, 8, 13]");
  claim("bản chữ", book.BASIC, "True\n[2, 5, 6, 10]");
  claim("bản chữ xa", book.FAR, "[1, 2, 3, 9, 4]");
  claim("bản chữ tìm", book.FIND, "True False\n1");
  claim("bản chữ for", book.EACH, "1 4 9 16 25");
  claim("bản chữ dọn", book.CLEAN, "[0, 1, 5]");
  /* 3 lệnh đúng là ít nhất: thử mọi chuỗi 1-2 lệnh trong bảng */
  for (const a of Object.values(lv.MOVES)) for (const b of ["", ...Object.values(lv.MOVES)]) {
    if (String(run(src("plan", { ops: [a, b].filter(Boolean) }), { host: {} }).vars.A) === String(lv.TARGET)) fail.push(`điều độ giải được bằng ít hơn 3: ${a} ${b}`);
  }
  return { run, out };
}

(async () => {
  const fail = [], { run, out } = await cases(fail);
  const n = await python(run, out, fail);
  if (process.argv[2] === "py") return console.log(JSON.stringify({ python: n, fail: fail.slice(0, 8) }));
  const ui = await session("b23", { w: 390, h: 844, tag: "x", motion: true }, async (t) => {
    /* kéo toa mới xuống khe */
    const center = (k) => t.pg.evaluate((k) => { const b = document.querySelector(`[data-k="${k}"]`).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, k);
    const from = await center("spare"), to = await center("gap1");
    await t.pg.touchscreen.touchStart(...from);
    for (let i = 1; i <= 10; i++) { await t.pg.touchscreen.touchMove(from[0] + ((to[0] - from[0]) * i) / 10, from[1] + ((to[1] - from[1]) * i) / 10); await sleep(30); }
    await t.pg.touchscreen.touchEnd(); await sleep(1800);
    const k = await t.pg.evaluate(() => window.__luot.params.k);
    if (k !== 1) t.fail.push("kéo toa: k = " + k);
    if ((await t.floor()) !== 1) t.fail.push("kéo toa làm lật cảnh");
    await t.pg.focus('[data-k="k3"]'); await t.pg.keyboard.press("Enter"); await sleep(1800);
    if (!(await t.cap()).includes("chỗ 3")) t.fail.push("bàn phím chen: " + (await t.cap()));
    await t.pg.evaluate(() => document.activeElement.blur());
    await t.pg.keyboard.press("ArrowDown"); await sleep(1200);
    if ((await t.floor()) !== 2) t.fail.push("phím xuống không lật cảnh");
    /* lật cảnh giữa lúc robot đang dọn */
    await t.pg.evaluate(() => window.__luot.pager.go(5)); await sleep(900);
    await t.pg.evaluate(() => document.querySelector('[data-k="run"]').click()); await sleep(150);
    await t.pg.evaluate(() => window.__luot.pager.go(4)); await sleep(2500);
    if (!(await t.cap()).startsWith("Rọi đèn pin")) t.fail.push("vòng cũ còn nói: " + (await t.cap()));
  });
  const slow = await session("b23", { w: 390, h: 844, tag: "s", store: { i: 5, p: {}, done: {} } }, async (t) => {
    await (await t.pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await t.pg.evaluate(() => document.querySelector('[data-k="run"]').click()); await sleep(5000);
    const s = await t.pg.evaluate(() => window.__luot.stats);
    if (s.fps < 50) t.fail.push("fps " + s.fps);
    console.error("cpu 4x", JSON.stringify(s));
  });
  console.log(JSON.stringify({ python: n, fail: [...fail, ...ui.fail, ...slow.fail], errs: [...ui.errs, ...slow.errs].slice(0, 6) }));
})();
