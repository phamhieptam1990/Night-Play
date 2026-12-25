// b04: số trong bài so với python3, chạy đúng như trên màn; bàn phím, sổ, tiếng, giảm chuyển động, fps (CPU chậm 4×).
const p = require("puppeteer-core"), { execFileSync } = require("child_process");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = [], errs = [], out = {};
const py = (code) => execFileSync("python3", ["-c", code], { encoding: "utf8" }).trim();
let count = 0;
const same = (what, got, want) => { count++; if (String(got) !== String(want)) fail.push(`${what}: ${got} != python ${want}`); };

(async () => {
  /* các con số viết trong bài */
  same("19", py("print(format(19,'b'))"), "10011");
  same("13", py("print(format(13,'b'))"), "1101");
  same("cộng 1", py("print(format(0b1011+0b110,'b'), 0b1011, 0b110, 0b1011+0b110)"), "10001 11 6 17");
  same("cộng 2", py("print(format(0b11011+0b11010,'b'), 0b11011, 0b11010, 0b11011+0b11010)"), "110101 27 26 53");
  same("byte", py("print(2**8, 2**8-1, int('11111111',2), (255+1)%256)"), "256 255 255 0");
  same("lưu 8 bit", py("print(*[format(n,'08b') for n in (5,13,19,53)])"), "00000101 00001101 00010011 00110101");
  same("chia 2", py("n=19\nr=[]\nwhile n: r.append((n,n//2,n%2)); n//=2\nprint(r)"), "[(19, 9, 1), (9, 4, 1), (4, 2, 0), (2, 1, 0), (1, 0, 1)]");

  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  try {
    const open = async (i, { motion, slow, vp } = {}) => {
      const pg = await b.newPage();
      await pg.setViewport(vp || { width: 390, height: 844, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
      pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
      pg.on("pageerror", (e) => errs.push(e.message));
      if (motion) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      if (slow) await (await pg.createCDPSession()).send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await pg.evaluateOnNewDocument((s) => { localStorage.clear(); localStorage.setItem("th-luot-b04", s); }, JSON.stringify({ i, seen: i, p: {}, done: {} }));
      await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b04/", { waitUntil: "networkidle0" });
      await sleep(1500);
      return pg;
    };
    const st = (pg) => pg.evaluate(() => window.__luot.st.state);
    const floor = (pg) => pg.evaluate(() => window.__luot.floor);
    const key = async (pg, k, name, ms = 300) => { await pg.focus(`#hots [data-k="${k}"]:not([hidden])`); await pg.keyboard.press(name); await sleep(ms); };
    const vp = { width: 1280, height: 720, deviceScaleFactor: 1 };
    const kb = {};
    /* trạm 3: mọi số trên màn đúng với dãy bit, so với python */
    let pg = await open(2, { vp });
    for (const bits of [[0], [0, 1], [7], [7, 1, 0]]) {
      await pg.evaluate(() => window.__luot.st.enter());
      for (const x of bits) await key(pg, "d" + (1 << x), "Enter", 80);
      same("đĩa " + bits, (await st(pg)).n, py(`print(sum(1<<b for b in ${JSON.stringify(bits)}))`));
    }
    await pg.evaluate(() => window.__luot.st.enter());
    await key(pg, "all", "Enter", 2200); kb.all = (await st(pg)).n;
    await key(pg, "plus", "Space", 2800); kb.over = await st(pg);
    same("tràn", kb.over.n, 0);
    await pg.close();
    pg = await open(0, { vp });
    await key(pg, "d1", "Enter"); await key(pg, "d2", "Space", 1600); await key(pg, "d4", "Enter"); kb.s1 = (await st(pg)).n;
    await pg.close();
    pg = await open(1, { vp });
    for (const k of ["d16", "d2", "d1"]) await key(pg, k, "Enter", 200);
    await sleep(900); kb.s2 = await st(pg);
    await pg.close();
    pg = await open(3, { vp });
    for (let k = 0; k < 5; k++) await key(pg, "chop", "Enter", 2600);
    await sleep(2500); kb.s4 = (await st(pg)).got;
    same("khay đọc ngược", [...kb.s4].reverse().join(""), py("print(format(19,'b'))"));
    await pg.close();
    pg = await open(4, { vp });
    for (let k = 0; k < 5; k++) await key(pg, "col" + k, "Enter", 1700);
    kb.s5 = (await st(pg)).result;
    await pg.close();
    pg = await open(5, { vp });
    for (const k of [0, 2, 4, 5]) await key(pg, "v" + k, "Enter", 200);
    await sleep(2500); kb.s6 = await st(pg);
    same("két", kb.s6.value, 53);
    await pg.close();
    pg = await open(6, { vp });
    await key(pg, "band", "ArrowRight"); await key(pg, "band", "ArrowRight");
    if ((await floor(pg)) !== 6) fail.push("phím mũi tên trên vòng lại lật cảnh");
    kb.s7 = (await st(pg)).v;
    await pg.focus('[data-k="dare"]'); await pg.keyboard.press("Enter"); await sleep(500);
    kb.sheet = await pg.evaluate(() => document.querySelector(".link")?.value.split("#")[1]);
    await pg.keyboard.press("Escape"); await sleep(300);
    await pg.focus("#book"); await pg.keyboard.press("Enter"); await sleep(900);
    await pg.keyboard.press("ArrowRight"); await sleep(900);
    kb.book = await pg.evaluate(() => [document.querySelector("#soT")?.textContent, window.__luot.book.index]);
    /* đứng ở vòng tay nên sổ mở trang bit (1), mũi tên sang giá trị vị trí (2) */
    if (kb.book[1] !== 2) fail.push("phím trong sổ " + JSON.stringify(kb.book));
    await pg.keyboard.press("Escape"); await sleep(600);
    kb.back = await pg.evaluate(() => [window.__luot.book.isOpen, window.__luot.floor]);
    if (kb.back[0] || kb.back[1] !== 6) fail.push("đóng sổ không về trạm " + JSON.stringify(kb.back));
    out.kbd = kb;
    if (kb.all !== 255 || kb.s1 !== 7 || !kb.s2.solved || kb.s5 !== "10001" || !kb.s6.open || kb.s7 !== 12 || kb.sheet !== "t=n12") fail.push("bàn phím " + JSON.stringify(kb));
    await pg.close();

    /* đề trong sổ: chọn xong cảnh chạy tới lời giải */
    pg = await open(0, { vp });
    out.quiz = [];
    for (const [n, a] of [[8, 0], [9, 1], [10, 0]]) {
      await pg.evaluate((n) => (window.__luot.book.isOpen ? window.__luot.book.open(n) : window.__luot.book.open(n)), n); await sleep(700);
      await pg.click(`[data-k="so-ans${a}"]`); await sleep(n === 10 ? 9000 : 3400);
      const t = await pg.evaluate(() => document.querySelector(".so-after").textContent);
      if (!t.startsWith("Em đoán trúng")) fail.push(`đề ${n}: ${t}`);
      out.quiz.push(t.slice(0, 40));
    }
    await pg.close();

    /* tiếng: chưa chạm thì im, chạm mới chạy, nút loa tắt, ẩn trang thì ngừng */
    pg = await open(2, { vp });
    const au = () => pg.evaluate(() => window.__luot.audio());
    const snd = { before: (await au()).state };
    await pg.mouse.click(640, 100); await sleep(500);
    snd.after = (await au()).state;
    await pg.evaluate(() => window.__luot.st.demo.all()); await sleep(2200);
    await pg.evaluate(() => window.__luot.st.demo.plus()); await sleep(3000);
    snd.names = [...new Set((await au()).log)].join(" ");
    await pg.click("#snd"); await sleep(600);
    snd.muted = [(await au()).state, (await au()).muted];
    await pg.click("#snd"); await sleep(600);
    snd.on = (await au()).state;
    await pg.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
    await sleep(600);
    snd.hidden = (await au()).state;
    if (snd.before !== "none" || snd.after !== "running" || snd.muted[0] !== "suspended" || snd.on !== "running" || snd.hidden !== "suspended" || !/rise/.test(snd.names) || !/over/.test(snd.names)) fail.push("tiếng " + JSON.stringify(snd));
    out.audio = snd;
    await pg.close();

    pg = await open(0, { motion: true });
    await pg.evaluate(() => { window.__luot.st.demo.flip(0); window.__luot.st.demo.flip(1); }); await sleep(1000);
    out.reduce = await pg.evaluate(() => [window.__luot.stage.reduce, window.__luot.st.state.n]);
    if (!out.reduce[0] || out.reduce[1] !== 3) fail.push("giảm chuyển động " + out.reduce);
    await pg.close();

    out.fps = {};
    const d = "__luot.st.demo";
    const busy = [`${d}.flip(0);${d}.flip(1)`, `${d}.set(19)`, `${d}.all()`, `${d}.chop()`, `${d}.next()`, `${d}.solve()`, `${d}.set(255)`];
    for (let i = 0; i < 7; i++) {
      pg = await open(i, { slow: true });
      await pg.evaluate(busy[i]);
      await sleep(5000);
      const s = await pg.evaluate(() => window.__luot.stats);
      out.fps[i + 1] = `${s.fps}fps ${s.calls}lệnh dpr${s.dpr}`;
      if (s.fps < 50) fail.push(`trạm ${i + 1} ${s.fps}fps`);
      await pg.close();
    }
  } finally { await b.close(); }
  out.python = count;
  console.log(JSON.stringify({ fail, ...out, errs: errs.slice(0, 6) }));
})();
