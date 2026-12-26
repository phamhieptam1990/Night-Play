// robot chạm/vuốt thật đi hết b24. node walk-b24.js <w> <h> <fs> <tag>
const { session, sleep } = require("./extra-train-lib.js");
(async () => {
  const [w, h, fs, tag] = process.argv.slice(2);
  let link = null;
  const out = await session("b24", { w: +w, h: +h, fs, tag }, async (t) => {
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
    await tap("bead2"); await t.end("1b", "s[2] = \"t\"");
    await tap("over"); await t.end("1c", "len(s) = 6");
    await tap("last"); await t.end("1", "s[-1] là hạt cuối");
    await t.swipe();
    await t.shot("2a");
    await tap("yank", 200); await t.end("2", "Dây giữ chặt");
    await t.swipe();
    await tap("ctl-b"); await tap("ctl-b"); await tap("ctl-b"); await tap("ctl-a"); await tap("ctl-a", 800); await t.end("3", "s[2:5] = \"tho\"");
    await tap("sc-a"); await t.end("3b", "s[3:5] = \"ho\"");
    await t.swipe();
    await tap("cut"); await t.end("4a", "Xâu mới \"thoXY\"");
    await tap("mid"); await t.end("4", "Chèn \"XY\"");
    await t.swipe();
    await tap("run"); await t.end("5a", "Lọc số lẻ: \"173\"", 20000);
    await tap("i", 900); await t.end("5", "Hai cách duyệt đều được \"173\"", 24000);
    await tap("ctl-c"); await tap("run"); await t.end("5b", "Hai cách duyệt đều được \"82\"", 24000);
    await t.swipe();
    await tap("run"); await t.end("6", "Khung trùng", 20000);
    await tap("ctl-S"); await tap("run"); await t.end("6b", "Không chỗ nào");
    await tap("ctl-S"); await tap("ctl-q"); await tap("run"); await t.end("6c", "Không chỗ nào liền nhau đúng \"ab\"");
    await t.swipe();
    await t.shot("7a");
    await tap("word"); await t.end("7b", "Vòng tay \"Mthâninh\"");
    await tap("spot"); await tap("name"); await t.end("7", "Vòng tay \"Athânn\"");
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
    if (!(await t.cap()).startsWith("Đố: vòng tay")) t.fail.push("link không mở câu đố: " + (await t.cap()));
    await t.shot("dare");
    /* link: v + số tên, số từ, chỗ giấu; từ "thân" dài 4 */
    const k = +link.slice(-1);
    for (let i = 0; i < k; i++) await tap("ctl-a");
    for (let i = 2; i < k + 4; i++) await tap("ctl-b");
    await t.end("dare-b", "Đúng! Từ giấu là \"thân\"");
  });
  console.log(JSON.stringify({ tag, ...out, link }));
})();
