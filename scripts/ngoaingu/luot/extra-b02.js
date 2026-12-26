// b02: mốc năm đúng sự thật, bàn phím (đồ trong nhà, luật), luật nhà chạy đúng mọi cặp, lưu cảnh, không WebGL, đề trong sổ.
require("./extra-draw-lib.js").run("b02", async (t) => {
  const { open, st, key, same, sleep, out } = t;
  await t.common(6);
  const desk = { width: 1280, height: 720 };
  let pg = await open(0, { vp: desk });
  for (const k of ["p-speaker", "p-camera", "p-calendar", "p-scale"]) await key(pg, k, "Enter", 350);
  same("phím thử đủ bốn món", (await st(pg)).tried.join(), "speaker,camera,calendar,scale");
  await pg.close();
  pg = await open(3, { vp: desk });
  const marks = [];
  for (let i = 0; i < 4; i++) { await key(pg, "older", "Enter", 450); marks.push(await pg.evaluate(() => document.querySelector("#cap").textContent.slice(0, 12))); }
  same("bốn mốc theo thứ tự lùi", marks.join("|"), "Web: đề xuất|1983, TCP/IP|1964, OS/360|1957, FORTRA");
  await pg.close();
  /* mọi cặp luật: nhà chỉ làm đúng điều luật nói */
  pg = await open(5, { vp: desk });
  const bad = [];
  const WHEN = ["door", "dark", "ring"], DID = ["bật quạt", "bật đèn", "loa chào"];
  for (let w = 0; w < 3; w++) for (let d = 0; d < 3; d++) {
    const cap = await pg.evaluate(async ({ w, d, ev }) => {
      window.__luot.save.s.rules = [[w, d], [w, d]];
      window.__luot.pager.go(4); window.__luot.pager.go(5);
      await new Promise((r) => setTimeout(r, 60));
      document.querySelector(`[data-k="e-${ev}"]`).click();
      await new Promise((r) => setTimeout(r, 200));
      return document.querySelector("#cap").textContent;
    }, { w, d, ev: WHEN[w] });
    if (!cap.startsWith("✓") || !cap.includes(DID[d])) bad.push(`${w}-${d}: ${cap}`);
  }
  same("chín cặp luật", bad.join(), "");
  out.rules = 9;
  await pg.close();
  await t.quiz([[6, 1]]);
});
