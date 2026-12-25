// robot chạm/vuốt thật đi hết b29. node walk-b29.js <w> <h> <fs> <tag>
require("./fn-walk-lib.js").walk("b29", async (r) => {
  const { tap, to, end, swipe, shot, sleep } = r;
  /* 1: ba xe hỏng */
  await shot("1a");
  await tap("xe-a"); await end("1b", "Không nổ máy");
  await tap("xe-b"); await end("1c", "Chạy nửa đường");
  await tap("xe-c"); await end(1, "Chạy êm mà ra 3");
  await swipe();
  /* 2: thiếu ngoặc rồi dán */
  await tap("run"); await end("2a", "Không nổ máy: dòng 1");
  await tap("ngoac"); await sleep(400); await tap("run"); await end(2, "Đủ ngoặc");
  await swipe();
  /* 3: bốn kiểu nhập */
  await tap("in0"); await end("3a", "7 2 chạy trọn");
  await tap("in1"); await end("3b", "n là 0");
  await tap("in2"); await end("3c", "Chỉ một số");
  await tap("in3"); await end(3, "'a' không đổi");
  await swipe();
  /* 4: sáu lọ */
  await tap("lo-zero"); await end("4a", "Bắt được ZeroDivisionError");
  for (const [k, name] of [["index", "IndexError"], ["name", "NameError"], ["type", "TypeError"], ["value", "ValueError"]]) {
    await tap("lo-" + k); await end("4-" + k, "Bắt được " + name);
  }
  await tap("lo-indent"); await end(4, "Thụt lề sai");
  await swipe();
  /* 5: đếm kẹo */
  await tap("run"); await end("5a", "Máy không kêu. Vẫn sai");
  await r.to("r", "1, 4"); await tap("run"); await end(5, "range(1, 4) là 1, 2, 3");
  await swipe();
  /* 6: gài bọ, gửi bạn */
  await tap("run"); await end("6a", "Máy tốt");
  await tap("bug5"); await tap("run"); await end(6, "Bọ logic");
  return r.share(async () => {
    await shot("dare-a");
    if (!(await r.cap()).startsWith("Bạn gài")) r.fail.push("link không mở máy gài bọ");
    await tap("run"); await end("dare-b", "Đọc kết quả");
    await tap("line1"); await end("dare-c", "Dòng 1 sạch");
    await tap("line3"); await end("dare", "Tóm được");
  });
});
