/* Phần "đi bài" của check-tinhoc-robot.js: chỉ dùng touchscreen.tap, nút phải thật sự nằm trên cùng (elementFromPoint). */
const W = (ms) => new Promise((r) => setTimeout(r, ms));

/* chạm vào phần tử đang hiện khớp css (+ chữ); ném lỗi nếu không có hoặc bị che */
async function tap(pg, css, text) {
  let why = "";
  for (let i = 0; i < 25; i++) {
    const at = () => pg.evaluate((css, text) => {
      const el = [...document.querySelectorAll(css)].find((e) => e.getClientRects().length && !e.closest("[hidden]") && (!text || e.textContent.trim() === text));
      if (!el) return { why: "không thấy" };
      el.scrollIntoView({ block: "nearest" });
      const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, t = document.elementFromPoint(x, y);
      return el === t || el.contains(t) ? { x, y } : { why: "bị che bởi " + (t && t.outerHTML.slice(0, 90)) };
    }, css, text || "");
    let r = await at();
    /* widget có thể đang tự cuộn mượt: chỉ chạm khi vị trí đã đứng yên */
    for (let k = 0; k < 12 && !r.why; k++) {
      await W(120);
      const n = await at(), same = !n.why && Math.abs(n.x - r.x) < 1 && Math.abs(n.y - r.y) < 1;
      r = n;
      if (same) break;
    }
    if (!r.why) { await pg.touchscreen.tap(r.x, r.y); await W(160); return; }
    why = r.why;
    /* thẻ kiến thức đang nổi (tự tắt sau 7 giây): học sinh bấm × để đóng */
    await pg.evaluate(() => { const x = document.querySelector(".th-kcard:not([hidden]) .th-kx"); x && x.click(); });
    await W(200);
  }
  throw new Error(`${css} ${text || ""}: ${why}`);
}
const mission = (pg) => pg.evaluate(() => {
  const win = document.querySelector(".th-win");
  if (win && !win.hidden) return 99;
  return +((document.querySelector(".th-mtext").textContent.match(/Nhiệm vụ (\d+)\//) || [])[1] || 0);
});
async function expect(pg, n) {
  let m = 0;
  for (let i = 0; i < 150; i++) { m = await mission(pg); if (m >= n) return; await W(200); }
  throw new Error(`kẹt ở nhiệm vụ ${m} (chờ ${n === 99 ? "hoàn thành bài" : n})`);
}
const tab = (pg, i) => tap(pg, `.th-tabs .thw-tab:nth-child(${i + 1})`);
async function pickSel(pg, text) {
  await tap(pg, ".th-wbox:not([hidden]) .thsel-btn");
  await W(300);
  await tap(pg, ".thsel-it", "✓" + text);
}
const SEG = ".th-wbox:not([hidden]) .thw-seg .thw-key";
const SW = ".th-wbox:not([hidden]) .tt-sw";
async function sw(pg, name, want) {
  const sel = `${SW}[aria-label^="${name} = "]`;
  const on = await pg.evaluate((s) => document.querySelector(s).getAttribute("aria-checked") === "true", sel);
  if (on !== want) await tap(pg, sel);
}

async function b05(pg) {
  await expect(pg, 1);
  await tap(pg, ".th-wbox:not([hidden]) .tt-guess .th-btn", "0");
  await expect(pg, 2);
  await tap(pg, SEG, "XOR");
  await sw(pg, "q", true);
  await expect(pg, 3);
  await sw(pg, "K2", true);
  await expect(pg, 4);
  await pickSel(pg, "Mạch song song (OR)");
  await sw(pg, "K1", false);
  await sw(pg, "K2", true);
  await expect(pg, 5);
  await pickSel(pg, "AND/OR/XOR trên 8 bit");
  await tap(pg, SEG, "OR");
  await expect(pg, 6);
  await tap(pg, ".th-ask button", "Luôn bằng 0");
  await expect(pg, 7);
  for (const [part, slot] of [["and", "g1"], ["or", "g2"]]) {
    await tap(pg, `[data-part="${part}"]`);
    await tap(pg, `[data-slot="${slot}"]`);
    await W(500);
  }
  await expect(pg, 8);
  for (const [k, want] of [[0, true], [1, true], [2, false]]) {
    const on = await pg.evaluate((k) => [...document.querySelectorAll(".th-wbox:not([hidden]) .fl-sw")][k].getAttribute("aria-checked") === "true", k);
    if (on !== want) await tap(pg, `.th-wbox:not([hidden]) .fl-in:nth-of-type(${k + 1}) .fl-sw`);
  }
  await tap(pg, ".th-wbox:not([hidden]) .fl-go");
  await expect(pg, 9);
  await tap(pg, ".th-ask button", "Đúng");
  await expect(pg, 99);
}

const SM = [["dtb", "so"], ["ht", "vb"], ["dc", "vb"], ["ds", "lg"], ["anh", "dpt"], ["chuong", "dpt"]];
async function sortAll(pg) {
  for (const [it, bin] of SM) {
    await tap(pg, `.th-wbox:not([hidden]) button[data-it="${it}"]`);
    await tap(pg, `.th-wbox:not([hidden]) [data-bin="${bin}"]`);
  }
}
async function wire(pg, pairs) {
  for (const [l, r] of pairs) {
    await tap(pg, `.th-wbox:not([hidden]) .wi-l[data-id="${l}"]`);
    await tap(pg, `.th-wbox:not([hidden]) .wi-r[data-id="${r}"]`);
  }
}
const W1 = [["gp-anh", "r-anh"], ["gp-so", "r-so"], ["gp-ten", "r-vb"], ["gp-hl", "r-lg"]];
const W2 = [["c-a", "m-65"], ["c-la", "m-97"], ["c-0", "m-48"], ["c-sp", "m-32"]];
async function quiz(pg) {
  const ans = ["7 bit", "67", "Một bảng mã chung", "2 byte"];
  for (let i = 0; i < ans.length; i++) {
    await tap(pg, ".th-wbox:not([hidden]) .qp-opt .qp-lab", ans[i]);
    if (i < 3) await tap(pg, ".th-wbox:not([hidden]) .qp-btns .pri");
  }
}
async function typed(pg, v) {
  await tap(pg, ".th-ask .th-in");
  await pg.keyboard.type(v);
  await tap(pg, ".th-ask .th-btn");
}
async function b03(pg, reverse) {
  await expect(pg, 1);
  if (reverse) {
    await tab(pg, 3); await quiz(pg);
    await tab(pg, 2); await wire(pg, W2);
    await tab(pg, 1); await wire(pg, W1);
    await tab(pg, 0); await sortAll(pg);
    /* từ đây không đụng widget nữa: việc đã làm phải tự được tính, rồi chỉ còn 2 câu hỏi */
    await expect(pg, 7);
  } else {
    await sortAll(pg);
    await expect(pg, 3); await wire(pg, W1);
    await expect(pg, 4); await wire(pg, W2);
    await expect(pg, 5); await quiz(pg);
    await expect(pg, 7);
  }
  await typed(pg, "71");
  await expect(pg, 8);
  await typed(pg, "75");
  await expect(pg, 99);
}
exports.walk = (pg, id, reverse) => (id === "b05" ? b05(pg) : b03(pg, reverse));
exports.tap = tap;
