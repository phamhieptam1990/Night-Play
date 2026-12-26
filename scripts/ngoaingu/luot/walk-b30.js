// robot chạm/vuốt thật đi hết b30. node walk-b30.js <w> <h> <fs> <tag>
require("./fn-walk-lib.js").walk("b30", async (r) => {
  const { tap, end, swipe, shot, sleep } = r;
  /* 1: ba test xanh, bọ vẫn cười */
  await shot("1a");
  await tap("nem5"); await end("1b", "Điểm 5: đèn xanh");
  await tap("nem9"); await end("1c", "Điểm 9: đèn xanh");
  await tap("nem10"); await end(1, "3 đèn xanh mà bọ");
  await swipe();
  /* 2: biên và ngoài miền */
  await tap("t4"); await end("2a", "Đèn đỏ đúng ranh giới");
  await tap("t1"); await end("2b", "0 là biên");
  await tap("t6"); await end("2c", "10 là biên");
  await tap("t7"); await end(2, "Biên, ngoài miền");
  await swipe();
  /* 3: cờ dừng */
  await tap("run"); await end("3a", "Chạy vèo qua");
  await tap("line-f2"); await tap("run"); await end("3b", "Cờ không bị chạm");
  await tap("line-f2"); await tap("line-f1"); await tap("run"); await end(3, "Máy đứng: 8 > 8");
  await tap("run"); await end("3c", "Chạy hết rồi");
  await swipe();
  /* 4: sửa rồi test lại */
  await tap("run"); await end("4a", "Vẫn đỏ ở 8", 12000);
  await tap("ctl-c", 1); await tap("run"); await end("4b", "8 xanh rồi, mà 7.5", 12000);
  await tap("ctl-c", 1); await tap("run"); await end(4, "Cả dãy xanh", 12000);
  await swipe();
  /* 5: gắn loa */
  await tap("run"); await end("5a", "Chỉ thấy 4", 14000);
  await tap("line-l"); await tap("run"); await end(5, "Nghe rõ từng cặp", 16000);
  await swipe();
  /* 6: chèn */
  await tap("run"); await end("6a", "Lá 10 ở đầu", 20000);
  await tap("ctl-b", 1); await tap("run"); await end(6, "j > 0: lá đầu", 20000);
  await swipe();
  /* 7: bộ test của em */
  await tap("run"); await end("7a", "Chạm vài trạm");
  for (const k of ["t0", "t1", "t4", "t6"]) await tap(k);
  await tap("run"); await end("7b", "Xanh hết mà bọ");
  await tap("t0"); await tap("t3"); await tap("run"); await end(7, "Đèn đỏ: tóm được bọ");
  return r.share(async () => {
    await shot("dare-a");
    if (!(await r.cap()).startsWith("Bộ test của bạn")) r.fail.push("link không mở bộ test");
    await tap("run"); await end("dare-b", "Gài một con bọ");
    await tap("gai4"); await tap("run"); await end("dare-c", "Bọ lọt lưới");
    await tap("gai1"); await tap("run"); await end("dare", "Bộ test của bạn bắt được");
  });
});
