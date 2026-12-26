// robot chạm/vuốt thật đi hết b27. node walk-b27.js <w> <h> <fs> <tag>
require("./fn-walk-lib.js").walk("b27", async (r) => {
  const { tap, to, end, swipe, shot } = r;
  /* 1: ba phễu */
  await shot("1a");
  await tap("run"); await end("1b", "Thả đủ 3 viên");
  for (const k of ["10", "5", "3"]) await tap("ball" + k);
  await end(1, "Viên vào phễu theo thứ tự: ra 18", 12000);
  await swipe();
  /* 2: đổi chỗ */
  await tap("run"); await end("2a", "a = 12, b = 4: ra 3.0");
  await tap("swap"); await tap("run"); await end(2, "Đổi thứ tự là đổi kết quả");
  await swipe();
  /* 3: thiếu, thừa, đủ */
  await tap("call1"); await end("3a", "Thiếu đối số: TypeError");
  await tap("call2"); await end("3b", "Thiếu đối số: TypeError");
  await tap("call3"); await end(3, "Thừa đối số cũng TypeError");
  await tap("call0"); await end("3c", "Đủ 3 đối số");
  await swipe();
  /* 4: phép tính */
  await tap("run"); await end(4, "Tính x + 1 = 5 trước");
  await tap("ctl-e", 1); await tap("pot"); await end("4b", "Tính x * 3 = 12 trước");
  await swipe();
  /* 5: công tắc b */
  await tap("run"); await end("5a", "b = 0 cộng hết: ra -2", 14000);
  await tap("b1"); await tap("run"); await end(5, "b = 1 bỏ số âm: ra 4", 14000);
  await swipe();
  /* 6: tên lai */
  await tap("run"); await end(6, "An + Khánh = AKnhánh", 14000);
  await tap("ctl-u", 1); await tap("run"); await end("6b", "Bình + Khánh = BKìhnáhnh", 14000);
  return r.share(async () => {
    await shot("dare-a");
    if (!(await r.cap()).startsWith("Bạn gửi tên lai")) r.fail.push("link không mở tên lai");
    await tap("run"); await end("dare", "Bình + Khánh", 14000);
  });
});
