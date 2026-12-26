// b03: kết quả máy so với python3, mã kí tự/byte, bàn phím, giảm chuyển động, fps (CPU chậm 4×), nhớ cảnh.
const p = require("puppeteer-core"), path = require("path"), { execFileSync } = require("child_process");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = [], out = {};

/* mọi cặp (máy, món) đối chiếu với Python thật */
async function python() {
  const t = await import(path.join(__dirname, "../../../landing/tinhoc/luot/b03/types.js"));
  const py = (code) => execFileSync("python3", ["-c", code], { encoding: "utf8" }).trim();
  const lit = { n: "36", s: "'Minh An'", b: "True", i: "bytes([255,216,255,224])", a: "bytes([255,251])" };
  let count = 0;
  const same = (what, got, want) => { count++; if (String(got) !== String(want)) fail.push(`${what}: ${got} != python ${want}`); };
  for (const it of t.ITEMS) {
    const sum = py(`x=${lit[it.id]}\ntry: print(0+x)\nexcept TypeError: print('TypeError')`), r = t.feed("so", it, 0);
    same("so " + it.id, r.out === undefined ? "TypeError" : r.out, sum);
    same("lg " + it.id, t.feed("lg", it).out, py(`print(bool(${lit[it.id]}))`) === "True");
    const v = t.feed("vb", it).out;
    same("vb " + it.id, v, py(it.kind === "img" || it.kind === "snd" ? `print(${lit[it.id]}.decode('latin-1'))` : `print(str(${lit[it.id]}))`));
  }
  same("2+2", py("print(2+2)"), 4);
  same("chu 22", py("print('2'+'2')"), 22);
  same("12+3", py("print('12'+'3')"), 123);
  for (const h of [1, 1.52, 1.99]) same("int " + h, Math.trunc(h), py(`print(int(${h}))`));
  same("len", t.chars("Chào 10A!").length, py("print(len('Chào 10A!'))"));
  for (const c of ["A", "a", "0", " ", "G", "K", "C", "b"]) same("ord " + c, t.code(c), py(`print(ord('${c}'))`));
  for (const c of ["i", "Đ", "đ", "ă", "ê", "ở", "ế", "ệ"]) same("utf8 " + c, t.bytes(c), py(`print(len('${c}'.encode()))`));
  same("ascii", t.toAscii("Đi ăn phở"), py("print('Đi ăn phở'.encode('ascii','replace').decode())"));
  same("ten", t.chars("Minh Đức").map(t.code).join("."), py("print('.'.join(str(ord(c)) for c in 'Minh Đức'))"));
  same("bits 65", (65).toString(2), py("print(format(65,'b'))"));
  out.python = count;
}

(async () => {
  await python();
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [];
  try {
    const open = async (i, motion, slow, vp) => {
      const pg = await b.newPage();
      await pg.setViewport(vp || { width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
      pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
      pg.on("pageerror", (e) => errs.push(e.message));
      if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      if (slow) await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await pg.evaluateOnNewDocument((s) => { localStorage.clear(); localStorage.setItem("th-luot-b03", s); }, JSON.stringify({ i, seen: i, p: {}, done: {} }));
      await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b03/", { waitUntil: "networkidle0" });
      await sleep(1600);
      return pg;
    };
    const st = (pg) => pg.evaluate(() => window.__luot.st.state);
    const floor = (pg) => pg.evaluate(() => window.__luot.floor);
    const key = async (pg, k, name, ms = 300) => { await pg.focus(`#hots [data-k="${k}"]`); await pg.keyboard.press(name); await sleep(ms); };
    const vp = { width: 1280, height: 720, deviceScaleFactor: 1 };
    const kb = {};
    let pg = await open(0, false, false, vp);
    await key(pg, "m0", "Enter", 2600); await key(pg, "m1", "Enter", 3800);
    kb.s1 = await pg.evaluate(() => !!window.__luot.save.done[0]);
    await pg.close();
    pg = await open(1, false, false, vp);
    for (const [i, m] of ["so", "vb", "lg", "dpt", "dpt"].entries()) {
      await key(pg, "m-" + m, "Enter", 2600);
      if ((await st(pg)).idx !== i + 1) fail.push("phím trạm 2 món " + i);
    }
    kb.s2 = (await st(pg)).idx;
    await pg.close();
    pg = await open(2, false, false, vp);
    await key(pg, "tall", "PageUp"); await pg.keyboard.press("ArrowUp"); await sleep(200);
    kb.s3 = (await st(pg)).h;
    await pg.keyboard.press("ArrowDown"); await sleep(400);
    if ((await floor(pg)) !== 2) fail.push("phím mũi tên trên thước lại lật cảnh");
    await pg.close();
    pg = await open(3, false, false, vp);
    for (let k = 0; k < 8; k++) await key(pg, "saw", "Enter", 120);
    kb.s4 = (await st(pg)).cuts;
    await pg.close();
    pg = await open(4, false, false, vp);
    for (let k = 0; k < 3; k++) await key(pg, "wheel", "ArrowLeft", 500);
    await key(pg, "case", "Enter", 900); await key(pg, "wheel", "ArrowRight", 500);
    kb.s5 = await st(pg);
    if ((await floor(pg)) !== 4) fail.push("phím mũi tên trên đĩa lại lật cảnh");
    await pg.close();
    pg = await open(5, false, false, vp);
    await key(pg, "bit6", "Space"); await key(pg, "bit0", "Space"); await key(pg, "plus", "Enter");
    kb.s6 = await st(pg);
    await pg.evaluate(() => document.activeElement.blur());
    await pg.keyboard.press("ArrowDown"); await sleep(1200);
    kb.page = await floor(pg);
    await pg.close();
    pg = await open(6, false, false, vp);
    await key(pg, "send", "Enter", 2900); await key(pg, "valve", "Enter"); await key(pg, "send", "Enter", 2900);
    for (const k of ["t0", "t1", "t3"]) await key(pg, k, "Enter", 500);
    kb.s7 = await st(pg);
    await pg.close();
    pg = await open(7, false, false, vp);
    await pg.focus("#name"); await pg.keyboard.type("An");
    await pg.keyboard.press("Enter"); await sleep(300);
    await key(pg, "ok", "Enter", 1600);
    kb.s8 = await st(pg);
    await pg.focus('[data-k="dare"]'); await pg.keyboard.press("Enter"); await sleep(500);
    kb.sheet = await pg.evaluate(() => document.querySelector(".link")?.value.split("#")[1]);
    await pg.keyboard.press("Escape"); await sleep(300);
    await pg.focus("#book"); await pg.keyboard.press("Enter"); await sleep(900);
    await pg.keyboard.press("ArrowRight"); await sleep(900);
    kb.book = await pg.evaluate(() => [document.querySelector("#soT")?.textContent, window.__luot.book.index]);
    /* đứng ở trạm 8 nên sổ mở trang thẻ (9), mũi tên sang đề 1 (10) */
    if (kb.book[1] !== 10) fail.push("phím trong sổ " + JSON.stringify(kb.book));
    await pg.keyboard.press("Escape"); await sleep(600);
    kb.back = await pg.evaluate(() => [window.__luot.book.isOpen, window.__luot.floor]);
    if (kb.back[0] || kb.back[1] !== 7) fail.push("đóng sổ không về trạm " + JSON.stringify(kb.back));
    out.kbd = kb;
    await pg.close();

    /* ?flat=1 giữ sổ cũ */
    pg = await b.newPage();
    await pg.setViewport(vp);
    pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b03/?flat=1", { waitUntil: "networkidle0" });
    await sleep(1200);
    await pg.click("#book"); await sleep(1200);
    out.flat = await pg.evaluate(() => [window.__luot.book.isOpen, window.__luot.book.list?.length, document.querySelector("#bkT")?.textContent]);
    if (!out.flat[0] || !out.flat[1] || !out.flat[2]) fail.push("flat mất sổ cũ " + JSON.stringify(out.flat));
    await pg.close();

    /* tiếng: chưa chạm thì im, chạm mới chạy, nút loa tắt, ẩn trang thì ngừng, mỗi máy một tiếng */
    pg = await open(1, false, false, vp);
    const au = () => pg.evaluate(() => window.__luot.audio());
    const snd = { before: (await au()).state };
    await pg.mouse.click(640, 100); await sleep(500);
    snd.after = (await au()).state;
    for (const m of ["vb", "so", "vb", "vb", "so", "dpt"]) { await pg.evaluate((m) => window.__luot.st.demo.run(m), m); await sleep(3400); }
    snd.names = [...new Set((await au()).log)].join(" ");
    await pg.click("#snd"); await sleep(600);
    snd.muted = [(await au()).state, (await au()).muted];
    await pg.click("#snd"); await sleep(600);
    snd.on = (await au()).state;
    await pg.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
    await sleep(600);
    snd.hidden = (await au()).state;
    if (snd.before !== "none" || snd.after !== "running" || snd.muted[0] !== "suspended" || snd.on !== "running" || snd.hidden !== "suspended") fail.push("tiếng " + JSON.stringify(snd));
    out.audio = snd;
    await pg.close();

    /* giảm chuyển động: vẫn đi hết, nhanh hơn */
    pg = await open(0, true);
    await pg.evaluate(() => window.__luot.st.demo.run(0)); await sleep(1500);
    out.reduce = await pg.evaluate(() => [window.__luot.stage.reduce, document.querySelector("#cap").textContent]);
    await pg.close();

    out.fps = {};
    const busy = ["__luot.st.demo.run(1)", "__luot.st.demo.run('so')", "__luot.st.demo.run(1)", "__luot.st.demo.all()",
      "__luot.st.demo.to('b')", "__luot.st.demo.set(127)", "__luot.st.demo.send()", "__luot.st.demo.name('Minh Đức')"];
    for (let i = 0; i < 8; i++) {
      pg = await open(i, false, true);
      await pg.evaluate(busy[i]);
      await sleep(5000);
      out.fps[i + 1] = await pg.evaluate(() => { const s = window.__luot.stats; return `${s.fps}fps ${s.calls}lệnh dpr${s.dpr}`; });
      await pg.close();
    }
  } finally { await b.close(); }
  console.log(JSON.stringify({ fail, ...out, errs: errs.slice(0, 6) }));
})();
