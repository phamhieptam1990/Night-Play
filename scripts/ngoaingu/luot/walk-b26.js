// robot chạm/vuốt thật đi hết b26. node walk-b26.js <w> <h> <fs> <tag>
require("./fn-walk-lib.js").walk("b26", async (r) => {
  const { tap, to, end, swipe, shot, sleep } = r;
  /* 1: ba máy bán sẵn, đổi dữ liệu */
  await shot("1a");
  await tap("m-abs"); await end("1b", "abs(-4) ra 4");
  await tap("m-len"); await end("1c", 'len ra 6');
  await to("len", "[5, 2, 9]"); await sleep(200);
  await tap("m-ord"); await end(1, "Máy có sẵn: gọi tên là chạy!");
  await tap("m-chr"); await end("1d", "Máy có sẵn");
  await swipe();
  /* 2: lắp sai rồi lắp đúng */
  await tap("run"); await end("2a", "Chưa có dòng nào");
  await tap("line-h"); await tap("line-f"); await tap("run"); await end("2b", "Ruột phải thụt vào");
  await tap("line-x"); await tap("line-t"); await tap("run"); await end("2c", "Dòng thụt vào mà chưa có def");
  await tap("line-x"); await tap("line-h"); await tap("line-t"); await tap("run"); await end(2, "Máy nằm im");
  await swipe();
  /* 3: thiếu, thừa, đúng */
  await tap("a-0"); await tap("run"); await end("3a", "Máy khựng: thiếu đối số");
  await tap("a-53"); await tap("run"); await end("3b", "Máy khựng: chỉ có một phễu");
  await tap("a-8"); await tap("lever"); await end(3, "Gọi f(8): x = 8, nhận về 16");
  await swipe();
  /* 4: print khác return */
  await tap("run"); await end("4a", "print chỉ hiện chữ");
  await tap("ctl-c", 1); await tap("run"); await end("4b", "None + 1 không cộng được");
  await tap("m-tra_ve"); await tap("run"); await end("4c", "Giỏ có 10 thật");
  await tap("ctl-c", 1); await tap("run"); await sleep(3500); await tap("m-in_ra"); await tap("run"); await end(4, "print chỉ hiện chữ");
  await swipe();
  /* 5: lọc số nguyên tố */
  await tap("run"); await end(5, "Viết prime một lần, lọc ra 8 số", 16000);
  await tap("ctl-m", 1); await tap("run"); await end("5b", "Viết prime một lần, lọc ra 4 số", 14000);
  await swipe();
  /* 6: máy riêng, gửi bạn */
  await tap("ctl-t", 1); await tap("ctl-b", 1); await tap("run"); await end(6, "sieu_may(4) trả về 16");
  return r.share(async () => {
    await shot("dare-a");
    if (!(await r.cap()).startsWith("Máy bí ẩn")) r.fail.push("link không mở máy bí ẩn");
    await tap("run"); await end("dare-b", "4 vào, 16 ra");
    await tap("guess0"); await end("dare-c", "Chưa phải");
    await tap("guess1"); await end("dare", "Trúng phóc");
  });
});
