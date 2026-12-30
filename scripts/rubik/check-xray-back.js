// Kiểm "nhìn mặt sau": NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-xray-back.js
// Đọc điểm ảnh từng nhãn mặt sau (flip / ô pip / khung trong suốt) × 3 theme × mọi bộ màu: đúng tông trong 6 màu, sáng >= 75% mặt trước cùng màu,
// nền ô tách khối >= 3:1 (mép thân hoặc viền), và ô hiện đúng chỗ trong bài học. Chạy được cả trên mã cũ (để so).
const { launch, open, idle, lesson } = require('./check-page.js');
const errs = [], eq = (c, m) => { if (!c) errs.push(m); };
const THEMES = ['dark', 'light', 'glass'], STYLES = ['flip', 'pip', 'frame'];

const IN_PAGE = () => {   // đo trong trang: mẫu màu tại một góc nhãn (tránh hoa văn), mặt nào hướng về "camera" đang xét
  window.__sample = async (kind) => {
    const THREE = await import('/rubik/lib/three.module.min.js'), sc = RB.scene, rdr = sc.renderer, gl = rdr.getContext(), cv = rdr.domElement;
    sc.frame();
    const box = cv.getBoundingClientRect(), k = cv.width / box.width;
    let cam = sc.camera, rect = box;
    if (kind === 'pip') {
      cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100); cam.position.copy(sc.camera.position).negate().setLength(12.6); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
      rect = RB.xray.pip.getBoundingClientRect(); if (rect.width < 8) return [];
    }
    const out = [], px = new Uint8Array(4 * 25), P = new THREE.Vector3(), N = new THREE.Vector3(), C = new THREE.Vector3(), q = new THREE.Quaternion();
    sc.cube.cubies.forEach((cb) => cb.stickers.forEach((s) => {
      const m = s.mesh; m.updateWorldMatrix(true, false); m.getWorldPosition(P); m.getWorldQuaternion(q); N.set(0, 0, 1).applyQuaternion(q); C.copy(cam.position).sub(P).normalize();
      const facing = N.dot(C);
      if (kind === 'frame' ? facing > -0.25 : facing < 0.25) return;
      const p = m.localToWorld(new THREE.Vector3(0.27, 0.27, 0)).project(cam);
      const x = rect.left - box.left + (p.x + 1) / 2 * rect.width, y = rect.top - box.top + (1 - p.y) / 2 * rect.height;
      gl.readPixels(Math.round(x * k) - 2, cv.height - Math.round(y * k) - 2, 5, 5, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const med = [0, 1, 2, 3].map((c) => Array.from({ length: 25 }, (_, i) => px[i * 4 + c]).sort((a, b) => a - b)[12]);
      out.push({ colour: RB.anim.getState()[RB.state.FACELETS.find((f) => f.pos.join() === cb.pos.join() && f.normal.join() === RB.state.NORMAL[s.face].join()).index], rgb: med });
    }));
    return out;
  };
};
const luma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
const chroma = (c) => { const s = c[0] + c[1] + c[2] || 1; return [c[0] / s, c[1] / s, c[2] / s]; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mean = (list) => [0, 1, 2].map((i) => list.reduce((a, c) => a + c[i], 0) / list.length);

async function main() {
  const br = await launch(), perr = [], worst = {};
  for (const theme of THEMES) {
    const pg = await open(br, { w: 414, h: 896, theme, reduce: true, errs: perr });
    await pg.evaluate(IN_PAGE); await pg.evaluate(() => RB.scene.setSpin(false));
    const colourSets = await pg.evaluate(() => RB.themes.list.map((t) => t.id));
    for (const set of colourSets) {
      await pg.evaluate((s) => RB.themes.set(s), set);
      // mỗi màu lần lượt nằm ở cả 3 vị trí mặt trước (xoay quanh đường chéo góc "x y"); mốc = mặt trước TỐI NHẤT của màu đó
      const states = await pg.evaluate(() => ['', 'x z2'].flatMap((a) => ['', 'x y', 'x y x y'].map((b) => RB.state.applySeq(RB.state.SOLVED, (a + ' ' + b).trim()))));
      const front = {};
      for (const st of states) {
        await pg.evaluate((s) => RB.anim.setState(s), st);
        const by = {}; (await pg.evaluate(() => window.__sample('front'))).forEach((o) => { (by[o.colour] = by[o.colour] || []).push(o.rgb); });
        Object.keys(by).forEach((c) => { (front[c] = front[c] || []).push(mean(by[c])); });
      }
      eq(Object.keys(front).length === 6, theme + '/' + set + ': mặt trước phải đủ 6 màu, thấy ' + Object.keys(front).join(''));
      const ref = {}, floorL = {}; Object.keys(front).forEach((c) => { ref[c] = mean(front[c]); floorL[c] = Math.min(...front[c].map(luma)); });
      for (const style of STYLES) {
        const tag = theme + '/' + set + '/' + style + ': ', seen = new Set();
        let low = 9, wrong = 0, n = 0;
        for (const st of [states[0], states[3]]) {
          await pg.evaluate((s, y) => { RB.anim.setState(s); RB.xray.setStyle(y); if (y === 'flip') RB.xray.hold(true); else RB.xray.setAlways(true); }, st, style);
          await pg.evaluate(() => new Promise((r) => setTimeout(r, 120)));
          (await pg.evaluate((y) => window.__sample(y), style)).forEach((o) => {
            n++; seen.add(o.colour); const ratio = o.rgb[3] < 250 ? 0 : luma(o.rgb) / floorL[o.colour]; low = Math.min(low, ratio);
            const best = Object.keys(ref).sort((a, b) => dist(chroma(o.rgb), chroma(ref[a])) - dist(chroma(o.rgb), chroma(ref[b])))[0];
            if (best !== o.colour) wrong++;
          });
          await pg.evaluate(() => { RB.xray.hold(false); RB.xray.setAlways(false); }); await pg.evaluate(() => new Promise((r) => setTimeout(r, 60)));
        }
        eq(seen.size === 6, tag + 'mặt sau không đủ 6 màu (' + n + ' mẫu)'); eq(low >= 0.75, tag + 'sáng nhất còn ' + Math.round(low * 100) + '% mặt trước tối nhất cùng màu');
        eq(!wrong, tag + wrong + '/' + n + ' nhãn lẫn tông màu');
        worst[style] = Math.min(worst[style] === undefined ? 9 : worst[style], low);
      }
    }
    // nền ô tách khối: mép thân (mọi kiểu khối) hoặc viền ô >= 3:1 so với nền ô
    for (const kind of ['stickerless', 'border', 'white']) {
      const c = await pg.evaluate((k) => {
        RB.themes.set('tuoi'); RB.cubeStyle.set({ kind: k }); RB.xray.setStyle('pip'); RB.xray.setAlways(true);
        const num = (s) => (s.match(/[\d.]+/g) || []).map(Number), back = document.querySelector('.rb-pip-back'), ring = document.querySelector('.rb-pip-ring');
        const page = num(getComputedStyle(document.documentElement).getPropertyValue('--bg').trim().replace(/^#(..)(..)(..)$/, (m, r, g, b) => [r, g, b].map((h) => parseInt(h, 16)).join(' ')));
        const over = (f, b) => { const a = f.length > 3 ? f[3] : 1; return [0, 1, 2].map((i) => f[i] * a + b[i] * (1 - a)); };
        const bg = over(num(getComputedStyle(back).backgroundColor), page), rs = getComputedStyle(ring);
        const edge = parseFloat(rs.borderTopWidth) >= 1.5 ? over(num(rs.borderTopColor), bg) : bg;
        const body = RB.scene.mats.body.color.getHexString().match(/../g).map((h) => parseInt(h, 16));
        const L = (x) => x.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
        const ratio = (a, b) => (Math.max(L(a), L(b)) + 0.05) / (Math.min(L(a), L(b)) + 0.05);
        RB.xray.setAlways(false); return { body: ratio(body, bg), edge: ratio(edge, bg) };
      }, kind);
      eq(Math.max(c.body, c.edge) >= 3, theme + '/' + kind + ': nền ô và khối chỉ ' + c.body.toFixed(1) + ':1 (viền ' + c.edge.toFixed(1) + ':1)');
    }
    await pg.browserContext().close();
  }
  // trong bài học: giữ con mắt của bài (kiểu ô) -> ô hiện, trong màn, không đè thẻ bài / hàng nút / nút ✕; nhả ra thì mất; kính trở lại
  for (const [w, h] of [[375, 553], [414, 896], [844, 390], [1440, 900]]) {
    const pg = await open(br, { w, h, theme: 'dark', reduce: true, errs: perr, set: { xrayStyle: 'pip' } });
    await lesson(pg, 2);
    for (const kp of [false, true]) {
      const r = await pg.evaluate(async (kp) => {
        if (kp) RB.lessonKeys.reopen(); else RB.keypad.hide();   // bài mở sẵn bàn phím (30/12): đo cả hai trạng thái
        await new Promise((r) => setTimeout(r, 350)); RB.xray.hold(true); await new Promise((r) => setTimeout(r, 200));
        const ring = RB.xray.pip, a = ring.getBoundingClientRect(), shown = !ring.hidden && a.width > 60 && getComputedStyle(ring).display !== 'none';
        const hit = ['#rb-sheet', '#rb-lesson-ctl', '#rb-ls-x', '#rb-band', '.rb-kp', '#rb-top-tools > button'].filter((s) => Array.from(document.querySelectorAll(s)).some((e) => {
          const b = e.getBoundingClientRect(); return b.width && getComputedStyle(e).visibility === 'visible'
            && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; }));
        const out = a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight;
        RB.xray.hold(false); await new Promise((r) => setTimeout(r, 100));
        return { shown, hit, out, gone: ring.hidden, glass: RB.lessonGlass ? RB.lessonGlass.active() : true };
      }, kp);
      const tag = 'bài học ' + w + 'x' + h + (kp ? ' bàn phím' : '') + ': ';
      eq(r.shown, tag + 'ô phía sau không hiện'); eq(!r.shown || (!r.hit.length && !r.out), tag + 'ô đè ' + r.hit.join(' ') + (r.out ? ' ra ngoài màn' : ''));
      eq(r.gone && r.glass, tag + 'nhả nút: ô phải mất và kính trở lại');
    }
    await pg.browserContext().close();
  }
  await br.close(); errs.push(...perr);
  console.log('sáng thấp nhất so mặt trước tối nhất cùng màu: ' + Object.keys(worst).map((k) => k + ' ' + Math.round(worst[k] * 100) + '%').join(' · '));
}
main().catch((e) => { errs.push(String(e.stack || e)); }).then(() => { if (errs.length) { console.log(errs.length + ' lỗi\n' + errs.slice(0, 25).join('\n')); process.exit(1); }
  console.log('✓ check-xray-back đạt'); });
