// Bàn phím thật của máy tính: NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-phim-may.js  (chỉ in lỗi + dòng tổng; SHOTS=<thư mục>)
const pp = require('puppeteer-core');
const BASE = process.env.BASE || 'http://localhost:8131', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = []; let n = 0;
const ok = (c, m) => { n++; if (!c) errs.push('FAIL ' + m); };
const DONE = JSON.stringify({ m: 1, 0: 2, 8: 2, 9: 2, 10: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2 });
const idle = async (pg) => { await pg.waitForFunction(() => !RB.anim.isBusy(), { timeout: 20000, polling: 30 }); await sleep(80); };
const click = async (pg, s, wait) => { await pg.waitForSelector(s, { timeout: 15000 }); await pg.evaluate((q) => document.querySelector(q).click(), s); await sleep(wait || 900); };
const state = (pg) => pg.evaluate(() => RB.anim.getState());
async function type(pg, keys) {   // 'r', 'R' = Shift+r, hoặc tên phím puppeteer
  for (const k of keys) {
    const shift = /^[A-Z]$/.test(k); if (shift) await pg.keyboard.down('Shift');
    await pg.keyboard.press(shift ? 'Key' + k : k); if (shift) await pg.keyboard.up('Shift'); await sleep(40);
  }
  await idle(pg);
}
async function turns(pg, keys, moves, tag) {   // bấm phím thật -> khối đổi đúng như chuỗi nước
  await idle(pg); const want = await pg.evaluate((m) => RB.dim.eng().applySeq ? RB.dim.eng().applySeq(RB.anim.getState(), m) : RB.state.applySeq(RB.anim.getState(), m), moves);
  await type(pg, keys); const got = await state(pg); ok(got === want, tag + ': phím ' + keys.join(' ') + ' phải ra ' + moves);
}
const still = async (pg, fn, tag) => { await idle(pg); const a = await state(pg); await fn(); await sleep(250); await idle(pg); ok((await state(pg)) === a, tag + ': khối không được xoay'); };
const goTab = async (pg, t) => { await pg.evaluate((q) => document.getElementById(q).click(), 'rb-tab-' + t); await sleep(900); };
const hocView = async (pg, v) => { await goTab(pg, 'hoc'); await click(pg, 'button[role="tab"][data-v="' + v + '"]'); };
const shot = async (pg, name) => { if (process.env.SHOTS) await pg.screenshot({ path: process.env.SHOTS + '/' + name + '.png' }); };
async function open(br, lang) {
  const ctx = await br.createBrowserContext(), pg = await ctx.newPage(); await pg.setViewport({ width: 1248, height: 681 });
  pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await pg.evaluateOnNewDocument((d, l) => {
    if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('rb-coach', '1'); localStorage.setItem('theme', 'dark');
    localStorage.setItem('rb-lessons-v1', d); localStorage.setItem('rb-set', JSON.stringify({ lang: l }));
  }, DONE, lang || 'vi');
  await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await pg.setBypassServiceWorker(true);
  await pg.goto(BASE + '/rubik/', { waitUntil: 'load' }); await ready(pg);
  return pg;
}
async function ready(pg) { await pg.waitForFunction(() => window.RB && RB.lessons && RB.keypad && RB.keymap && RB.anim && RB.scene, { timeout: 30000 }); await sleep(900); }
const chipState = (pg) => pg.evaluate(() => {
  const c = document.querySelector('.rb-kh-chip'), r = c.getBoundingClientRect(), k = document.querySelector('.rb-kp').getBoundingClientRect();
  return { seen: r.width >= 44 && r.height >= 44 && getComputedStyle(c).display !== 'none', over: !!k.width && r.left < k.right && r.right > k.left && r.top < k.bottom && r.bottom > k.top };
});
const PARTS = {
  async choi(br) {
    const pg = await open(br);
    await turns(pg, ['r', 'R', 'u'], "R R' U", 'Chơi'); await turns(pg, ['l', 'd', 'f', 'b', 'm', 'e', 's', 'x', 'y', 'z'], 'L D F B M E S x y z', 'Chơi đủ chữ');
    await turns(pg, ['r', '2'], 'R2', 'số 2'); await turns(pg, ['U', '2'], "U' U'", 'Shift rồi 2'); await turns(pg, ['w', 'r'], 'r', 'W rồi R'); await turns(pg, ['w', 'R'], "r'", 'W rồi Shift+R');
    await turns(pg, ['r', 'Backspace'], '', 'Backspace hoàn tác');
    await idle(pg); await pg.evaluate(() => RB.controls.reset()); await pg.keyboard.down('r'); await pg.keyboard.down('r'); await pg.keyboard.down('r'); await pg.keyboard.up('r'); await idle(pg);
    ok((await pg.evaluate(() => RB.controls.history().join(' '))) === 'R', 'giữ phím chỉ xoay một lần');
    for (const [k, extra] of [['Process', {}], ['Dead', {}], ['ư', { isComposing: true }]]) {
      const want = await pg.evaluate(() => RB.state.applySeq(RB.anim.getState(), 'R'));
      await pg.evaluate((key, x) => document.body.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key, code: 'KeyR', bubbles: true, cancelable: true }, x))), k, extra);
      await idle(pg); ok((await state(pg)) === want, 'bộ gõ: key ' + k + ' + code KeyR phải xoay R một lần');
    }
    await pg.evaluate(() => { const i = document.createElement('input'); i.id = 'kt-inp'; i.style.cssText = 'position:fixed;left:0;top:0;z-index:99'; document.body.appendChild(i); i.focus(); });
    await still(pg, () => type(pg, ['r', 'u', 'Backspace']), 'đang gõ ô nhập'); await pg.evaluate(() => document.getElementById('kt-inp').remove());
    await pg.evaluate(() => { const d = document.createElement('div'); d.id = 'kt-dlg'; d.setAttribute('role', 'dialog'); d.textContent = 'x'; document.body.appendChild(d); });
    await still(pg, () => type(pg, ['r']), 'có hộp thoại'); await pg.evaluate(() => document.getElementById('kt-dlg').remove());
    await goTab(pg, 'gio'); await still(pg, () => type(pg, ['r']), 'tab Hẹn giờ'); await goTab(pg, 'choi');
    await pg.evaluate(() => RB.keypad.show()); await sleep(700);
    await pg.keyboard.press('r'); ok(await pg.evaluate(() => !!document.querySelector('.rb-k.ok[data-mv="R"]')), 'phím ảo R sáng lên'); await idle(pg);
    let c = await chipState(pg); ok(c.seen && !c.over, 'Chơi + bàn phím: chip Phím tắt thấy được, không đè phím');
    await pg.keyboard.press('2'); await idle(pg);
    await pg.evaluate(() => RB.dim.set(4)); await sleep(2500);
    await turns(pg, ['r'], 'R', '4×4'); await turns(pg, ['2', 'r'], '2R', '4×4 lớp trong'); await turns(pg, ['w', 'r'], 'Rw', '4×4 rộng'); await turns(pg, ['3', 'w', 'U'], "3Uw'", '4×4 3 lớp');
  },
  async bai(br) {
    const pg = await open(br); await goTab(pg, 'hoc'); await pg.evaluate(() => RB.lessons.openId(9)); await sleep(900);
    await pg.evaluate(() => { if (document.body.dataset.lmode === 'xem') document.querySelector('.rb-pk-act').click(); }); await sleep(1500);
    await turns(pg, ['r'], 'R', 'bài học'); await turns(pg, ['R', 'u'], "R' U", 'bài học');
    const c = await chipState(pg); ok(c.seen && !c.over, 'bài học: chip Phím tắt'); await shot(pg, 'may-bai');
  },
  async drill(br) {
    const pg = await open(br, 'en'); await hocView(pg, 'algs'); await pg.waitForFunction(() => RB.algs); await pg.evaluate(() => RB.algs.open('trg-sexy')); await click(pg, '.rb-ad-go', 1500);
    const c = await chipState(pg); ok(c.seen && !c.over, 'luyện công thức: chip Phím tắt thấy được, không đè phím'); await shot(pg, 'may-drill');
    await still(pg, () => type(pg, ['l']), 'luyện: nước sai bị chặn'); await still(pg, () => type(pg, ['Backspace']), 'luyện: Backspace');
    await turns(pg, ['r', 'u', 'R', 'U'], "R U R' U'", 'luyện công thức');
    await sleep(900); ok(await pg.evaluate(() => !!document.querySelector('#rb-alg-panel:not([hidden]) .rb-ad-res')), 'luyện bằng phím thật phải tới màn kết quả'); await shot(pg, 'may-ketqua');
  },
  async khoa(br) {
    const pg = await open(br); await goTab(pg, 'hoc'); await pg.waitForFunction(() => RB.lessons.course);
    await pg.evaluate(() => { const lv = RB.lessons.course.levels().find((l) => l.id !== 'basic'); RB.lessons.course.openUnit(lv.units.find((x) => x.kind === 'cases').id, {}); }); await sleep(1500);
    await click(pg, '.rb-pk-act', 2000); await click(pg, '#rb-cr-panel [data-skip]', 2000);
    const mv = await pg.evaluate(() => { const e = document.querySelector('.rb-k.hl'); return e ? e.dataset.mv : null; });
    ok(!!mv, 'khoá: có phím gợi ý');
    if (mv) { const a = await state(pg); const m = /^([URFDLBMESxyzurfdlb])(2|')?$/.exec(mv);
      if (m) { const lower = m[1] !== m[1].toUpperCase() && !'xyz'.includes(m[1]); const ch = m[1].toLowerCase();
        await type(pg, (lower ? ['w'] : []).concat(m[2] === "'" ? ch.toUpperCase() : ch, m[2] === '2' ? ['2'] : [])); ok((await state(pg)) !== a, 'khoá đang chơi: phím thật xoay ' + mv); } }
  },
  async bld(br) {
    const pg = await open(br); await hocView(pg, 'bld'); await pg.waitForFunction(() => RB.bldUI); await pg.evaluate(() => RB.bldUI.open('shot')); await sleep(1200);
    await still(pg, () => type(pg, ['r']), 'bịt mắt chưa mở bàn phím');
    await click(pg, '#rb-bld-panel [data-a="start"]', 1800); await turns(pg, ['r', 'u'], 'R U', 'bịt mắt');
  },
  async kieu(br) {   // hai kiểu phím: đổi ở bảng gợi ý và Cài đặt, nhớ, đặt lại
    const pg = await open(br);
    const inHint = () => pg.evaluate(() => [...document.querySelectorAll('.rb-kh-seg button')].find((b) => b.getAttribute('aria-checked') === 'true').dataset.v);
    const inSet = () => pg.evaluate(() => { const b = [...document.querySelectorAll('#rb-screen-cai .rbst-sg[aria-checked="true"]')].find((x) => x.dataset.v === 'letters' || x.dataset.v === 'cstimer'); return b && b.dataset.v; });
    const pickSet = (v) => pg.evaluate((q) => document.querySelector('#rb-screen-cai .rbst-sg[data-v="' + q + '"]').click(), v);
    await pg.keyboard.press('?'); await sleep(300); ok((await inHint()) === 'letters', 'mặc định phải là Đúng chữ'); await shot(pg, 'may-bang-chu');
    await click(pg, '.rb-kh-seg [data-v="cstimer"]', 300); ok((await inHint()) === 'cstimer', 'bảng gợi ý chuyển Chơi tốc độ'); await shot(pg, 'may-bang-cs');
    await turns(pg, ['i', 'j', 'k', 'f'], "R U R' U'", 'kiểu cstimer (ăn ngay)'); await turns(pg, ['r'], "l'", 'cstimer phím r');
    await pg.reload({ waitUntil: 'load' }); await ready(pg); await turns(pg, ['i'], 'R', 'tải lại vẫn nhớ cstimer');
    await goTab(pg, 'cai'); ok((await inSet()) === 'cstimer', 'Cài đặt hiện Chơi tốc độ');
    await pickSet('letters'); await goTab(pg, 'choi'); await pg.keyboard.press('?'); await sleep(300); ok((await inHint()) === 'letters', 'đổi ở Cài đặt thì bảng gợi ý đổi theo');
    await turns(pg, ['r'], 'R', 'đổi ở Cài đặt ăn ngay');
    await goTab(pg, 'cai'); await pickSet('cstimer'); await pg.reload({ waitUntil: 'load' }); await ready(pg); await goTab(pg, 'cai'); ok((await inSet()) === 'cstimer', 'tải lại: Cài đặt nhớ lựa chọn');
    await click(pg, '#rb-screen-cai .rbst-reset', 300); await click(pg, '.rbst-sheet:not([hidden]) [data-a="ok"]', 900);
    ok((await inSet()) === 'letters', 'Đặt lại mặc định phải về Đúng chữ (Cài đặt)'); await goTab(pg, 'choi'); await turns(pg, ['r'], 'R', 'sau đặt lại');
  }
};
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'], protocolTimeout: 120000 });
  for (const p of process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(PARTS)) { try { await PARTS[p](br); } catch (e) { errs.push('FAIL ' + p + ': ' + e.message.split('\n')[0]); } }
  await br.close(); errs.forEach((e) => console.log(e)); console.log(errs.length ? '✗ ' + errs.length + ' lỗi / ' + n + ' mục' : '✓ ' + n + ' mục phím máy đạt'); process.exit(errs.length ? 1 : 0);
})();
