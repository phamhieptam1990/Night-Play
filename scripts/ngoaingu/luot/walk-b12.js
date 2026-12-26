// robot chạm/kéo thật đi hết 6 cảnh b12 (kính lúp, vẽ nét, hai bàn, tấm kính, tô viền, huy hiệu). node walk-b12.js <w> <h> <fs> <tag>
require("./walk-draw-lib.js").run("b12", async ({ pg, tap, drag, doc, tapAt, mid, shot, check, want, cap, state, get, next, sleep }) => {
  const bubble = () => get(() => document.querySelector(".bubble")?.textContent || "");
  /* 1: phóng 8 lần, kéo kính bằng ngón qua A rồi B */
  await check("mở"); await shot("1a");
  await tap("z4"); await tap("z8"); await tap("goa"); await shot("1b");
  want((await state()).saw.includes("a"), "chưa ghi đã soi A");
  const l = await mid("lens"), b = await doc(50, 98), a = await doc(50, 34);
  await drag(l, [l[0] + b[0] - a[0], l[1] + b[1] - a[1]], 600);
  if (!(await state()).saw.includes("b")) await tap("gob");
  await shot("1c");
  want(/bitmap/.test(await cap()), "soi đủ hai mèo mà chưa đạt: " + (await cap()));
  /* 2: vuốt vẽ một nét, hai cách nhớ, phóng */
  await next(); await shot("2a");
  await drag(await doc(15, 70), await doc(55, 25), 200);
  want(((await state()).pts || []).length > 2, "vuốt không ra nét");
  await tap("again");
  await tap("sample"); await tap("bit"); await shot("2b"); await tap("zoom"); await shot("2c"); await tap("vec"); await shot("2d"); await tap("zoom"); await shot("2e");
  want(await get(() => window.__luot.save.done[1] === 1), "cảnh 2 chưa tính xong");
  /* 3: bàn sai rồi đúng, một đơn vuốt */
  await next(); await shot("3a");
  await tap("d-gimp"); want((await cap()).startsWith("✕"), "bàn sai mà không báo"); await shot("3b");
  await tap("d-ink"); await shot("3c"); await tap("nextorder");
  const c = await get(() => { const r = document.querySelector("#world .frame, #world .guest").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await drag(c, [c[0] + 120, c[1]], 500);
  want((await state()).desk === "ink", "vuốt đơn không sang bàn");
  await shot("3d"); await tap("d-gimp"); await shot("3e"); await tap("nextorder"); await tap("d-gimp"); await tap("d-ink"); await tap("nextorder"); await shot("3f");
  want(/miễn phí/.test(await cap()), "chưa xong 3 đơn: " + (await cap()));
  /* 4: đưa sao lên, ẩn một lớp */
  await next(); await shot("4a");
  await tap("g-star"); await tap("up"); await shot("4b");
  want(/Sao ra rồi/.test(await cap()), "đưa sao lên mà không hiện: " + (await cap()));
  await tap("up"); await tap("down"); await tap("g-cat"); await tap("hide"); await shot("4c");
  want((await state()).off.includes("cat"), "không ẩn được");
  want(/nằm trên/.test(await cap()), "chưa đạt cảnh lớp");
  await tap("hide"); await tap("g-hill");
  const h = await mid("g-hill"); await drag(h, [h[0], h[1] - 70], 500);
  want((await state()).off.includes("hill"), "vuốt tấm kính không nhấc ra");
  /* 5: tô và viền (Shift, giữ lâu) */
  await next(); await shot("5a");
  await tap("shift"); await tap("c-đỏ"); await tap("shift"); await tap("c-lam"); await shot("5b");
  want((await state()).line === "#ff6b6b" && (await state()).fill === "#4aa8ff", "Shift không đặt viền");
  await tap("nostroke");
  const red = await mid("c-đỏ");
  if (await pg.evaluate(() => navigator.maxTouchPoints > 0)) { await pg.touchscreen.touchStart(...red); await sleep(800); await pg.touchscreen.touchEnd(); }
  else { await pg.mouse.move(...red); await pg.mouse.down(); await sleep(800); await pg.mouse.up(); }
  await sleep(400);
  want((await state()).line === "#ff6b6b", "giữ lâu không đặt viền: " + (await state()).line);
  await tap("c-vàng"); await shot("5c");
  want(/Chuẩn/.test(await bubble()), "đúng màu mà khách chưa ưng: " + (await bubble()) + JSON.stringify([(await state()).fill, (await state()).line]));
  /* 6: ba hình, Ctrl, Nút, lưu */
  await next(); await shot("6a");
  await tap("tool-ellipse"); await tapAt(await doc(28, 26));
  await tap("tool-rect"); await tap("ctrl"); await drag(await doc(60, 14), await doc(84, 30));
  const sq = (await state()).badge.find((o) => o.kind === "rect");
  want(sq && Math.abs(sq.w - sq.h) < 0.5, "Ctrl không ra hình vuông " + JSON.stringify(sq && [sq.w, sq.h])); await shot("6b");
  await tap("ctrl"); await tap("tool-star"); await tapAt(await doc(52, 62)); await shot("6c");
  await tap("tool-pick");
  await tapAt(await doc(52, 62));
  await drag(await doc(52, 62), await doc(70, 66));
  want((await state()).badge.find((o) => o.kind === "star").x > 64, "kéo sao không đi");
  const g = await mid("g-scale"), w0 = (await state()).badge.find((o) => o.kind === "star").w;
  await drag(g, [g[0] + 30, g[1] + 30]);
  want((await state()).badge.find((o) => o.kind === "star").w > w0, "tay nắm không co sao");
  const gr = await mid("g-rotate"); await drag(gr, [gr[0] + 40, gr[1] + 20]);
  want((await state()).badge.find((o) => o.kind === "star").rot !== 0, "không xoay được");
  await tap("color"); await tap("tool-node");
  const star = (await state()).badge.find((o) => o.kind === "star");
  await tapAt(await doc(star.x, star.y)); await shot("6d");
  want(await get(() => !!document.querySelector('[data-k="g-n0"]')), "công cụ Nút không ra điểm neo");
  const n0 = await mid("g-n0"); await drag(n0, [n0[0], n0[1] - 24]);
  want((await state()).noded === true, "kéo điểm neo không đổi"); await shot("6e");
  await tap("done"); await shot("6f");
  want(/SVG/.test(await cap()), "chưa xong huy hiệu: " + (await cap()));
  await tap("photo", 1600); await shot("6-photo");
  const img = await get(() => { const i = document.querySelector("img.preview"); return i && [i.naturalWidth, i.naturalHeight]; });
  want(img && img[0] === 1080 && img[1] === 1920, "không có ảnh 1080x1920");
  await tap("close");
  await tap("clip", 6500); await shot("6-clip");
  want(await get(() => !!document.querySelector("video.preview") || /chưa quay được/.test(document.querySelector("#modal").textContent)), "không có clip");
  await tap("close");
  await tap("so", 1600); want(await get(() => window.__luot.book.isOpen), "nút Sổ tay không mở sổ"); await shot("6-so");
  await get(() => window.__luot.book.close()); await sleep(600);
  await check("đóng sổ");
});
