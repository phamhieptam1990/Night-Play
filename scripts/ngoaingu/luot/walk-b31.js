// robot chạm/vuốt thật đi hết b31. node walk-b31.js <w> <h> <fs> <tag>
require("./fn-walk-lib.js").walk("b31", async (r) => {
  const { tap, to, end, swipe, shot, sleep } = r;
  /* 1: chia 100; thử sai cả hai kiểu */
  await shot("1a");
  await tap("inc"); await end("1b", "Khoan! 100 còn chia đều cho 2");
  await tap("div"); await end("1c", "Chia đều! Ghi 2 vào đơn, còn 50");
  await tap("div"); await end("1d", "Chia đều! Ghi 2 vào đơn, còn 25");
  await tap("div"); await end("1e", "25 chia 2 còn dư 1");
  for (let i = 0; i < 3; i++) { await tap("inc"); await sleep(300); }
  await tap("div"); await end("1f", "Chia đều! Ghi 5");
  await tap("div"); await end(1, "100 = 2 x 2 x 5 x 5. Đơn xong!");
  await swipe();
  /* 2: ráp sai (chạy mãi / kẹt) rồi đúng */
  await tap("run"); await end("2a", "Còn ô trống");
  for (const k of ["b-b", "b-a", "b-c", "b-d"]) await tap(k);
  await tap("run"); await end("2b", "Máy kẹt");
  await tap("b-x");
  for (const k of ["b-a", "b-d", "b-c", "b-b"]) await tap(k);
  await tap("run"); await end("2c", "Máy", 16000);
  await tap("b-x");
  for (const k of ["b-a", "b-b", "b-c", "b-d"]) await tap(k);
  await tap("run"); await end(2, "Máy chạy đúng", 14000);
  await swipe();
  /* 3: đủ ba kiểu nổ, rồi a = 0 */
  await tap("run"); await end("3a", "delta > 0");
  await tap("ctl-c", 1); await tap("run"); await end("3b", "delta = 0");
  await to("c", 3); await tap("run"); await end(3, "delta < 0");
  await to("a", 0); await tap("run"); await end("3c", "a = 0");
  await swipe();
  /* 4: if lọt số sai, while chặn */
  await tap("card-2"); await end("4a", "-2 chưa lớn hơn 0");
  await tap("card0"); await end("4b", "if chỉ hỏi lại");
  await tap("ctl-w", 1); await end("4c", "0 chưa lớn hơn 0");
  await tap("card5"); await end(4, "while hỏi tới khi đúng");
  await tap("card-new"); await end("4d", "Dùng while rồi");
  await swipe();
  /* 5: Euclid */
  await tap("run"); await end("5a", "Cắt 2 ô cạnh 18");
  await tap("run"); await end("5b", "Cắt 1 ô cạnh 12");
  await tap("run"); await end(5, "b = 0: ô to nhất cạnh 6", 12000);
  await swipe();
  /* 6: đóng gói, gửi bạn */
  await tap("m-ucln"); await tap("run"); await end("6a", "ucln(84, 18) = 6");
  await tap("m-tach"); await tap("run"); await end(6, "tach(84) trả về [2, 2, 3, 7]");
  return r.share(async () => {
    await shot("dare-a");
    if (!(await r.cap()).startsWith("Bạn gửi đơn")) r.fail.push("link không mở đơn đố");
    await tap("run"); await end("dare-b", "Hàng đã đóng hộp");
    const right = await r.pg.evaluate(() => {
      const list = [...document.querySelectorAll('[data-k^="guess"]')];
      return list.findIndex((b) => b.textContent === "[2, 2, 3, 7]");
    });
    await tap("guess" + ((right + 1) % 3)); await end("dare-c", "✗ Chưa phải");
    await tap("guess" + right); await end("dare", "✓ Trúng phóc");
  });
});
