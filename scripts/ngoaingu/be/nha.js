/* Robot căn nhà lớp 1 (gọi qua walk.js nha): bốn phòng, món quà "sắp có", vào bài, tiến độ giữ đồ lại, đường về. */
const { open, sleep, BASE, outDir } = require("./lib.js");

module.exports = async (browser, w, h, fontSize, theme, tag) => {
  const r = await open(browser, { w: +w, h: +h, fontSize, theme, dir: outDir("nha") });
  const { page, fail, errs, tap, audit, shot } = r;
  const said = () => page.evaluate(() => window.__nha.said);
  const room = () => page.evaluate(() => window.__nha.room);
  try {
    await page.goto(`${BASE}/tinhoc/lop-1/`, { waitUntil: "networkidle0" });
    await sleep(1800);
    await audit("nhà");
    await shot(tag + "-0");
    const counts = [4, 4, 5, 3];
    for (let i = 1; i <= 4; i++) {
      await tap("p" + i, 1600);
      if ((await room()) !== i) fail.push("không vào được phòng " + i);
      await audit("phòng " + i);
      const n = await page.$$eval("#hots .hot", (e) => e.length);
      if (n !== counts[i - 1]) fail.push(`phòng ${i}: ${n} món, cần ${counts[i - 1]}`);
      await shot(`${tag}-${i}`);
      if (i === 3 && (await page.$$eval('[data-k="b12"], [data-k="b13"]', (e) => e.filter((x) => !x.getAttribute("aria-label").includes("sắp có")).length)) !== 2) fail.push("b12, b13 chưa mở");
      if (i === 4) {
        await tap("b14", 900);
        if (!(await said()).includes("sapco")) fail.push("quà chưa mở không nói sắp có");
        if (!page.url().includes("/lop-1/")) fail.push("quà chưa mở lại chuyển trang");
      }
      await tap("back", 1400);
      if ((await room()) !== 0) fail.push("nút về không ra cả nhà, phòng " + i);
    }
    await tap("parent", 500);
    await shot(tag + "-sheet");
    await tap("close", 300);
    await tap("p1", 1600);
    await Promise.all([page.waitForNavigation({ timeout: 8000 }).catch(() => fail.push("không vào được bài b01")), tap("b01", 200)]);
    if (!page.url().includes("/tinhoc/be/b01/")) fail.push("sai bài: " + page.url());
    await sleep(800);
    /* đã xong b01: món đồ ở lại trong phòng */
    await page.evaluate(() => localStorage.setItem("th-progress-lop-1", JSON.stringify({ b01: { done: 1 } })));
    await page.goto(`${BASE}/tinhoc/lop-1/#p1`, { waitUntil: "networkidle0" });
    await sleep(1800);
    await audit("phòng 1 đã xong b01");
    if (!(await page.$('[data-k="b01"][aria-label*="đã chơi"]'))) fail.push("b01 chưa hiện đã chơi");
    await shot(tag + "-done");
    /* sân vườn: xong b09-b13 thì đủ năm món; chạm b12, b13 vào đúng bài */
    await page.evaluate(() => localStorage.setItem("th-progress-lop-1", JSON.stringify(Object.fromEntries([9, 10, 11, 12, 13].map((n) => ["b" + String(n).padStart(2, "0"), { done: 1 }])))));
    for (const id of ["b12", "b13"]) {
      await page.goto(`${BASE}/tinhoc/lop-1/#p3`, { waitUntil: "networkidle0" });
      await page.reload({ waitUntil: "networkidle0" });
      await sleep(1800);
      await audit("phòng 3 đã xong");
      await shot(`${tag}-san`);
      await Promise.all([page.waitForNavigation({ timeout: 8000 }).catch(() => fail.push("không vào được bài " + id)), tap(id, 200)]);
      if (!page.url().includes(`/tinhoc/be/${id}/`)) fail.push("sai bài: " + page.url());
    }
    await page.goto(`${BASE}/tinhoc/lop-1/#b02`, { waitUntil: "networkidle0" });
    await sleep(800);
    if (!page.url().includes("/tinhoc/be/b02/")) fail.push("#b02 không sang bài: " + page.url());
    await page.goto(`${BASE}/tinhoc/lop-1/`, { waitUntil: "networkidle0" });
    await sleep(1000);
    await Promise.all([page.waitForNavigation({ timeout: 8000 }).catch(() => fail.push("nút về Tin học không chạy")), tap("back", 100)]);
    if (!/\/tinhoc\/$/.test(page.url())) fail.push("nút về: " + page.url());
  } catch (e) {
    fail.push("hỏng: " + e.message);
  }
  await r.context.close();
  return { id: "nha", tag, fail, errs };
};
