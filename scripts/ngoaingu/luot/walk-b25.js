// robot chạm/vuốt thật đi hết b25. node walk-b25.js <w> <h> <fs> <tag>
const { session, sleep } = require("./extra-train-lib.js");
(async () => {
  const [w, h, fs, tag] = process.argv.slice(2);
  let link = null;
  const out = await session("b25", { w: +w, h: +h, fs, tag }, async (t) => {
    /* khối mã ở máy thấp cuộn được: cuộn tới chip trước khi chạm */
    const tap = async (k, ms) => {
      await t.pg.evaluate((k) => document.querySelector(`#lines [data-k="${k}"]`)?.scrollIntoView({ block: "nearest" }), k);
      if (!k.startsWith("ctl-")) return t.tap(k, ms);
      /* chip trong mã: nửa phải là tăng, nửa trái là giảm */
      const r = await t.pg.evaluate((k) => { const b = document.querySelector(`#lines [data-k="${k}"]`).getBoundingClientRect(); return [b.x + b.width * 0.75, b.y + b.height / 2, b.height]; }, k);
      if (r[2] < 43) t.fail.push("chip nhỏ " + k);
      await t.pg.touchscreen.tap(r[0], r[1]);
      await sleep(ms ?? 300);
    };
    await t.shot("1a");
    await tap("run"); await t.end("1b", "\"12\" bắt đầu");
    await tap("ctl-q"); await tap("run"); await t.end("1", "\"AB\" viết hoa", 20000);
    await t.swipe();
    await t.shot("2a");
    await tap("chop", 200); await t.end("2", "Hai dấu cách");
    await t.swipe();
    await t.shot("3a");
    await tap("ctl-sep", 900); await t.end("3", "split(\",\") cắt đúng");
    await t.swipe();
    await tap("ctl-j", 900); await t.end("4", "\"-\".join(ds)");
    await t.swipe();
    await tap("pop"); await t.end("5", "Tên là \"An\"");
    await tap("ctl-ten"); await tap("run"); await t.end("5b", "Tên là \"Hà\"");
    await t.swipe();
    await tap("str"); await t.end("6a", "Chưa đổi số");
    await tap("num"); await t.end("6", "float() đổi chữ");
    await t.swipe();
    await t.shot("7a");
    await tap("style"); await t.end("7b", "Biệt danh: An.Lê");
    await tap("name"); await tap("style"); await t.end("7c", "Biệt danh: Mai_Trần_Thị");
    await tap("style"); await t.end("7", "Kiểu Tây: Mai Trần Thị");
    const done = await t.done();
    if (done.length !== 7) t.fail.push("cảnh chưa tính xong: " + done);
    await tap("more", 600); await tap("photo", 100); await sleep(3500); await t.shot("7photo");
    if (!(await t.pg.evaluate(() => document.querySelector("img.preview")?.naturalWidth === 1080))) t.fail.push("không có ảnh");
    await tap("close", 500);
    await tap("more", 600); await tap("dare", 800);
    link = await t.pg.evaluate(() => document.querySelector(".link")?.value);
    await tap("close", 500);
    if (!link) return void t.fail.push("không có link");
    await t.pg.goto(link, { waitUntil: "networkidle0" }); await t.pg.reload({ waitUntil: "networkidle0" }); await sleep(1500);
    if (!(await t.cap()).startsWith("Đố: bảng tên")) t.fail.push("link không mở câu đố: " + (await t.cap()));
    await t.shot("dare");
    /* tên số 1: đáp án đúng ở vị trí thứ hai (xem guesses) */
    const i = await t.pg.evaluate(() => [...document.querySelectorAll("#bar .pick")].findIndex((b) => b.textContent === "Trần Thị Mai"));
    await tap("g" + i); await t.end("dare-b", "Đúng! Tên gốc: Trần Thị Mai");
  });
  console.log(JSON.stringify({ tag, ...out, link }));
})();
