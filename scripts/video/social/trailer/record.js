// Quay cảnh app THẬT chạy theo thời gian thực (CDP screencast) cho trang có hoạt ảnh DOM/CSS/âm thanh (shoot.js dùng thời gian ảo chỉ hợp cảnh canvas 3D).
// Cảnh có sc.script(d) -> shoot() gọi record(). d = trình điều khiển: d.start(), d.w(ms), d.tap(chọn|toạ độ), d.scroll(y,ms), d.type(chọn, chữ), d.click(chọn, im lặng), d.stop(); d.pg = trang.
// Cuối cùng đổi các khung screencast (có mốc thời gian) thành chuỗi f0000.jpg 30 khung/giây đúng w x h, đệm khung cuối cho đủ sc.dur.
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const FF = process.env.FFMPEG || 'ffmpeg', wait = (ms) => new Promise((r) => setTimeout(r, ms));
const HAND = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(__dirname, '..', '..', 'assets', 'hand.svg')).toString('base64');
const OV = (hw) => `#ovh{position:fixed;left:0;top:0;z-index:2147483647;width:${hw}px;pointer-events:none;transition:transform .42s cubic-bezier(.3,.7,.3,1),opacity .2s;opacity:0;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}
#ovh img{display:block;width:${hw}px;transform-origin:${hw * 0.45}px ${hw * 0.05}px}#ovh img.press{animation:ovp .3s ease-out}@keyframes ovp{0%{transform:scale(1)}40%{transform:scale(.9)}100%{transform:scale(1)}}
#ovr{position:fixed;z-index:2147483646;width:${hw}px;height:${hw}px;margin:-${hw / 2}px 0 0 -${hw / 2}px;border-radius:50%;border:4px solid #fff;pointer-events:none;opacity:0}
#ovr.go{animation:ovr .5s ease-out}@keyframes ovr{0%{opacity:.95;transform:scale(.3)}100%{opacity:0;transform:scale(1.7)}}`;
class Driver {
  constructor(pg, vw, sc) { this.pg = pg; this.vw = vw; this.hw = Math.round(vw * 0.15); this.frames = []; this.sc = sc; }
  async inject() {   // (lại) chèn ngón tay + vòng chạm vào trang (sau khi trang tự chuyển)
    await this.pg.evaluate((css, hand) => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
      document.body.insertAdjacentHTML('beforeend', `<div id="ovh"><img src="${hand}"></div><div id="ovr"></div>`); }, OV(this.hw), HAND);
  }
  async prep() {
    await this.inject(); this.cdp = await this.pg.createCDPSession();
    this.cdp.on('Page.screencastFrame', async (f) => { this.frames.push({ data: f.data, ts: f.metadata.timestamp }); try { await this.cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {} });
  }
  async start(maxW) { await this.cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: maxW, maxHeight: 4000, everyNthFrame: 1 }); this.t0 = Date.now(); }
  async stop() { await wait(150); try { await this.cdp.send('Page.stopScreencast'); } catch (e) {} }
  w(ms) { return wait(ms); }
  // phần tử đang hiện có chữ chứa/bằng t (mặc định nút, liên kết, .nb)
  async text(t, sel = 'button,a,.nb', exact = false) {
    const h = await this.pg.evaluateHandle((t, sel, exact) => [...document.querySelectorAll(sel)].find((e) => { const r = e.getBoundingClientRect(), x = (e.getAttribute('aria-label') || e.textContent).trim(); return r.width > 0 && r.height > 0 && (exact ? x === t : x.includes(t)); }), t, sel, exact);
    const el = h.asElement(); if (!el) throw new Error('không thấy chữ ' + t); return el;
  }
  async eval(fn, ...a) { return this.pg.evaluate(fn, ...a); }
  async click(sel) { await this.pg.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); }, sel); }   // bấm không hiện ngón tay (cổng loa...)
  async center(sel) { const h = typeof sel === 'string' ? await this.pg.$(sel) : sel; if (!h) throw new Error('không thấy ' + sel); await h.evaluate((e) => e.scrollIntoView({ block: 'nearest' })); const b = await h.boundingBox(); return [b.x + b.width / 2, b.y + b.height * 0.55]; }
  // chạm có ngón tay: sel là chọn lọc CSS, ElementHandle hoặc [x,y] (CSS px)
  async tap(sel, o = {}) {
    if (!(await this.pg.$('#ovh'))) await this.inject();
    const [x, y] = Array.isArray(sel) ? sel : await this.center(sel), hw = this.hw;
    await this.pg.evaluate((x, y, hw) => { const f = document.getElementById('ovh'); f.style.opacity = 1; f.style.transform = `translate(${x - hw * 0.45}px,${y - hw * 0.05}px)`; }, x, y, hw);
    await wait(o.lead || 520);
    await this.pg.evaluate((x, y) => { const h = document.querySelector('#ovh img'); h.classList.remove('press'); void h.offsetWidth; h.classList.add('press'); const r = document.getElementById('ovr'); r.style.left = x + 'px'; r.style.top = y + 'px'; r.classList.remove('go'); void r.offsetWidth; r.classList.add('go'); }, x, y);
    await this.pg.touchscreen.tap(x, y); await wait(o.after || 300);
    if (!o.keep) await this.pg.evaluate(() => { const f = document.getElementById('ovh'); if (f) f.style.opacity = 0; });
  }
  async type(sel, text) { const [x, y] = await this.center(sel); await this.tap([x, y], { keep: true }); await this.pg.type(sel, text, { delay: 140 }); await this.pg.evaluate(() => { const f = document.getElementById('ovh'); if (f) f.style.opacity = 0; }); }
  async scroll(y, ms, sel) {
    await this.pg.evaluate((y, ms, sel) => new Promise((done) => {
      let el = sel ? document.querySelector(sel) : document.scrollingElement, best = el.scrollHeight - innerHeight;
      if (!sel) document.querySelectorAll('*').forEach((e) => { const o = getComputedStyle(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight - e.clientHeight > best + 20) { el = e; best = e.scrollHeight - e.clientHeight; } });
      const y0 = el.scrollTop, t0 = performance.now(), st = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; el.scrollTop = y0 + (y - y0) * e; k < 1 ? requestAnimationFrame(st) : done(); }; requestAnimationFrame(st);
    }), y, ms, sel);
  }
  // đổi khung screencast -> f0000.jpg… (30 khung/giây, đệm khung cuối cho đủ n khung)
  save(dir, w, h, n, inset) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rec-')), fr = this.frames; if (!fr.length) throw new Error('không có khung screencast'); let list = '';
    fr.forEach((f, i) => { fs.writeFileSync(path.join(tmp, i + '.jpg'), Buffer.from(f.data, 'base64')); const d = i < fr.length - 1 ? fr[i + 1].ts - f.ts : 0.1; list += `file '${i}.jpg'\nduration ${Math.max(0.001, d).toFixed(4)}\n`; });
    list += `file '${fr.length - 1}.jpg'\n`; fs.writeFileSync(path.join(tmp, 'l.txt'), list); fs.mkdirSync(dir, { recursive: true });
    const r = spawnSync(FF, ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'l.txt'), '-vf', `fps=30,scale=${w}:${inset ? 2 * Math.round(h * (1 - inset) / 2) : h}:flags=lanczos${inset ? `,pad=${w}:${h}:0:${h - 2 * Math.round(h * (1 - inset) / 2)}:color=0x070a1c` : ''},tpad=stop_mode=clone:stop_duration=6`, '-frames:v', String(n), '-q:v', '2', path.join(dir, 'f%04d.jpg')], { encoding: 'utf8' });
    fs.rmSync(tmp, { recursive: true, force: true }); if (r.status) throw new Error(r.stderr.slice(-800));
    return { dur: fr[fr.length - 1].ts - fr[0].ts };
  }
}
module.exports = { Driver, wait };
