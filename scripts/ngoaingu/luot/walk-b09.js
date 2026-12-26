// robot chạm thật đi hết mọi nhánh của b09 (kể cả tua lại), cảnh cuối, ảnh 9:16, link đố. node walk-b09.js <w> <h> <fs> <tag>
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/b09/";
require("fs").mkdirSync(DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const [w, h, fs, tag] = process.argv.slice(2), touch = +w < 1000 || /^ip/.test(tag);
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const errs = [], fail = [];
  let paths = 0;
  try {
    const pg = await b.newPage();
    await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
    await pg.evaluateOnNewDocument((fs) => { if (!sessionStorage.getItem("k")) { localStorage.clear(); sessionStorage.setItem("k", "1"); } localStorage.setItem("ng-rp-fs", fs); }, fs);
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b09/", { waitUntil: "networkidle0" });
    await sleep(900);
    const shot = (n) => pg.screenshot({ path: `${DIR}${tag}-${n}.png` });
    const cap = () => pg.evaluate(() => document.querySelector("#cap").textContent);
    const floor = () => pg.evaluate(() => window.__luot.floor);
    async function tap(k) {
      const r = await pg.evaluate((k) => {
        const e = [...document.querySelectorAll(`[data-k="${k}"]`)].find((x) => x.getClientRects().length);
        if (!e) return null;
        e.scrollIntoView({ block: "nearest" });
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
        /* điện thoại nghiêng nhẹ: đo cỡ thật của nút bằng offset */
        return { x, y, w: e.offsetWidth ?? r.width, h: e.offsetHeight ?? r.height, out: y < 0 || y > innerHeight || x < 0 || x > innerWidth,
          cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 80) };
      }, k);
      if (!r) return fail.push(`cảnh ${await floor()}: thiếu ${k}`);
      if (r.out) fail.push(`ngoài màn ${k}`);
      if (r.cover) fail.push(`cảnh ${await floor()}: bị đè ${k} bởi ${r.cover}`);
      if (Math.min(r.w, r.h) < 44) fail.push(`nhỏ ${k} ${r.w}x${r.h}`);
      if (touch) await pg.touchscreen.tap(r.x, r.y); else await pg.mouse.click(r.x, r.y);
      await sleep(250);
    }
    const waitCap = async (want, ms = 9000) => {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) { if ((await cap()) === want) return true; await sleep(150); }
      fail.push(`cảnh ${await floor()}: chờ "${want}" được "${await cap()}"`);
      return false;
    };
    const scenes = await pg.evaluate(async () => (await import("/tinhoc/luot/b09/scenes.js")).SCENES);
    for (let i = 0; i < 7; i++) {
      const sc = scenes[i], leaves = [];
      const walk = (list, path) => list.forEach((c, n) => (c.next ? walk(c.next, [...path, [n, c]]) : leaves.push([...path, [n, c]])));
      walk(sc.choices, []);
      await waitCap(sc.intro);
      await shot(`${i}-a`);
      for (let k = 0; k < leaves.length; k++) {
        for (const [n, c] of leaves[k]) { await tap("c" + n); await waitCap(c.cap); }
        paths++;
        await sleep(3200);
        await shot(`${i}-${k}`);
        const last = leaves[k][leaves[k].length - 1][1];
        const over = await pg.evaluate(() => [...document.querySelectorAll("#replies button")].filter((x) => x.scrollHeight > x.clientHeight + 2 || x.scrollWidth > x.clientWidth + 2).length);
        if (over) fail.push(`cảnh ${i}: chữ tràn nút`);
        /* chọn "stay" thì các lựa chọn vẫn còn: đi tiếp nhánh sau luôn, không tua */
        if (!last.stay) { await tap("back"); await waitCap(sc.intro); await sleep(600); }
        else if (leaves[k + 1]) leaves[k + 1] = leaves[k + 1].slice(leaves[k].length - 1);
      }
      await tap("next");
      await sleep(500);
    }
    if ((await floor()) !== 7) fail.push("không tới cảnh cuối");
    await shot("7-a");
    await tap("photo");
    if ((await cap()) !== "Chọn đủ 3 miếng đã.") fail.push("chưa đủ miếng mà vẫn xuất ảnh: " + (await cap()));
    for (const n of [0, 3, 6, 8]) await tap("rule" + n);
    const rules = await pg.evaluate(() => window.__luot.save.rules.join());
    if (rules !== "3,6,8") fail.push("giữ miếng sai: " + rules);
    await sleep(900);
    await shot("7-b");
    await tap("photo"); await sleep(1800); await shot("7-photo");
    const img = await pg.evaluate(async () => {
      const i = document.querySelector("img.preview");
      if (!i) return null;
      const bl = await (await fetch(i.src)).blob();
      const data = await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result.split(",")[1]); f.readAsDataURL(bl); });
      return [i.naturalWidth, i.naturalHeight, data];
    });
    if (!img || img[0] !== 1080 || img[1] !== 1920) fail.push("không có ảnh 1080x1920");
    else require("fs").writeFileSync(DIR + tag + "-anh-xuat.png", Buffer.from(img[2], "base64"));
    await tap("close");
    await tap("dare"); await tap("dare1"); await sleep(600);
    const link = await pg.evaluate(() => document.querySelector(".link")?.value);
    await tap("close");
    const unsafe = await pg.evaluate(() => ({ a: document.querySelectorAll("#stage a").length, input: document.querySelectorAll("input, textarea, [contenteditable]").length }));
    if (unsafe.a || unsafe.input) fail.push("có link thật hoặc ô nhập " + JSON.stringify(unsafe));
    if (link) {
      await pg.goto(link, { waitUntil: "networkidle0" }); await sleep(1200);
      if ((await floor()) !== 1) fail.push("link đố mở sai cảnh " + (await floor()));
      await waitCap("Bạn đố: gặp cái này thì sao?");
      await shot("dare-a");
      await tap("c1"); await waitCap(scenes[1].choices[1].cap);
      await sleep(600); await tap("own"); await sleep(1500);
      if ((await pg.evaluate(() => location.hash)) !== "") fail.push("nút Tới lượt tớ không bỏ link đố");
    } else fail.push("không có link");
    /* bàn phím: chọn bằng Enter, tiêu điểm ở lại nút trả lời; mũi tên lật cảnh */
    await pg.evaluate(() => window.__luot.pager.go(2)); await sleep(700);
    await pg.focus('[data-k="c1"]'); await pg.keyboard.press("Enter"); await waitCap(scenes[2].choices[1].cap);
    if ((await pg.evaluate(() => document.activeElement?.dataset?.k)) !== "back") fail.push("bàn phím: mất tiêu điểm sau khi chọn");
    await pg.keyboard.press("Enter"); await waitCap(scenes[2].intro);
    await pg.keyboard.press("ArrowDown"); await sleep(600);
    if ((await floor()) !== 3) fail.push("mũi tên không lật cảnh");
  } finally { await b.close(); }
  console.log(JSON.stringify({ tag, paths, fail: [...new Set(fail)].slice(0, 14), errs: errs.slice(0, 6) }));
})();
