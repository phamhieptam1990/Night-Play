// robot chạm/vuốt thật đi hết b32. node walk-b32.js <w> <h> <fs> <tag>
require("./fn-walk-lib.js").walk("b32", async (r) => {
  const { tap, to, end, swipe, shot, sleep } = r;
  /* 1: phát thẻ, có một lần chọn sai */
  await shot("1a");
  await tap("to-s"); await end("1b", "✗ Thẻ bật ra");
  await tap("to-l"); await end("1c", "✓ ['Lan', 'Hương'] là danh sách");
  await tap("h-s"); await end("1d", "✓ 'Lan-Hương' là xâu");
  await tap("to-l"); await end("1e", "✓ [5, 2, 9, 1] là danh sách");
  await tap("to-s"); await end("1f", "✓ 'L' là xâu");
  await tap("h-l"); await end(1, "✓ [2, 9] là danh sách. Phát đủ 5 thẻ!");
  await swipe();
  /* 2: chỉ số sai rồi đúng */
  await tap("run"); await end("2a", "✗ Khách lắc đầu", 12000);
  await to("h", 0); await to("d", "len(t) - 1"); await to("n", -1);
  await tap("run"); await end(2, "✓ Đúng tên!", 12000);
  await tap("guest"); await tap("guest"); await tap("run"); await end("2b", "✓ Đúng! Thử khách tên dài", 12000);
  await swipe();
  /* 3: bốn hành tinh, rồi làm lệch dãy */
  await tap("p0"); await end("3a", "✓ i = 0: Mặt Trăng, cân 81.0 N");
  await tap("p1"); await end("3b", "✓ i = 1: Hỏa tinh");
  await tap("p2"); await end("3c", "✓ i = 2: Kim tinh, cân 443.5 N");
  await tap("p3"); await end(3, "✓ i = 3: Mộc tinh, cân 1239.5 N");
  await tap("shift"); await end("3d", "✗ Mộc tinh mà");
  await swipe();
  /* 4: ba năm */
  await tap("run"); await end("4a", "1900 chia hết 100");
  await tap("ctl-y", 1); await tap("run"); await end("4b", "2000 chia hết cho 400");
  await tap("ctl-y", 1); await tap("run"); await end(4, "2100 chia hết 100");
  await swipe();
  /* 5: 49: phanh sớm, rồi đúng chỗ */
  await tap("brk"); await end("5a", "✗ 49 chia 2 còn dư 1");
  for (let i = 0; i < 5; i++) { await tap("kinc"); await sleep(500); }
  await end("5b", "49 % 7 = 0");
  await tap("brk"); await end(5, "✓ break! 49 = 7 × 7");
  await to("n", 91); await sleep(200);
  for (let i = 0; i < 8; i++) { await tap("kinc"); await sleep(500); }
  await end("5c", "Hết vòng. 91 không nguyên tố");
  await swipe();
  /* 6: ghép máy, in huy hiệu, gửi bạn */
  await tap("run"); await end("6a", "✗ Thiếu máy tách tên");
  await tap("part0"); await tap("part1"); await tap("run"); await end(6, "✓ Huy hiệu của Hương: 185.5 N", 12000);
  return r.share(async () => {
    await shot("dare-a");
    if (!(await r.cap()).startsWith("Bạn gửi huy hiệu")) r.fail.push("link không mở huy hiệu đố");
    await tap("run"); await end("dare-b", "Máy in xong");
    await tap("guess0"); await end("dare-c", "✗ Chưa phải");
    await tap("guess1"); await end("dare", "✓ Trúng phóc");
  });
});
