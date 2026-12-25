// robot chạm/vuốt thật đi hết b18. node walk-b18.js <w> <h> <fs> <tag>
require("./walk-garden-io-lib.js")("b18", async (t) => {
  /* 1: robot hỏi tên */
  await t.shot("1a");
  await t.tap("run"); await t.sleep(700); await t.shot("1b");
  await t.tap("ans1"); await t.end("1", 'input() đưa "Linh"');
  await t.swipe();
  /* 2: 5 + 5 = 55 */
  await t.tap("run"); await t.sleep(600); await t.tap("ans2"); await t.sleep(900); await t.shot("2a"); await t.tap("ans2");
  await t.end("2", '"5" + "5" = "55"');
  await t.swipe();
  /* 3: ép int từng giỏ (dòng mã và giỏ) */
  await t.tap("line-ea"); await t.end("3a", "Một số, một xâu");
  await t.tap("gio1"); await t.end("3", "int() đổi xâu thành số");
  await t.swipe();
  /* 4: phễu */
  await t.end("4a", "Được số nguyên 12");
  await t.to("x", '"10.35"'); await t.end("4b", "int() không nhận xâu có dấu chấm");
  await t.to("f", "float"); await t.end("4c", "float() cho số thực: 10.35");
  await t.to("x", "7.9"); await t.sleep(1800); await t.to("f", "int"); await t.end("4d", "int(7.9) còn 7: bỏ phần lẻ. Đủ cả ba!");
  await t.to("x", '"12+45"'); await t.end("4", '"12+45" là phép tính');
  await t.swipe();
  /* 5: soi bốn kiểu */
  await t.end("5a", "int: số nguyên.");
  await t.tap("mon1"); await t.end("5b", "float");
  await t.tap("mon2"); await t.end("5c", "str");
  await t.tap("mon3"); await t.end("5", "bool: chỉ True hoặc False. Đủ bốn kiểu!");
  await t.swipe();
  /* 6: print */
  await t.tap("tok0"); await t.tap("tok1"); await t.sleep(400); await t.tap("tok2"); await t.end("6a", "Mỗi dấu phẩy");
  await t.tap("tok3"); await t.end("6", "Mỗi dấu phẩy");
  await t.swipe();
  /* 7: lễ tân: sai tuổi rồi đúng */
  await t.shot("7a");
  await t.tap("run"); await t.sleep(600); await t.tap("ans0"); await t.sleep(900); await t.tap("ans3"); await t.end("7e", "int() chỉ đổi được chữ số");
  await t.tap("run"); await t.sleep(600);
  await t.tap("type"); await t.sleep(300);
  await t.pg.type('[data-k="text"]', "Minh"); await t.tap("text-ok"); await t.sleep(900); await t.shot("7b"); await t.tap("ans1");
  await t.end("7", "Hỏi, đổi kiểu, chào");
  await t.share("#t=hoi");
});
