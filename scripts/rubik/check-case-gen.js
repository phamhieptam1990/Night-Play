// Kiểm bộ sinh thế luyện (rb-case-gen.js) và bộ dẫn nước (rb-practice-guide.js): node scripts/rubik/check-case-gen.js [số-thế/bước] (mặc định 1000; 2 worker)
// Mỗi thế: khối hợp lệ, hướng cầm đúng, chưa xong sẵn, tầng dưới nguyên, RB.lbl giải được, dưới 50 ms/thế; cùng seed = cùng thế.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const path = require('path'), R = path.join(__dirname, '../../landing/rubik/js/');
const S = require(R + 'rb-state.js'), L = require(R + 'rb-lbl.js'), C = require(R + 'rb-case-gen.js'), P = require(R + 'rb-practice-guide.js'), V = require(R + 'rb-validate.js');
const TOTAL = +process.argv[2] || 1000;

function valid(st) {   // hợp lệ = đúng 26 mảnh thật + giải được về mặt toán: kiểm bằng bộ kiểm của tab Giải nếu có, không thì đếm mảnh
  if (typeof V.validate === 'function') { const r = V.validate(st); return !!(r && r.ok); }
  const cols = (s) => S.CUBIES.filter((c) => c.type !== 'center').map((c) => c.facelets.map((i) => s[i]).sort().join('')).sort().join();
  return cols(st) === cols(S.SOLVED);
}
function run(k, from, to) {
  const errs = [], kinds = {}, sigs = new Set(); let ms = 0, max = 0, moves = 0, miss = 0, longest = 0;
  const eq = (c, m) => { if (!c && errs.length < 5) errs.push('bước ' + k + ': ' + m); };
  for (let n = from; n < to; n++) {
    const sp = C.spec(k, n % 4, n % 3, n % 5), seed = (n + 1) * 7919 + k, t = process.hrtime.bigint();
    const c = C.make(k, { seed, left: sp.left, kind: sp.kind });
    const dt = Number(process.hrtime.bigint() - t) / 1e6; ms += dt; max = Math.max(max, dt);
    if (!c) { eq(false, 'không sinh được seed ' + seed); continue; }
    kinds[c.kind] = (kinds[c.kind] || 0) + 1; sigs.add(c.sig); if (c.kind !== sp.kind) miss++;
    const st = c.state;
    eq(st.length === 54 && valid(st), 'khối không hợp lệ ' + seed);
    eq(st[4] === 'D' && st[31] === 'U' && st[22] === 'F', 'sai hướng cầm ' + seed);
    eq(L.stage(st) === k - 1, 'phải đang ở đúng bước ' + k + ', thấy stage ' + L.stage(st) + ' seed ' + seed);
    eq(c.solution && c.solution.length > 0 && L.stage(S.applySeq(st, c.solution)) >= k, 'lbl không giải được ' + seed);
    moves += c.solution.length; longest = Math.max(longest, c.solution.length);
    if (n % 97 === 0) eq(C.make(k, { seed, left: sp.left, kind: sp.kind }).state === st, 'cùng seed khác thế ' + seed);
    // đi theo bộ dẫn từng nước phải tới đích, không lặp vô tận; không được báo lạc giữa công thức
    if (n % 4 === 0) {
      let g = P.create(st, k), cur = st, off = 0, i = 0, nx;
      while (L.stage(cur) < k && i++ < 200 && (nx = g.next())) {
        cur = S.applyMove(cur, nx.move); g.feed(cur, nx.move);
        off = P.lowerOk(cur, k) ? 0 : off + 1; eq(off <= P.LIMIT[k], 'báo nhầm lạc giữa công thức (' + off + ' nước) seed ' + seed);
      }
      eq(L.stage(cur) >= k, 'theo mũi tên không tới đích ' + seed);
    }
    // làm sai một nước: bộ dẫn đưa về (xoay lại) hoặc tính lại, vẫn tới đích
    if (n % 25 === 0) {
      let g = P.create(st, k), cur = S.applyMove(st, 'R'), i = 0, nx;
      g.feed(cur, 'R'); if (n % 50 === 0) ['F', 'U', 'L'].forEach((m) => { cur = S.applyMove(cur, m); g.feed(cur, m); });
      while (L.stage(cur) < k && i++ < 400) { nx = g.next(); if (!nx) { g = P.create(cur, k); continue; } cur = S.applyMove(cur, nx.move); g.feed(cur, nx.move); }
      eq(L.stage(cur) >= k, 'sai một nước rồi không về được ' + seed);
    }
  }
  return { k, errs, kinds, sigs: Array.from(sigs), ms, max, moves, miss, longest, n: to - from };
}

if (!isMainThread) { parentPort.on('message', (j) => parentPort.postMessage(j.map((x) => run(x, 0, workerData.total)))); }
else {
  const t0 = Date.now(), jobs = [[1, 3, 5, 7], [2, 4, 6]];
  Promise.all(jobs.map((j) => new Promise((res, rej) => {
    const w = new Worker(__filename, { workerData: { total: TOTAL } });
    w.on('message', (m) => { res(m); w.terminate(); }); w.on('error', rej); w.postMessage(j);
  }))).then((all) => {
    const rs = all.flat().sort((a, b) => a.k - b.k), errs = [];
    rs.forEach((r) => {
      errs.push(...r.errs);
      if (r.max >= 50) errs.push('bước ' + r.k + ': thế chậm nhất ' + r.max.toFixed(1) + ' ms (phải < 50)');
      if (r.miss > 0) errs.push('bước ' + r.k + ': ' + r.miss + ' thế sai loại yêu cầu');
      console.log('bước ' + r.k + ': ' + r.n + ' thế · tb ' + (r.ms / r.n).toFixed(1) + ' ms, max ' + r.max.toFixed(1) + ' ms · ' + r.sigs.length + ' hình khác nhau · nước tb ' +
        (r.moves / r.n).toFixed(1) + ', max ' + r.longest + ' · sai loại ' + r.miss + ' · ' + JSON.stringify(r.kinds));
    });
    console.log('(' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)');
    if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
    console.log('✓ check-case-gen đạt');
  });
}
