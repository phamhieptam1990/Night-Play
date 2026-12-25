// Kiểm cảnh 3D bằng Chrome thật: mọi chặng x mọi cỡ màn, fps, cuộn ngược, chạm bộ phận, kéo xoay, dựng/huỷ 10 lần,
// mất ngữ cảnh, lỗi console; chụp ảnh tĩnh img/canh-*.webp (<= 90 KB).
// Chạy: node server.js 8791 &  rồi  NODE_PATH=<puppeteer-core> node check.js <thư mục ảnh tạm> [kiem|anh] [cổng] [tuỳ chọn]
//   --co=375x553,390x844   cỡ màn cho nhóm chang (mặc định đủ 6 cỡ; 2-3 cỡ mỗi lần chừng một phút)
//   --nhom=chang,nhay,cham,huy,mau   nhóm kiểm (mặc định tất cả). Đo fps thì đừng chạy gì khác cùng lúc.
//   --chang=5                   chỉ chụp ảnh tĩnh những chặng này (mặc định 0..6)
//   --mau=duong,ngoc,la,dem      bộ màu cần chụp ảnh tĩnh (img/canh/<id>/) hoặc kiểm đổi màu
const P = require('puppeteer-core'), fs = require('fs'), path = require('path');
const ARGS = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const opt = (name, all) => (process.argv.find((a) => a.startsWith(`--${name}=`)) || '').split('=')[1]?.split(',') || all;
const OUT = ARGS[0] || '.', MODE = ARGS[1] || 'kiem', PORT = ARGS[2] || 8791;
const URL0 = `http://localhost:${PORT}/tomgionghuyhoang/thu-3d.html?chup`;
const IMG = path.join(__dirname, '..', '..', '..', 'landing', 'tomgionghuyhoang', 'img');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SIZES = opt('co', ['375x553', '390x844', '844x390', '820x1180', '1180x820', '1440x900']);
const GROUPS = opt('nhom', ['chang', 'nhay', 'cham', 'huy']);
const errors = [];
const MAU = opt('mau', ['duong', 'ngoc', 'la', 'dem']);
const CHANG = opt('chang', ['0', '1', '2', '3', '4', '5', '6']).map(Number);

async function open(b, size, scale) {
  const [w, h] = size.split('x').map(Number), p = await b.newPage(), touch = Math.min(w, h) < 900 && w < 1200;
  await p.setViewport({ width: w, height: h, deviceScaleFactor: scale || (touch ? 2 : 1), hasTouch: touch, isMobile: touch });
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(size + ' ' + m.text().slice(0, 400)));
  p.on('pageerror', (e) => errors.push(size + ' ' + e.message));
  p.on('response', (r) => r.status() >= 400 && !/favicon/.test(r.url()) && errors.push(r.status() + ' ' + r.url()));
  await p.goto(URL0);
  await p.waitForFunction('window.ready3d || window.fail3d', { timeout: 30000 });
  return p;
}
const fps = (p) => p.evaluate(() => new Promise((r) => { let n = 0, worst = 0, last = performance.now(); const t0 = last; const f = (now) => { n++; worst = Math.max(worst, now - last); last = now; now - t0 < 900 ? requestAnimationFrame(f) : r([Math.round(n / ((now - t0) / 1000)), Math.round(worst)]); }; requestAnimationFrame(f); }));

async function stills(b) {
  for (const [name, size, scale, outW] of [['doc', '390x844', 2, 720], ['ngang', '1440x900', 1, 1280]]) {
    const p = await open(b, size, scale);
    await sleep(2500);
    for (const mau of MAU) {
    const dir = path.join(IMG, 'canh', mau);
    fs.mkdirSync(dir, { recursive: true });
    await p.evaluate((m) => window.api.setMau(m), mau);
    await sleep(800);
    for (const k of CHANG) {
      await p.evaluate((k) => { window.api._debug.still(); window.api.setProgress(k); window.api._debug.step(3); }, k);
      await sleep(2300);
      const png = await p.screenshot({ encoding: 'base64' });
      const q = await b.newPage();
      const data = await q.evaluate(async (src, outW) => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + src;
        await img.decode();
        const c = document.createElement('canvas');
        let w = outW, out = '';
        for (let tries = 0; tries < 14; tries++) {
          c.width = w; c.height = Math.round((img.height * w) / img.width);
          const g = c.getContext('2d');
          g.imageSmoothingQuality = 'high';
          g.drawImage(img, 0, 0, c.width, c.height);
          const quality = Math.max(0.5, 0.84 - tries * 0.05);
          out = c.toDataURL('image/webp', quality).split(',')[1];
          if (out.length * 0.75 <= 90 * 1024) break;
          if (tries > 6) w = Math.round(w * 0.92);
        }
        return out;
      }, png, outW);
      await q.close();
      const file = path.join(dir, `canh-${k}-${name}.webp`);
      fs.writeFileSync(file, Buffer.from(data, 'base64'));
      console.log(mau, path.basename(file), Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
    }
    await p.close();
  }
}

// tôm lớn phải hiện ở chặng 0, 1, 6: đếm số ô lưới dò ra bộ phận
const heroHits = (p) => p.evaluate(() => {
  let n = 0;
  for (let y = 20; y < innerHeight - 20; y += 22) for (let x = 10; x < innerWidth - 10; x += 22) if (window.api._debug.pick(x, y)) n++;
  return n;
});

async function jumps(b) {
  const p = await open(b, '390x844');
  const out = [];
  const go = async (k, note) => {
    await p.evaluate((k) => window.api.setProgress(k), k);
    await sleep(2000);
    out.push([note, k, await heroHits(p)]);
  };
  await go(0, 'mới mở');
  await go(6, 'nhảy thẳng');
  await go(1, 'cuộn ngược');
  await go(4, 'sang cảnh khác');
  await go(0, 'về đầu');
  // đặt p trước khi mô hình nạp xong
  for (const k of [1, 6]) {
    await p.evaluate((k) => new Promise((r) => {
      window.api.dispose(); window.ready3d = false;
      window.mountAgain().then((api) => { window.api = api; api.setProgress(k); const w = () => (window.ready3d ? r() : setTimeout(w, 50)); w(); });
    }), k);
    await sleep(2500);
    out.push(['đặt p khi đang nạp', k, await heroHits(p)]);
  }
  const bad = out.filter(([, k, n]) => (k === 4 ? n !== 0 : n < 5));
  console.log('tôm lớn [tình huống, p, số ô thấy tôm]:', JSON.stringify(out), bad.length ? 'LỖI' : 'đạt');
  await p.close();
}

async function stages(b) {
  for (const size of SIZES) {
    const p = await open(b, size);
    await sleep(3800);
    const rows = [];
    for (let k = 0; k <= 6; k++) {
      await p.evaluate((k) => window.api.setProgress(k), k);
      await sleep(1300);
      await p.screenshot({ path: `${OUT}/s${k}-${size}.png` });
      rows.push(await fps(p));
    }
    // cuộn ngược liên tục 6 -> 0
    const back = await p.evaluate(() => new Promise((r) => { let v = 6, worst = 0, last = performance.now(); const f = (now) => { worst = Math.max(worst, now - last); last = now; v -= 0.05; window.api.setProgress(Math.max(0, v)); v > 0 ? requestAnimationFrame(f) : r(Math.round(worst)); }; requestAnimationFrame(f); }));
    console.log(size, 'fps', rows.map((r) => r[0]).join('/'), '| khung chậm nhất (ms)', rows.map((r) => r[1]).join('/'), '| cuộn ngược chậm nhất', back);
    await p.close();
  }
}

async function touchTest(b) {
  const p = await open(b, '390x844');
  await sleep(4500);
  // chạm: quét lưới điểm, mỗi bộ phận lấy điểm nằm giữa vùng nhận ra nó rồi chạm thật
  for (const pose of ['đứng nghiêng', 'xoay']) {
    // tôm cử động liên tục: đứng hình trong lúc dò và chạm để điểm dò còn đúng chỗ
    await p.evaluate(() => window.api.setActive(false));
    const points = await p.evaluate(() => {
      const found = {};
      for (let y = 90; y < 560; y += 7) for (let x = 6; x < innerWidth - 6; x += 7) {
        const id = window.api._debug.pick(x, y);
        if (id) (found[id] ||= []).push([x, y]);
      }
      return Object.fromEntries(Object.entries(found).map(([k, l]) => [k, [l[Math.floor(l.length / 2)], l.length]]));
    });
    const got = {};
    for (const [id, [pt, n]] of Object.entries(points)) {
      await p.evaluate(() => (window.lastPart = null));
      await p.touchscreen.tap(pt[0], pt[1]);
      await sleep(120);
      got[id] = [await p.evaluate(() => window.lastPart && window.lastPart.id), n];
    }
    await p.evaluate(() => window.api.setActive(true));
    console.log('chạm (' + pose + ') [bộ phận trả về, số ô nhận]', JSON.stringify(got));
    if (pose === 'đứng nghiêng') {
      const touch = await p.touchscreen.touchStart(330, 300);
      for (let x = 330; x >= 270; x -= 20) await touch.move(x, 300);
      await touch.end();
      await sleep(200);
    }
  }
  console.log('touch-action', await p.evaluate(() => document.getElementById('c').style.touchAction));
  await p.evaluate(() => window.api.highlight('duoi'));
  await sleep(500);
  await p.screenshot({ path: `${OUT}/x-highlight.png` });
  await sleep(2600);
  await p.evaluate(() => window.api.flick());
  await sleep(250);
  await p.screenshot({ path: `${OUT}/x-flick.png` });
  await sleep(1800);
  await p.evaluate(() => window.api.feed(-0.2, -0.1));
  await sleep(1500);
  await p.screenshot({ path: `${OUT}/x-feed.png` });
  await p.close();
}

// đổi qua lại 4 bộ ở chặng 0, 3, 5: fps trong lúc chuyển, ảnh từng bộ
async function colors(b) {
  for (const size of ['390x844', '1440x900']) {
    const p = await open(b, size);
    await sleep(3800);
    for (const k of [0, 3, 5]) {
      await p.evaluate((k) => window.api.setProgress(k), k);
      await sleep(1500);
      const rows = [`trước ${(await fps(p))[0]}`];
      for (const id of ['ngoc', 'la', 'dem', 'duong', 'dem', 'ngoc', 'duong']) {
        await p.evaluate((id) => window.api.setMau(id), id);
        const [f, worst] = await fps(p);
        rows.push(`${id} ${f} (${worst}ms)`);
        if (MAU.includes(id)) await p.screenshot({ path: `${OUT}/m-${id}-${k}-${size}.png` });
      }
      console.log(size, 'chặng', k, rows.join(' | '));
    }
    await p.close();
  }
}

async function lifecycle(b) {
  const p = await open(b, '390x844');
  await sleep(2000);
  const mem = await p.evaluate(async () => {
    const out = [];
    window.api.dispose();
    for (let i = 0; i < 10; i++) {
      window.ready3d = false;
      window.api = await window.mountAgain();
      const t0 = performance.now();
      while (!window.ready3d && performance.now() - t0 < 8000) await new Promise((r) => setTimeout(r, 50));
      window.api.setProgress((i % 7));
      await new Promise((r) => setTimeout(r, 250));
      const m = window.api._debug.renderer.info.memory;
      out.push([window.ready3d, m.geometries, m.textures]);
      window.api.dispose();
    }
    window.api = await window.mountAgain();
    return out;
  });
  console.log('dựng/huỷ 10 lần [sẵn sàng, hình, ảnh]:', JSON.stringify(mem), mem.every((m) => m[0]) ? 'đạt' : 'LỖI');
  await sleep(1500);
  await p.evaluate(() => window.api._debug.renderer.getContext().getExtension('WEBGL_lose_context').loseContext());
  await sleep(300);
  console.log('mất ngữ cảnh -> onFail:', await p.evaluate(() => window.fail3d));
  await p.close();
}

(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  if (MODE === 'anh') await stills(b);
  else {
    const run = { chang: stages, nhay: jumps, cham: touchTest, huy: lifecycle, mau: colors };
    for (const g of GROUPS) await run[g](b);
  }
  console.log('lỗi console:', errors.length ? errors.slice(0, 6) : 0);
  await b.close();
})();
