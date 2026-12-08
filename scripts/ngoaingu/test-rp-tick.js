/* Test đồng hồ phút AI (rp-tick.js): đồng hồ giả + DOM giả. Chạy: node scripts/ngoaingu/test-rp-tick.js */
const assert = require("assert");
(async () => {
  const { createTick, paused } = await import("../../landing/ngoaingu/js/rp/rp-tick.js");
  let T = 0, fns = [];
  const realSI = global.setInterval, realCI = global.clearInterval;
  global.setInterval = (f) => (fns.push(f), fns.length);
  global.clearInterval = (id) => { fns[id - 1] = null; };
  const adv = (ms, step = 1000) => { for (let d = 0; d < ms; d += step) { T += step; fns.forEach((f) => f && f()); } };
  const mk = (list) => ({ hidden: false, closest: () => null, ...list });
  let open = [], docHidden = false;
  const doc = { get hidden() { return docHidden; }, querySelectorAll: (s) => open.filter((n) => n.sel === s) };
  let used = 0, ups = 0, ticks = 0, ended = false;
  const lim = { add: (s) => ((used += s), 10 - used) };
  createTick({ lim, doc, now: () => T, stopped: () => ended, onTick: () => ticks++, onUp: () => ups++ });
  adv(5000); assert.strictEqual(used, 5, "chạy 5 s");
  const menu = mk({ sel: ".rp-menu" }); open = [menu];
  adv(15000); assert.strictEqual(used, 5, "menu mở: dừng");
  menu.hidden = true; adv(3000); assert.strictEqual(used, 8, "đóng: chạy tiếp, không bù");
  for (const sel of [".rp-sheet", ".rp-mem", ".rp-pick", ".rp-vm-ov", ".rp-toast", "[role=dialog]"]) {
    const n = mk({ sel }); open = [n]; assert.ok(paused(doc), sel); n.hidden = true; assert.ok(!paused(doc), sel + " ẩn");
  }
  open = [mk({ sel: ".rp-mem", closest: () => ({}) })]; assert.ok(!paused(doc), "cha bị ẩn");
  open = []; docHidden = true; adv(5000); assert.strictEqual(used, 8, "tab ẩn"); docHidden = false;
  T += 60000; adv(1000); assert.strictEqual(used, 10, "treo lâu chỉ bù tối đa 2 s");
  assert.strictEqual(ups, 1, "hết giờ gọi onUp 1 lần");
  adv(5000); assert.strictEqual(ups, 1); assert.strictEqual(used, 10, "đã hết giờ không đếm thêm");
  console.log("✓ rp-tick");
  global.setInterval = realSI; global.clearInterval = realCI;
})().catch((e) => { console.error(e); process.exit(1); });
