// Kiểm âm thanh Rubik: NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-sfx.js
const { launch, open, idle } = require('./check-page.js');
const errs = [], eq = (c, m) => { if (!c) errs.push(m); };
async function main() {
  const br = await launch(), perr = [], pg = await open(br, { errs: perr });
  await pg.click('#rb-b-undo').catch(() => {}); await pg.mouse.click(5, 300);   // cử chỉ đầu tiên mở khoá âm
  await pg.waitForFunction(() => RB.sfx.state() === 'running', { timeout: 8000 });
  const mv = async (m, meta) => { await pg.evaluate((m, o) => { RB.sfx.clear(); RB.anim.move(m, o); }, m, meta || { source: 'user', speed: 6 });
    await idle(pg); return pg.evaluate(() => RB.sfx.last()); };
  let l = await mv('R'); eq(l.includes('turn') && l.includes('snap') && !l.includes('place'), 'xoay R: ' + l);
  l = await mv("R'"); eq(!l.some((x) => /place|layer|solved/.test(x)), "R' trả lại không được kêu thưởng: " + l);
  l = await mv('R2'); eq(l.filter((x) => x === 'snap').length === 2, 'nước đôi: ' + l); await mv('R2');
  l = await mv('y'); eq(l.includes('rotate'), 'xoay cả khối: ' + l); l = await mv('R', { source: 'undo' }); eq(l.includes('undo'), 'hoàn tác: ' + l);
  await pg.evaluate(() => RB.anim.setState(RB.state.SOLVED));
  l = await mv('F', { source: 'scramble' }); eq(l.includes('scramble') && !l.includes('turn'), 'xáo: ' + l);
  l = await mv("F'"); eq(l.includes('solved'), 'giải xong: ' + l);
  await pg.evaluate(() => RB.anim.setState(RB.state.applySeq(RB.state.SOLVED, "R U R' U' F")));
  l = await mv("F'"); eq(l.some((x) => /place|layer/.test(x)), 'mảnh vào chỗ: ' + l);
  // gõ nhanh 20 nước: số tiếng cùng lúc không vượt giới hạn, không khựng
  const fast = await pg.evaluate(() => new Promise((res) => {
    let max = 0, worst = 0, last = performance.now(), n = 0;
    const seq = "R U R' U' F2 D L B R' U2 F R2 D' L' B2 U F' R D2 L".split(' ');
    const tick = setInterval(() => { const t = performance.now(); worst = Math.max(worst, t - last - 30); last = t;
      if (n < seq.length) RB.anim.move(seq[n++], { source: 'user' }); max = Math.max(max, RB.sfx.voices());
      if (n >= seq.length && !RB.anim.isBusy()) { clearInterval(tick); res({ max, worst: Math.round(worst) }); } }, 30);
  }));
  eq(fast.max <= 5 && fast.max > 0, 'gõ nhanh: số tiếng chồng ' + fast.max); eq(fast.worst < 120, 'gõ nhanh: khựng ' + fast.worst + 'ms');
  // cài đặt: tắt, âm lượng, nghe thử, giữ khoá 'sound'
  await pg.evaluate(() => RB.ui.select('cai'));
  const ui = await pg.evaluate(() => {
    const rows = [...document.querySelectorAll('#rb-screen-cai .rbst-row')], by = (t) => rows.find((r) => r.textContent.includes(t));
    const sw = by('Âm thanh hiệu ứng'), vol = by('Âm lượng') && by('Âm lượng').querySelector('input'), pv = by('Nghe thử');
    if (!sw || !vol || !pv) return null;
    const get = () => JSON.parse(localStorage.getItem('rb-set') || '{}');
    sw.click(); const off = get().sound === false, muted = RB.sfx.play('layer') === false; sw.click();
    vol.value = '0.3'; vol.dispatchEvent(new Event('input')); RB.sfx.clear(); pv.click();
    return { off, muted, vol: get().vol, preview: RB.sfx.last().join(), back: get().sound };
  });
  eq(ui && ui.off && ui.muted && ui.back === true && ui.vol === 0.3 && ui.preview.includes('snap'), 'cài đặt âm thanh: ' + JSON.stringify(ui));
  // OfflineAudioContext: dồn mọi tiếng ở âm lượng tối đa, đỉnh không vượt 1
  const peak = await pg.evaluate(async () => {
    const m = await import('/rubik/js/rb-audio.js'), O = window.OfflineAudioContext, c = new O(1, 44100 * 3, 44100), e = m.createEngine(c); e.setVolume(1);
    let max = 0, played = 0;
    for (let i = 0; i < 30; i++) ['turn', 'snap', 'rotate', 'undo', 'scramble', 'place', 'layer', 'solved'].forEach((n) => {
      if (e.play(n, { delay: i * 0.061 })) played++; max = Math.max(max, e.voices()); });
    const d = (await c.startRendering()).getChannelData(0); let p = 0, sum = 0; for (let i = 0; i < d.length; i++) { p = Math.max(p, Math.abs(d[i])); sum += d[i] * d[i]; }
    const one = new O(1, 44100, 44100), e1 = m.createEngine(one); e1.setVolume(0.8); e1.play('snap', { delay: 0.1 });
    const s = (await one.startRendering()).getChannelData(0); let q = 0; for (let i = 0; i < s.length; i++) q = Math.max(q, Math.abs(s[i]));
    return { p: +p.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(3), one: +q.toFixed(3), max, played };
  });
  eq(peak.p < 0.99 && peak.max <= 5, 'đỉnh/giới hạn: ' + JSON.stringify(peak)); eq(peak.one > 0.15, 'tiếng tách quá nhỏ: ' + peak.one);
  await br.close(); errs.push(...perr);
  console.log('tiếng chồng tối đa khi gõ nhanh: ' + fast.max + ' · khựng lớn nhất: ' + fast.worst + 'ms · đỉnh dồn tối đa: ' + peak.p + ' · đỉnh một tiếng tách: ' + peak.one);
}
main().catch((e) => { errs.push(String(e.stack || e)); }).then(() => { if (errs.length) { console.log(errs.join('\n')); process.exit(1); } console.log('✓ check-sfx đạt'); });
