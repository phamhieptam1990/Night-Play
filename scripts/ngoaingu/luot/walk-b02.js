// robot chạm thật đi hết 6 cảnh b02 (đồ trong nhà, cắm mạng, một ngày, lùi năm, cái cân, luật nhà). node walk-b02.js <w> <h> <fs> <tag>
require("./walk-draw-lib.js").run("b02", async ({ pg, tap, shot, check, want, cap, state, get, next, sleep, fail, floor }) => {
  /* nhãn chạm trên cảnh 3D: trong màn, đủ to, không đè nhau, không đè nút, bấm trúng */
  const pins = async (where) => {
    await sleep(900);
    (await get(() => {
      const out = [], list = [...document.querySelectorAll("#hots .pin")];
      const others = [...document.querySelectorAll("#cap, #bar button, #bar .note, #nav button, #snd, #book")].filter((e) => e.getClientRects().length);
      list.forEach((a, i) => {
        const r = a.getBoundingClientRect(), k = a.dataset.k;
        if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) out.push("nhãn ngoài màn " + k);
        if (a.tagName === "BUTTON") {
          if (Math.min(r.width, r.height) < 43.5) out.push(`nhãn nhỏ ${k} ${r.width | 0}x${r.height | 0}`);
          const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          if (top !== a) out.push("nhãn bị che " + k);
        }
        for (const b of [...list.slice(i + 1), ...others]) {
          const o = b.getBoundingClientRect();
          if (Math.min(r.right, o.right) - Math.max(r.left, o.left) > 2 && Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 2) out.push(`nhãn đè ${k} / ${b.dataset.k || b.id || b.className}`);
        }
      });
      return out;
    })).forEach((x) => fail.push(`${where}: ${x}`));
  };
  const starts = async (mark, what) => want((await cap()).startsWith(mark), what + ": " + (await cap()));
  await check("mở"); await pins("1a"); await shot("1a");
  await tap("p-speaker"); await tap("p-camera"); await tap("p-calendar"); await starts("✕", "lịch im mà không báo"); await tap("p-scale"); await pins("1b"); await shot("1b");
  want(await get(() => window.__luot.save.done[0] === 1), "cảnh 1 chưa xong");
  await next(); await pins("2a"); await shot("2a");
  await tap("go"); await starts("✕", "chưa luật mà không báo"); await tap("go");
  await tap("rule"); await tap("go"); await starts("✕", "quạt chưa mạng mà không báo"); await shot("2b"); await tap("go");
  await tap("p-fan"); await tap("p-camera"); await tap("p-speaker"); await tap("p-lamp"); await tap("p-scale");
  await tap("go", 1200); await starts("✓", "đủ luật, đủ mạng mà quạt không quay"); await pins("2c"); await shot("2c");
  await next(); await pins("3a"); await shot("3a");
  for (const k of ["t-bank", "t-robot", "t-storm", "t-school"]) await tap(k);
  await pins("3b"); await shot("3b");
  want((await state()).lit.length === 4, "chưa sáng đủ bốn nơi");
  await next(); await shot("4a");
  for (const n of ["4b", "4c", "4d", "4e"]) { await tap("older", 600); await shot(n); }
  want((await state()).era === 4 && (await state()).far === 4, "chưa lùi hết");
  await tap("newer"); await starts("1964", "tiến một nấc sai");
  await next(); await shot("5a");
  for (const k of ["c-shell", "c-labor", "c-design", "c-soft"]) await tap(k, 700);
  await starts("✓", "cân chưa nghiêng"); await shot("5b");
  await tap("stairs", 1500); await shot("5c"); await tap("scaleback"); await tap("stairs", 900);
  await next(); await pins("6a"); await shot("6a");
  await tap("e-ring"); await starts("✕", "không có luật mà nhà vẫn làm");
  await tap("e-door", 1200); await starts("✓", "về tới cửa mà nhà im"); await pins("6b"); await shot("6b");
  await tap("d0"); await tap("e-door", 900); want(/bật đèn/.test(await cap()), "đổi luật mà nhà không theo: " + (await cap()));
  await tap("e-dark", 700); await pins("6c"); await shot("6c");
  await tap("w0"); await tap("e-dark"); await shot("6d");
  await tap("photo", 2500); await shot("6-photo");
  const img = await get(() => { const i = document.querySelector("img.preview"); return i && [i.naturalWidth, i.naturalHeight]; });
  want(img && img[0] === 1080 && img[1] === 1920, "không có ảnh 1080x1920");
  await tap("close");
  await tap("clip", 7500); await shot("6-clip");
  want(await get(() => !!document.querySelector("video.preview") || /chưa quay được/.test(document.querySelector("#modal").textContent)), "không có clip");
  await tap("close");
  await pins("sau clip");
  await tap("so", 1600); want(await get(() => window.__luot.book.isOpen), "nút Sổ tay không mở sổ"); await shot("6-so");
  await get(() => window.__luot.book.close()); await sleep(900);
  await check("đóng sổ"); await shot("6-back");
});
