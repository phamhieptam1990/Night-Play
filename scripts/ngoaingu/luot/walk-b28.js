// robot chạm/vuốt thật đi hết b28. node walk-b28.js <w> <h> <fs> <tag>
require("./fn-walk-lib.js").walk("b28", async (r) => {
  const { tap, to, end, swipe, shot, sleep, pg, fail } = r;
  const boxes = () => pg.evaluate(() => window.__luot.running);
  /* 1: phòng dựng lên rồi đóng */
  await shot("1a");
  await tap("run"); await end("1b", "Trong phòng có n và b"); await tap("ret");
  await end(1, "Hàm xong: n và b biến mất");
  await swipe();
  /* 2: hai hộp t */
  await tap("run"); await end("2a", "Hai hộp t: trong 6"); await tap("ret"); await end(2, "In 6 10");
  await swipe();
  /* 3: nhìn qua kính */
  await tap("look"); await end("3a", "Gọi g trước đã");
  await tap("run"); await end("3b", "Phòng không có t"); await tap("outer"); await sleep(1100); await shot("3c"); await end(3, "Đọc qua kính: ra 11");
  await swipe();
  /* 4: NameError */
  await tap("run"); await end(4, "NameError: ngoài sân không có b");
  await tap("v-a"); await tap("run"); await end("4b", "NameError: ngoài sân không có a");
  await tap("v-y"); await tap("run"); await end("4c", "y ở ngoài nên in được 6");
  await swipe();
  /* 5: global */
  await tap("run"); await end("5a", "Hộp t mới mọc trong phòng"); await tap("ret"); await end("5b", "In 3 10");
  await tap("line-g"); await tap("run"); await end("5c", "Tay với ra"); await tap("ret"); await end(5, "Có global: in 3 3");
  await swipe();
  /* 6: cắm cờ */
  await tap("run"); await end("6a", "Cắm cờ đã");
  await tap("flag-in"); await tap("run"); await end("6b", "Tay với ra sửa"); await tap("ret"); await end("6c", "Lệch cờ: t ngoài đổi, in 15 15");
  await tap("c-out"); await tap("run"); await end("6d", "Tay với ra sửa"); await tap("ret"); await end(6, "Trúng cờ! Máy in 15 15");
  await tap("next"); await tap("c-in"); await tap("run"); await end("6e", "Hộp t trong phòng đổi"); await tap("ret"); await end("6f", "Trúng cờ! Máy in 6 10");
  await tap("next"); await tap("flag-out"); await tap("run"); await end("6g", "Hộp t trong phòng đổi"); await tap("ret"); await end("6h", "Lệch cờ: chỉ t trong đổi, in 20 10");
  return r.share(async () => {
    await shot("dare-a");
    if (!(await r.cap()).startsWith("Bạn đố")) fail.push("link không mở câu đố");
    await tap("c-in"); await tap("run"); await end("dare-b", "Hộp t trong phòng đổi"); await tap("ret"); await end("dare", "Trúng cờ! Máy in 20 10");
  });
});
