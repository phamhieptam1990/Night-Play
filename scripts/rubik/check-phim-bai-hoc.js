// Bàn phím trong bài học + nút trang chủ. Chạy theo phần (mỗi phần < 1 phút, chạy song song được):
//   NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-phim-bai-hoc.js ui <WxH> [dark|light|glass] [fs 1-4] [vi|en]
//   ... phase | keys | hide | home | course        (SHOTS=<thư mục> để lưu ảnh)
const pp = require('puppeteer-core');
const T = require('./phim-bai-hoc-tools.js');
const { sleep, ok, errs, open, lesson, closeLesson, tap, idle, state, shot } = T;
const [part = 'ui', size = '414x715', theme = 'dark', fs = '2', lang = 'vi'] = process.argv.slice(2);

const PARTS = {
  async ui(br) {
    const [w, h] = size.split('x').map(Number), pg = await open(br, { w, h, theme, fs, lang }), tag = size + ' ' + theme + ' fs' + fs + ' ' + lang;
    await pg.evaluate(() => RB.keypad.show()); await sleep(1000);
    const base = await T.cubeW(pg); await T.layout(pg, tag + ' Chơi'); await shot(pg, 'choi-' + size + '-' + theme + fs);
    await pg.evaluate(() => RB.keypad.hide());
    for (const id of [9, 1, 3, 11]) {
      const at = tag + ' bài ' + id;
      await lesson(pg, id);
      ok(await pg.evaluate(() => RB.keypad.isOpen()), at + ': bàn phím tự mở');
      const b = await pg.evaluate(() => [...document.querySelectorAll('.rb-kpb')].filter((e) => !e.hidden).map((e) => e.className.split(' ')[1]));
      for (const n of ['undo', 'hint', 'restart', 'hide']) ok(b.includes(n), at + ': thiếu nút ' + n);
      ok(b.includes('glass') === (id === 1 || id === 3), at + ': nút khối kính ' + b);
      ok(b.includes('vs') === (await pg.evaluate(() => !!RB.lessonNow.compare)), at + ': nút so sánh ' + b);
      for (const s of ['#rb-xray-btn', '.rb-kt.speed', '.rb-kt.orient', '#rb-home-kp']) ok(await T.visible(pg, s), at + ': thiếu ' + s);
      ok(!(await T.visible(pg, '.rb-rc')) && !(await T.visible(pg, '.rb-kt.undo')), at + ': còn hàng công thức / nút hoàn tác trùng');
      await T.layout(pg, at);
      const c = await T.cubeW(pg), min = h >= 700 && w < 600 ? 0.85 : w < 600 ? 0.6 : 0;
      console.log(at + ' khối ' + c + ' / Chơi ' + base + ' = ' + Math.round(c / base * 100) + '%');
      if (min) ok(c >= base * min, at + ': khối nhỏ ' + c + '/' + base);
      await shot(pg, 'l' + id + '-' + size + '-' + theme + fs);
      if (id === 3) {   // Rubi hỏi "cần gợi ý không": thẻ cao thêm một hàng nút, vẫn không chồng gì
        await pg.evaluate(() => { RB.practiceCfg.stuckMs = 300; }); await pg.evaluate(() => document.getElementById('rb-l-reset').click()); await sleep(2000);
        ok(await T.visible(pg, '.rb-pk-ch'), at + ': không hiện thẻ hỏi gợi ý'); await T.layout(pg, at + ' (đang hỏi)'); await shot(pg, 'hoi-' + size + '-' + theme + fs);
        await pg.evaluate(() => { RB.practiceCfg.stuckMs = 20000; });
      }
      await closeLesson(pg);
    }
  }
};
Object.assign(PARTS, require('./phim-bai-hoc-logic.js'));

(async () => {
  const br = await pp.launch(T.launchOpts);
  try { if (!PARTS[part]) throw new Error('không có phần ' + part); await PARTS[part](br); }
  catch (e) { errs.push('LỖI ' + (e.stack || e.message)); }
  await br.close();
  console.log(errs.length ? errs.join('\n') : '✓ ' + [part, size, theme, fs, lang].join(' ') + ' đạt'); process.exit(errs.length ? 1 : 0);
})();
