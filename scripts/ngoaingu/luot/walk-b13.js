// robot chạm/kéo thật đi hết 7 cảnh b13 (sao, ghép hình, dao, bóng, khay bánh). node walk-b13.js <w> <h> <fs> <tag>
require("./walk-draw-lib.js").run("b13", async ({ pg, sleep, tap, drag, doc, mid, shot, check, want, cap, state, get, next }) => {
  const bubble = () => get(() => document.querySelector(".bubble")?.textContent || "");
  const tag = () => get(() => document.querySelector("#world .tag")?.textContent || "");
  const dragDoc = async (a, b, ms = 500) => drag(await doc(...a), await doc(...b), ms);
  /* 1: xoay ngón quanh sao, rồi nút cho đủ 8 đỉnh */
  await check("mở"); await shot("1a");
  await drag(await doc(72, 48), await doc(50, 70), 300);
  want((await state()).n > 5, "xoay quanh sao không thêm đỉnh: " + (await state()).n);
  for (let k = 0; k < 12 && (await state()).n !== 8; k++) await tap((await state()).n < 8 ? "more" : "less");
  want(/Đúng 8/.test(await bubble()), "đủ 8 cánh mà khách chưa ưng"); await shot("1b");
  /* 2: kéo đỉnh trong, mài tròn */
  await next(); await shot("2a");
  const g = await mid("g-ratio"), r0 = (await state()).ratio; await drag(g, [g[0] + 30, g[1] - 40], 500);
  want((await state()).ratio > r0, "kéo đỉnh trong không đổi tỉ lệ");
  await dragDoc([35, 55], [70, 45], 300); await dragDoc([70, 45], [35, 55], 300);
  want((await state()).round > 0, "vuốt không mài tròn"); 
  await tap("sand"); await tap("sand"); await tap("sand"); await shot("2b");
  want(/êm miệng/.test(await bubble()), "mài tròn mà khách chưa ưng: " + (await bubble()));
  await tap("sharp");
  /* 3: ba phép, dời khuôn */
  await next(); await shot("3a");
  await tap("op-union"); await shot("3b"); await tap("op-inter"); await shot("3c"); await tap("op-diff"); await shot("3d");
  const p0 = [...(await state()).c3.ro]; await dragDoc(p0, [p0[0] - 6, p0[1] + 10]);
  want((await state()).c3.ro[1] > p0[1] + 4, "kéo khuôn tròn không đi"); await shot("3e");
  await tap("op-inter"); await dragDoc((await state()).c3.ro, [88, 12]);
  want(/không còn/.test(await tag()), "rời nhau mà giao vẫn có: " + (await tag()));
  await tap("lift");
  /* 4: đảo khay */
  await next(); await tap("op-diff"); await shot("4a");
  want(/dưới: vuông/.test(await tag()), "ban đầu vuông phải ở dưới");
  await tap("swap"); await shot("4b");
  want(/dưới: tròn/.test(await tag()) && /trăng/.test(await bubble()), "đảo khay không đổi: " + (await tag()));
  /* 5: dao: sợi, lỗ, mảnh; kéo rời */
  await next(); await shot("5a");
  await tap("knife-cut"); await shot("5b");
  want(await get(() => document.querySelectorAll('#world .board [data-id^="p"]').length === 2), "Cut Path không ra 2 sợi");
  await tap("knife-excl"); await shot("5c");
  await tap("knife-div"); await shot("5d");
  const at = await get(() => { const e = document.querySelector('#world .board [data-id="p0"]'), r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await drag(at, [at[0] + 25, at[1] - 30], 500);
  want((await state()).moves.p0, "không kéo được mảnh Division"); await shot("5e");
  await tap("whole");
  /* 6: bóng trăng: thử giao (không khớp), trừ rồi kéo cho khớp */
  await next(); await shot("6a");
  await tap("op-inter"); await tap("op-diff");
  await dragDoc([78, 72], [63, 42]); await shot("6b");
  want(/Khớp bóng/.test(await bubble()), "kéo đúng chỗ mà chưa khớp: " + (await tag()));
  await tap("other"); await dragDoc([76, 68], [60, 44]); await tap("op-union");
  want(/Khớp bóng/.test(await bubble()), "bóng mây chưa khớp: " + (await tag())); await shot("6c");
  /* 7: nướng ba chiếc, gửi bạn */
  await next(); await shot("7a");
  await tap("bake"); await tap("dough"); await tap("top"); await tap("bake"); await tap("dough"); await tap("bake");
  want((await state()).tray.length === 3, "không đủ 3 bánh"); await shot("7b");
  await tap("photo", 1600); await shot("7-photo");
  const img = await get(() => { const i = document.querySelector("img.preview"); return i && [i.naturalWidth, i.naturalHeight]; });
  want(img && img[0] === 1080 && img[1] === 1920, "không có ảnh 1080x1920");
  await tap("close");
  await tap("dare", 900);
  want(await get(() => /\?bong=cloud/.test(document.querySelector("#modal input.link")?.value || "")), "link thách sai"); await shot("7-dare");
  await tap("close");
  await tap("so", 1600); want(await get(() => window.__luot.book.isOpen), "nút Sổ tay không mở sổ"); await shot("7-so");
  await get(() => window.__luot.book.close()); await sleep(600);
  await check("đóng sổ");
  want(await get(() => [0, 1, 2, 3, 4, 5, 6].every((i) => window.__luot.save.done[i])), "chưa xong đủ 7 cảnh: " + JSON.stringify(await get(() => window.__luot.save.done)));
});
