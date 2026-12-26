// robot chạm/vuốt thật đi hết b16. node walk-b16.js <w> <h> <fs> <tag>
require("./walk-garden-io-lib.js")("b16", async (t) => {
  /* 1: nói tưới đi, gạt sai rồi gạt đúng 10110010 */
  await t.shot("1a");
  await t.tap("say"); await t.end("1b", "Robot đứng hình");
  await t.tap("bit0"); await t.tap("send"); await t.end("1c", "Sai 3 công tắc");
  for (const i of [2, 3, 6]) await t.tap("bit" + i);
  await t.shot("1d"); await t.tap("send"); await t.end("1", "Nhích một ô");
  await t.swipe();
  /* 2: ba loa */
  /* cảnh 2 không bao giờ được hiện chữ Error: theo dõi mọi lần đổi chữ trên trang */
  await t.pg.evaluate(() => {
    window.__err = [];
    const look = () => { const s = document.querySelector("#code").textContent + " " + document.querySelector("#cap").textContent;
      if (/error/i.test(s)) window.__err.push(s.slice(0, 120)); };
    window.__errWatch = new MutationObserver(look);
    window.__errWatch.observe(document.body, { subtree: true, childList: true, characterData: true });
    look();
  });
  const note = async (n, want) => {
    const s = await t.pg.evaluate(() => document.querySelector("#vars").textContent);
    if (s !== want) t.fail.push(`cảnh ${n}: dòng dưới mã chờ "${want}" mà được "${s}"`);
  };
  await t.tap("run"); await t.end("2a", "Dãy 0, 1"); await note("2a", "máy hiểu ngay");
  await t.tap("who1"); await t.tap("run"); await t.end("2b", "ADD là từ viết tắt"); await note("2b", "máy vẫn cần dịch");
  await t.tap("who2"); await t.tap("run"); await t.end("2", "Càng lên cao"); await note("2", "in ra: 5");
  const seen = await t.pg.evaluate(() => { window.__errWatch.disconnect(); return window.__err; });
  if (seen.length) t.fail.push("cảnh 2 hiện chữ Error: " + seen[0]);
  await t.swipe();
  /* 3: phiên dịch */
  await t.tap("run"); await t.end("3a", "Thiếu người dịch");
  await t.tap("man"); await t.tap("run"); await t.end("3b", "Thông dịch: đọc dòng nào");
  await t.tap("how1"); await t.tap("run"); await t.end("3", "Biên dịch: dịch cả bài", 14000);
  await t.swipe();
  /* 4: phép tính */
  await t.tap("run"); await t.end("4a", "Nhân trước");
  await t.to("e", "5/2"); await t.end("4", "5/2 = 2.5");
  await t.to("e", "4/2"); await t.end("4b", "4/2 ra 2.0");
  await t.to("e", "12 + 1.5"); await t.end("4c", "Cộng với số thực");
  await t.to("e", '"3 + 7 =", 3+7'); await t.end("4d", "print() in chữ");
  await t.swipe();
  /* 5: lỗi cú pháp */
  await t.tap("run"); await t.end("5a", "Máy chỉ đúng dòng 2");
  await t.tap("line-q"); await t.tap("line-ok"); await t.tap("run"); await t.end("5b", "Máy chỉ đúng dòng 3");
  await t.tap("line-q"); await t.tap("run"); await t.end("5", "Viết đúng quy tắc");
  await t.swipe();
  /* 6: chú thích */
  await t.tap("run"); await t.end("6a", "Cả ba luống");
  await t.tap("line-c1"); await t.tap("run"); await t.end("6", "Dòng có # bị bỏ qua: luống 2");
  await t.swipe();
  /* 7: bài chào */
  await t.shot("7a");
  await t.tap("type"); await t.sleep(300); await t.pg.type('[data-k="text"]', "Minh"); await t.tap("text-ok"); await t.sleep(400);
  await t.to("loi", '"Xin chào"'); await t.tap("run"); await t.end("7", "Xin chào Minh!");
  await t.share("#t=chao");
});
