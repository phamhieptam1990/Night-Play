const { wait } = require('./lib');
const narr = (p, id) => p.evaluate((i) => dispatchEvent(new CustomEvent('tt:narrate', { detail: { id: i, delay: 0 } })), id);
const click = (p, sel, i = 0) => p.evaluate((s, k) => { const e = document.querySelectorAll(s)[k]; e?.click(); return !!e; }, sel, i);
const until = (p, sel) => p.waitForFunction((q) => document.querySelector(q), { timeout: 40000 }, sel).catch(() => {});
module.exports = {
  narr, click, until,
  ext: { url: '/titanic/?dbg=1', async go(p) { await wait(6500); await p.mouse.click(5, 300); await narr(p, 'zone-grand-staircase'); await wait(2500); } },
  walk: { url: '/titanic/?walkdbg=marconi&dbg=1', async go(p) { await until(p, '.tt-walking'); await wait(5500); await p.mouse.click(200, 250); await narr(p, 'zone-marconi'); await wait(2500); } },
  night: { url: '/titanic/?dbg=1', async go(p) { await wait(6500); await click(p, '.tt-dock button', 1); await wait(1500); await click(p, '.tt-nplay'); await wait(2500); await click(p, '.tt-hdone'); await wait(800); await narr(p, 'night-iceberg'); await wait(2000); } },
  film: { url: '/titanic/?dbg=1', async go(p) { await wait(6500); await click(p, '.tt-vy-btn'); await wait(3500); } },
  rov: { url: '/titanic/?wreck=dive-skip&dbg=1', async go(p) { await wait(16000); await narr(p, 'wreck-site'); await wait(2500); } },
  intro: { url: '/titanic/?intro', intro: true, async go(p) { await wait(5000); await p.mouse.click(180, 200); await wait(6000); } },
  planet: { url: '/vu-tru/?nointro=1#sao-hoa', async go(p) { await wait(6000); await p.evaluate(() => window.__vtVoice.play('b-sao-hoa', true)); await wait(2500); } },
  country: { url: '/vu-tru/?nointro=1#country-VNM', async go(p) { await wait(7000); await p.evaluate(() => window.__vtVoice.play('c-VNM', true)); await wait(2500); } },
  vwalk: { url: '/vu-tru/?nointro=1#walk-mat-trang', async go(p) { await wait(8000); await p.evaluate(() => window.__vtVoice.play('x-walk-mat-trang', true)); await wait(2500); } },
  vintro: { url: '/vu-tru/', async go(p) { await wait(9000); } },
};
