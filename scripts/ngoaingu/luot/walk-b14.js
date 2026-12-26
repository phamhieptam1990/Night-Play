// robot chạm/kéo thật đi hết 7 cảnh b14 (điểm neo, tay cầm, thêm điểm, Object to Path, Put on Path, sửa chữ cong, thiệp). node walk-b14.js <w> <h> <fs> <tag>
require("./walk-draw-lib.js").run("b14", async ({ pg, sleep, tap, tapAt, drag, doc, mid, shot, check, want, cap, state, get, next }) => {
  const bubble = () => get(() => document.querySelector(".bubble")?.textContent || "");
  const dragDoc = async (a, b, ms = 500) => drag(await doc(...a), await doc(...b), ms);
  const dragGrip = async (k, dx, dy) => { const g = await mid(k); await drag(g, [g[0] + dx, g[1] + dy], 500); };
  /* 1: kéo điểm neo giữa làn khói */
  await check("mở"); await shot("1a");
  await dragGrip("g-n1", 40, 0);
  want((await state()).smoke[1].x > 55, "kéo điểm neo khói không đi"); await shot("1b");
  want(/thơm/.test(await bubble()), "khói uốn rồi mà khách chưa ưng");
  /* 2: kéo tay cầm, đổi góc, chạm hai lần, 4 điểm */
  await next(); await shot("2a");
  await dragGrip("g-h1o", 14, -20);
  let s = await state();
  want(s.bent && Math.abs((s.curve[1].oy - s.curve[1].y) * (s.curve[1].ix - s.curve[1].x) - (s.curve[1].ox - s.curve[1].x) * (s.curve[1].iy - s.curve[1].y)) < 0.01,
    "điểm trơn mà hai tay cầm không thẳng hàng");
  await shot("2b"); await tap("corner");
  const before = JSON.stringify([(await state()).curve[1].ix, (await state()).curve[1].iy]);
  await dragGrip("g-h1o", 0, 30);
  s = await state();
  want(JSON.stringify([s.curve[1].ix, s.curve[1].iy]) === before && s.kinked, "điểm góc mà tay cầm kia vẫn chạy theo"); await shot("2c");
  await tap("smooth"); await sleep(500);
  await tap("g-n1", 90); await tap("g-n1", 500);
  want((await state()).curve[1].kind === "corner", "chạm hai lần không đổi thành góc");
  await tap("g-n0");
  want((await state()).sel === 0, "chạm điểm neo không chọn");
  await tap("g-n1"); await tap("four"); await shot("2d"); await tap("four");
  /* 3: chạm thân đường thêm điểm, hình chưa đổi */
  await next(); await shot("3a");
  const sample = () => get(async () => {
    const B = await import("/tinhoc/luot/core/draw-bezier.js"), r = B.ruler(window.__luot.save.s.add);
    return [0, 0.25, 0.5, 0.75, 1].map((t) => { const p = r.at(t * r.length); return [p.x, p.y]; }).concat([[r.length, 0]]);
  });
  await tap("plus");
  const a = await sample();
  want((await state()).add.length === 4, "không thêm điểm"); await tap("again");
  const b = await sample();
  want(a.every((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1]) < 0.4), "thêm điểm làm đổi hình " + JSON.stringify([a, b]));
  const on = await get(async () => {
    const B = await import("/tinhoc/luot/core/draw-bezier.js");
    return B.cubic(B.four(window.__luot.save.s.add, 0), 0.5);
  });
  await tapAt(await doc(...on));
  want((await state()).add.length === 4, "chạm thân đường không thêm điểm"); await shot("3b");
  await dragGrip("g-n1", 0, -30);
  /* 4: kéo góc hộp, Object to Path, kéo hai góc đáy */
  await next(); await shot("4a");
  await dragDoc([74, 78], [86, 86]);
  s = await state();
  want(s.box[2][0] > 80 && s.box[1][0] === s.box[2][0] && s.box[3][1] === s.box[2][1], "kéo góc hộp mà không còn là chữ nhật " + JSON.stringify(s.box)); await shot("4b");
  await tap("topath");
  s = await state();
  await dragDoc(s.box[2], [s.box[2][0] - 20, s.box[2][1]]);
  s = await state();
  want(s.box[1][0] > s.box[2][0] + 10, "Object to Path mà góc khác chạy theo");
  await dragDoc(s.box[3], [s.box[3][0] + 14, s.box[3][1]]);
  want(/cái ly/.test(await bubble()), "thu đáy mà chưa ra cái ly " + JSON.stringify((await state()).box)); await shot("4c");
  /* 5: vẽ đường, thả chữ */
  await next(); await shot("5a");
  await drag(await doc(12, 70), await doc(88, 40), 500);
  want((await state()).path?.length === 5, "vẽ không ra đường"); await shot("5b");
  await tap("put", 1800);
  want((await state()).put, "không đặt chữ lên đường"); await shot("5c");
  await tap("arc"); await tap("put", 1800);
  /* 6: vuốt dịch chữ, đổi chữ, đổi màu, gỡ, đặt lại */
  await next(); await shot("6a");
  await dragDoc([50, 33], [82, 52]);
  want((await state()).off > 0.6, "vuốt không dịch chữ: " + (await state()).off); await shot("6b");
  await tap("left"); await tap("right"); await tap("txt"); await tap("col"); await shot("6c");
  await tap("off"); want(/chưa|thẳng/.test(await get(() => document.querySelector("#world .tag").textContent)), "không gỡ chữ"); await shot("6d");
  await tap("off"); want((await state()).on, "không đặt lại");
  /* 7: thiệp: đổi đường, chữ, màu; clip, ảnh, sổ */
  await next(); await shot("7a");
  await tap("shape"); await tap("shape"); await shot("7b"); await tap("txt"); await tap("col");
  want((await state()).card.shape === "circle", "không đổi sang đường tròn"); await shot("7c");
  await tap("clip", 6500); await shot("7-clip");
  want(await get(() => !!document.querySelector("video.preview") || /chưa quay được/.test(document.querySelector("#modal").textContent)), "không có clip");
  await tap("close");
  await tap("photo", 1600); await shot("7-photo");
  const img = await get(() => { const i = document.querySelector("img.preview"); return i && [i.naturalWidth, i.naturalHeight]; });
  want(img && img[0] === 1080 && img[1] === 1920, "không có ảnh 1080x1920");
  await tap("close");
  await tap("so", 1600); want(await get(() => window.__luot.book.isOpen), "nút Sổ tay không mở sổ"); await shot("7-so");
  await get(() => window.__luot.book.close()); await sleep(600);
  await check("đóng sổ");
  want(await get(() => [0, 1, 2, 3, 4, 5, 6].every((i) => window.__luot.save.done[i])), "chưa xong đủ 7 cảnh: " + JSON.stringify(await get(() => window.__luot.save.done)));
});
