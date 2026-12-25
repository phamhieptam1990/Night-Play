// robot chạm thật đi nhánh tốt, nhánh dở, tua lại (cả từ dây công đoạn), thẻ vai, link rủ, ảnh 9:16. node walk-b34.js <w> <h> <fs> <tag>
const p = require("puppeteer-core");
const DIR = (process.env.OUT || require("os").tmpdir() + "/luot") + "/b34/";
require("fs").mkdirSync(DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const [w, h, fs, tag] = process.argv.slice(2), touch = +w < 1000 || /^ip/.test(tag);
  const b = await p.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const errs = [], fail = [];
  let taps = 0;
  try {
    const pg = await b.newPage();
    await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch });
    if (process.env.THEME) await pg.emulateMediaFeatures([{ name: "prefers-color-scheme", value: process.env.THEME }]);
    pg.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errs.push(m.text()));
    pg.on("pageerror", (e) => errs.push(e.message));
    pg.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
    await pg.evaluateOnNewDocument((fs) => { if (!sessionStorage.getItem("k")) { localStorage.clear(); sessionStorage.setItem("k", "1"); } localStorage.setItem("ng-rp-fs", fs); }, fs);
    await pg.goto("http://127.0.0.1:8124/tinhoc/luot/b34/", { waitUntil: "networkidle0" });
    await sleep(1200);
    const shot = async (n) => { await sleep(700); await pg.screenshot({ path: `${DIR}${tag}-${n}.png` }); };
    const get = (f) => pg.evaluate(f);
    const floor = () => get(() => window.__luot.floor);
    const state = () => get(() => window.__luot.save.s);
    const cap = () => get(() => document.querySelector("#cap").textContent);
    async function check(where) {
      const bad = await get(() => {
        const out = [], W = innerWidth, H = innerHeight;
        const list = [...document.querySelectorAll("#cap, #bar .note, #bar button, #nav button, #snd, #book")].filter((e) => e.getClientRects().length);
        const rs = list.map((e) => e.getBoundingClientRect());
        list.forEach((e, i) => {
          const r = rs[i], n = e.dataset.k || e.id || e.className;
          if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1) out.push("ngoài màn " + n);
          if (e.tagName === "BUTTON" && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2)) out.push("chữ tràn " + n);
          for (let j = i + 1; j < list.length; j++) {
            const o = rs[j];
            if (!e.contains(list[j]) && Math.min(r.right, o.right) - Math.max(r.left, o.left) > 2 && Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 2)
              out.push(`đè ${n} / ${list[j].dataset.k || list[j].id || list[j].className}`);
          }
        });
        return out;
      });
      bad.forEach((x) => fail.push(`${where}: ${x}`));
    }
    async function tap(k, ms = 650) {
      const r = await pg.evaluate((k) => {
        const e = [...document.querySelectorAll(`[data-k="${k}"]`)].find((x) => x.getClientRects().length);
        if (!e) return null;
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, top = document.elementFromPoint(x, y);
        return { x, y, w: r.width, h: r.height, cover: top === e || e.contains(top) ? "" : top?.outerHTML.slice(0, 80) };
      }, k);
      if (!r) return fail.push(`cảnh ${await floor()}: thiếu ${k}`);
      if (r.cover) fail.push(`cảnh ${await floor()}: bị đè ${k} bởi ${r.cover}`);
      if (Math.min(r.w, r.h) < 43.5) fail.push(`nhỏ ${k} ${r.w | 0}x${r.h | 0}`);
      if (touch) await pg.touchscreen.tap(r.x, r.y); else await pg.mouse.click(r.x, r.y);
      taps++;
      await sleep(ms);
      await check(`cảnh ${(await floor()) + 1} sau ${k}`);
    }
    const run = async (list) => { for (const k of list) await tap(k); };
    const want = (ok, msg) => ok || fail.push(msg);
    const states = () => get(async () => (await import("/tinhoc/luot/b34/rules.js")).steps(window.__luot.save.s).map((s) => s.state).join());

    /* nhánh dở: hỏi thiếu, có trò chơi, giao nhầm, bỏ thử, gửi link, bỏ bảo trì */
    await check("mở"); await shot("d0");
    await run(["q-color", "q-order"]); await shot("d1");
    await run(["spec"]); await shot("d2");
    want(/chưa hỏi/.test(await cap()), "thiếu lời báo còn ô trống");
    await run(["next", "b-game", "b-order"]);
    want(!(await get(() => document.querySelector('[data-k="b-pay"]'))), "chưa hỏi trả tiền mà vẫn có nút Đã trả tiền");
    await run(["try"]); await shot("d3");
    await run(["next", "r-pm", "r-dev", "r-eng"]); await shot("d4");
    want(/Trễ hạn/.test(await cap()), "giao nhầm mà không trễ hạn");
    await run(["next", "skip"]); await sleep(900); await shot("d5");
    want(/sập/.test(await cap()), "bỏ thử mà không sập");
    await run(["next", "link"]); await shot("d6");
    want(/sập/.test(await cap()), "ngày đầu không báo app sập");
    await run(["later", "drop"]); await shot("d7");
    await run(["next"]); await shot("d8");
    want((await states()) === "warn,warn,warn,warn,warn,warn,warn", "dây nhánh dở sai: " + (await states()));

    /* tua từ dây: đốt Kiểm thử */
    await run(["bead4", "rewind"]);
    want((await floor()) === 3 && (await state()).test === "", "tua về kiểm thử sai: cảnh " + (await floor()));
    await run(["test"]); await shot("g-bug");
    await run(["fix"]);
    want((await state()).test === "ok", "sửa lỗi không ghi");
    /* tua lại tại chỗ */
    await run(["back"]); want((await state()).test === "", "nút Tua lại không xoá"); await run(["test", "fix"]);
    /* về khảo sát, hỏi đủ */
    await run(["next"]); await tap("prev"); await tap("prev"); await tap("prev"); await tap("prev");
    want((await floor()) === 0, "không về được cảnh 1");
    await run(["back", "q-order", "q-out", "q-pay"]);
    want(await get(() => document.querySelector('[data-k="q-color"]').getAttribute("aria-disabled") === "true"), "hỏi quá 3 câu");
    await run(["spec"]); await shot("g1");
    await run(["next", "back"]);
    await run(["b-menu", "b-order", "b-out", "b-pay", "try"]); await shot("g2");
    want(/Ưng/.test(await cap()), "thiết kế đúng mà cô không ưng: " + (await cap()));
    await run(["next", "back", "r-dev", "r-eng", "r-pm"]); await shot("g3");
    want(/kịp/.test(await cap()), "giao đúng mà không kịp hạn");
    await run(["next", "next"]);
    want((await floor()) === 4, "không tới cảnh giao app");
    await run(["back", "guide"]); await shot("g4");
    want(/cười/.test(await cap()), "nhánh tốt ngày đầu còn lỗi: " + (await cap()));
    await run(["later", "maintain"]);
    await shot("g5");
    await run(["next"]); await shot("g6");
    want((await states()) === "ok,ok,ok,ok,ok,ok,ok", "dây nhánh tốt sai: " + (await states()));
    await run(["next"]); await shot("g7");
    want(/Hợp vai/.test(await cap()), "không có thẻ vai");
    want(await get(() => /không phải kết quả hướng nghiệp/.test(document.querySelector("#bar .note")?.textContent)), "thiếu lời rào thẻ vai");
    await tap("photo", 1800); await shot("photo");
    const img = await get(() => { const i = document.querySelector("img.preview"); return i && [i.naturalWidth, i.naturalHeight]; });
    want(img && img[0] === 1080 && img[1] === 1920, "không có ảnh 1080x1920");
    await tap("close");
    await tap("dare");
    const link = await get(() => document.querySelector(".link")?.value);
    await tap("close");
    await tap("jobs", 1800); await shot("jobs");
    want(await get(() => window.__luot.book.isOpen), "không mở được cơ hội nghề");
    await tap("so-close");
    /* tải lại giữ tiến độ */
    await pg.reload({ waitUntil: "networkidle0" }); await sleep(900);
    want((await floor()) === 6 && (await state()).asked.length === 3, "tải lại mất tiến độ");
    await tap("again", 1800);
    want((await floor()) === 0 && !(await state()).asked.length, "Chơi lại không xoá");
    if (link) {
      await pg.goto(link, { waitUntil: "networkidle0" }); await sleep(1500);
      want(/Bạn nhận vai|Bạn rủ/.test(await cap()), "link rủ không chào: " + (await cap()));
      await shot("dare");
    } else fail.push("không có link");
    /* bàn phím: chọn bằng Enter giữ tiêu điểm, mũi tên lật cảnh */
    await pg.focus('[data-k="q-out"]'); await pg.keyboard.press("Enter"); await sleep(400);
    want(await get(() => !!document.activeElement?.dataset?.k), "bàn phím: mất tiêu điểm");
    await pg.keyboard.press("ArrowDown"); await sleep(600);
    want((await floor()) === 1, "mũi tên không lật cảnh");
    want(await get(() => !document.querySelector("input:not(.link), textarea, [contenteditable]")), "có ô gõ");
  } catch (e) { fail.push("robot " + e.message); } finally { await b.close(); }
  console.log(JSON.stringify({ tag, taps, fail: [...new Set(fail)].slice(0, 14), errs: errs.slice(0, 6) }));
})();
