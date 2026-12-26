// robot chạm/kéo thật đi hết 6 cảnh b33 (cả nhánh sai, tua lại), thẻ vai, ảnh 9:16, link rủ. node walk-b33.js <w> <h> <fs> <tag>
require("./walk-draw-lib.js").run("b33", async ({ tap, drag, doc, tapAt, mid, shot, check, want, cap, state, get, next, sleep }) => {
  /* 1: gửi khi mới hỏi một câu (khách chê), tua lại, hỏi đủ */
  await check("mở"); await shot("1a");
  await tap("q-sell"); await tap("send"); await shot("1b");
  want(/sai ý/.test(await cap()), "gửi thiếu mà không bị chê");
  await tap("back"); await tap("q-who"); await tap("q-where"); await shot("1c"); await tap("send"); await shot("1d");
  want(/thông điệp/.test(await cap()), "hỏi đủ mà chưa đạt: " + (await cap()));
  /* 2: nhận, chuyển đi, một đơn vuốt */
  await next(); await shot("2a");
  await tap("yes"); await tap("yes");
  await tap("yes"); want(/Trả lại/.test(await cap()), "nhận bản nhạc mà không bị trả"); await shot("2b");
  await tap("no");
  await tap("no"); want(/đi tiệm khác/.test(await cap()), "từ chối tờ rơi mà không mất khách");
  const c = await get(() => { const r = document.querySelector(".paper.order").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await drag(c, [c[0] + 110, c[1]], 500);
  await tap("no"); await tap("yes"); await tap("yes"); await shot("2c");
  want(/sản phẩm đồ hoạ/.test(await cap()), "chưa xong hộp đơn: " + (await cap()));
  /* 3: liếc khi còn rối, thu ngôi sao, dời đi, phóng tiêu đề */
  await next(); await shot("3a");
  await tap("look"); want(/WOW/.test(await cap()) || /WOW/.test(await get(() => document.querySelector(".bubble").textContent)), "bố cục rối mà không chê"); await shot("3b");
  await tapAt(await doc(50, 52)); for (let i = 0; i < 5; i++) await tap("small", 150);
  await drag(await doc(50, 40), await doc(84, 68));
  want((await state()).layers.find((o) => o.id === "deco").x > 70, "kéo ngôi sao không đi");
  await tapAt(await doc(50, 26)); want(await get(() => !!document.querySelector('[data-k="g-scale"]')), "không có tay nắm");
  const g = await mid("g-scale");
  await drag(g, [g[0] + 50, g[1] + 14]);
  want((await state()).layers.find((o) => o.id === "title").w > 50, "kéo tay nắm không co giãn");
  await tap("big"); await tap("front", 200); await shot("3c"); await tap("look"); await shot("3d");
  want(/đúng hình/.test(await cap()), "xếp đúng mà chưa đạt: " + (await cap()) + " / " + (await get(() => document.querySelector(".bubble").textContent)));
  /* 4: mỗi đơn thử một đồ nghề sai rồi đúng */
  await next(); await shot("4a");
  for (const [i, bad, good] of [[1, "ps", "ai"], [2, "ai", "ps"], [3, "ps", "id"], [4, "ai", "cad"]]) {
    await tap("t-" + bad); want((await cap()).startsWith("✕"), "đơn " + i + " sai mà không báo"); await shot(`4-${i}x`);
    await tap("t-" + good); want((await cap()).startsWith("✓"), "đơn " + i + " đúng mà không đạt"); await shot(`4-${i}o`);
    await tap("nextjob");
  }
  await shot("4z");
  /* 5: cãi, tua lại, hỏi, phác ba bản */
  await next(); await shot("5a");
  await tap("fight"); want(/mất đơn/.test(await cap()), "cãi mà không mất đơn"); await shot("5b");
  await tap("back"); await tap("ask"); await shot("5c"); await tap("three"); await shot("5d"); await tap("sk1"); await shot("5e");
  want(/Kiên nhẫn/.test(await cap()), "chọn bản mà chưa xong");
  /* 6: bản đồ, thẻ vai, ảnh, link */
  await next(); await shot("6a");
  await tapAt(await doc(24, 27)); want((await state()).seen.includes("uni"), "chạm nhà trên bản đồ không ăn");
  for (const k of ["p-school", "p-self", "p-jobs"]) await tap(k);
  await shot("6b"); await tap("card"); await shot("6c");
  await tap("photo", 1600); await shot("6-photo");
  const img = await get(() => { const i = document.querySelector("img.preview"); return i && [i.naturalWidth, i.naturalHeight]; });
  want(img && img[0] === 1080 && img[1] === 1920, "không có ảnh 1080x1920");
  await tap("close");
  await tap("dare");
  want(/tinhoc\/luot\/b33/.test(await get(() => document.querySelector(".link")?.value || "")), "thiếu link rủ");
  await tap("close");
  await tap("so", 1600); want(await get(() => window.__luot.book.isOpen), "nút Sổ tay không mở sổ"); await shot("6-so");
  await get(() => window.__luot.book.close()); await sleep(600);
  await check("đóng sổ");
});
