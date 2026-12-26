// đường đi qua sáu trạm bài 7, gồm kéo thả, giữ nút nguồn, vuốt ảnh lên mây, ảnh 9:16 và link đố bạn
module.exports = async ({ pg, tap, rect, state, st, capHas, shot, end, swipeNext, inside, sleep, fail, add }) => {
  const touch = await pg.evaluate(() => "ontouchstart" in window);
  const want = async (k, v) => { const got = JSON.stringify(await st(k)); if (got !== JSON.stringify(v)) fail.push(`${k} = ${got}, chờ ${JSON.stringify(v)}`); };
  /* đè giữ rồi kéo tới (x, y); ms = thời gian giữ trước khi kéo */
  async function press(k, to, ms = 0) {
    const r = await rect(k);
    if (!r) return fail.push("thiếu " + k);
    if (r.cover) fail.push(`bị đè ${k} bởi ${r.cover}`);
    if (touch) await pg.touchscreen.touchStart(r.x, r.y); else { await pg.mouse.move(r.x, r.y); await pg.mouse.down(); }
    await sleep(ms);
    for (let i = 1; to && i <= 6; i++) {
      const at = [r.x + ((to[0] - r.x) * i) / 6, r.y + ((to[1] - r.y) * i) / 6];
      if (touch) await pg.touchscreen.touchMove(...at); else await pg.mouse.move(...at);
      await sleep(30);
    }
    if (touch) await pg.touchscreen.touchEnd(); else await pg.mouse.up();
    await sleep(450);
  }
  const phoneMid = async () => { const r = await rect("sim"); return pg.evaluate(() => { const s = window.__luot; const [x, y] = s.stage.project(s.floor * 12, 2.6, 0.3); return [x, y]; }); };

  await inside(1);
  await press("pin", await phoneMid()); await want("got", ["pin"]); await capHas("Pin cấp điện");
  await tap("cam", { ms: 600 }); await shot("1b"); await tap("loa", { ms: 600 }); await tap("sim", { ms: 700 }); await want("solved", true); await end(1); add(3);
  await swipeNext(); await inside(2);
  await tap("power", { ms: 500 }); await want("view", "off"); await capHas("Giữ lâu");
  await press("power", null, 1100); await sleep(1400); await want("view", "pick"); await shot("2p");
  await tap("android", { ms: 700 }); await tap("open", { ms: 600 }); await tap("back", { ms: 600 }); await tap("recent", { ms: 700 }); await shot("2b"); await want("solved", true);
  await end(2); await tap("power", { ms: 600 }); await want("view", "lock"); await tap("power", { ms: 600 }); await tap("swap", { ms: 500 }); await tap("ios", { ms: 700 });
  await want("name", "iOS"); await shot("2i"); add(4);
  await swipeNext(); await inside(3);
  await tap("screen", { ms: 700 }); await shot("3v"); await tap("cat", { ms: 500 }); await tap("shoot", { ms: 900 }); await capHas("đâu đó"); await want("n", 1); await end(3);
  await tap("see", { ms: 600 }); await tap("give", { ms: 600 }); await want("shared", true); await shot("3g"); await tap("del", { ms: 600 }); await want("n", 0); add(3);
  await swipeNext(); await inside(4);
  await tap("row2", { ms: 700 }); await capHas("Music"); await tap("row0", { ms: 500 }); await tap("up", { ms: 600 }); await tap("row0", { ms: 700 }); await shot("4d");
  await tap("row0", { ms: 700 }); await tap("row0", { ms: 900 }); await want("path", ["root", "dcim", "camera", "photo"]); await end(4);
  await tap("real", { ms: 700 }); await shot("4r"); await tap("close", { ms: 500 }); add(2);
  await swipeNext(); await inside(5);
  await tap("pic0", { ms: 400 }); await tap("pic1", { ms: 400 }); await shot("5s");
  const r = await rect("pic4");
  await press("pic4", [r.x, r.y - 140]); await want("up", [0, 1, 4]); await shot("5u");
  await tap("fall", { ms: 1800 }); await want("mode", "broken"); await shot("5x"); await tap("fresh", { ms: 700 }); await tap("login", { ms: 900 }); await want("solved", true);
  await end(5); add(4);
  await swipeNext(); await inside(6);
  await tap("z-dm", { ms: 700 }); await capHas("chưa hợp"); await want("now", "cam"); await shot("6w");
  const zone = await rect("z-cs");
  await press("app", [zone.x, zone.y]); await want("now", "zoom");
  for (const z of ["ht", "dm", "cs", "ht", "dm"]) await tap("z-" + z, { ms: 700 });
  await want("solved", true); await end(6); await tap("wall", { ms: 700 }); await want("wall", 1); await shot("6d"); add(3);
  await tap("photo"); await sleep(3500); await shot("7photo");
  const img = await pg.evaluate(() => { const i = document.querySelector("img.preview"); return i ? [i.naturalWidth, i.naturalHeight] : null; });
  if (!img || img[0] !== 1080) fail.push("không có ảnh");
  await tap("close"); await sleep(700);
  await tap("dare"); await sleep(800);
  const link = await pg.evaluate(() => document.querySelector(".link")?.value);
  await tap("close");
  if (!link) return fail.push("không có link");
  await pg.goto(link, { waitUntil: "networkidle0" }); await pg.reload({ waitUntil: "networkidle0" }); await sleep(2000); await shot("dare-a");
  await want("wall", 1); await want("now", "cam");
};
