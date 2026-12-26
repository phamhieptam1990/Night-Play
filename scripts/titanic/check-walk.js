#!/usr/bin/env node
// Kiểm đi bộ mọi khu nội thất bằng chính tt-walk-core.js: nhảy độ cao, giật mắt, đứng khựng khi đẩy sát mép, vùng tới được, lên/xuống giữa tầng cao nhất và thấp nhất.
// "cũ" = cách tính trước (bỏ qua độ cao, chặn cả hai trục thì phanh chết). Thoát mã 1 nếu còn nhảy tầng hoặc đứt đường lên/xuống.
//   NODE_PATH=<puppeteer-core> node scripts/titanic/check-walk.js [--only=id,id]
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, '..', '..', 'landing'), ONLY = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const DT = 1 / 60, CELL = 0.15, JUMP = 0.45;

async function zoneRects() {                                                        // dựng từng khu trong Chrome để lấy đúng các hình chữ nhật đi được
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    if (u === '/titanic/h.html') { r.setHeader('content-type', 'text/html'); return r.end('<script type="importmap">{"imports":{"three":"../vu-tru/lib/three.module.min.js"}}</script>'); }
    fs.readFile(path.join(ROOT, path.normalize(u)), (e, b) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', /\.js$/.test(u) ? 'text/javascript' : 'application/octet-stream'); r.end(b); });
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const br = await require('puppeteer-core').launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  try {
    const pg = await br.newPage(); await pg.goto('http://127.0.0.1:' + srv.address().port + '/titanic/h.html');
    return await pg.evaluate(async (only) => {
      const T = await import('/vu-tru/lib/three.module.min.js'), zs = (await (await fetch('/titanic/data/zones.json')).json()).zones, R = {};
      for (const z of zs) {
        if (only.length && !only.includes(z.id)) continue;
        try { const m = await import('/titanic/js/tt-int-' + z.id + '.js'), r = m.build(T, { q: { mobile: true }, mobile: true, tod: 'day' }); R[z.id] = { rects: r.walk, spawn: r.spawn }; }
        catch (e) { R[z.id] = { err: e.message }; }
      }
      return R;
    }, ONLY);
  } finally { await br.close(); srv.close(); }
}

function oldStep(C, W, S, dt, tx, tz) {
  const k = 1 - Math.exp(-dt * 10); S.vx += (tx - S.vx) * k; S.vz += (tz - S.vz) * k;
  const nx = S.x + S.vx * dt, nz = S.z + S.vz * dt, x = S.x, z = S.z;
  if (C.fitsFlat(W, nx, nz)) { S.x = nx; S.z = nz; } else if (C.fitsFlat(W, nx, S.z)) { S.x = nx; S.vz = 0; } else if (C.fitsFlat(W, S.x, nz)) { S.z = nz; S.vx = 0; } else S.vx = S.vz = 0;
  const f = C.levelAt(W, S.x, S.z, S.floor, Infinity); if (f === f) S.floor = f;
  S.y += (S.floor - S.y) * Math.min(1, dt * 9);
  return Math.hypot(S.x - x, S.z - z);
}
// hai vị trí nối liền bằng đường đi ngắn (lưới 1,5 cm trong khung bao nới 12 cm, sàn đổi liên tục): không phải xuyên tường hay nhảy tầng
function linked(C, W, x, z, f, X, Z, F) {
  const G = 0.015, x0 = Math.min(x, X) - 0.12, z0 = Math.min(z, Z) - 0.12, nx = Math.ceil((Math.abs(X - x) + 0.24) / G), nz = Math.ceil((Math.abs(Z - z) + 0.24) / G);
  const tx = Math.round((X - x0) / G), tz = Math.round((Z - z0) / G), seen = new Set(), q = [[Math.round((x - x0) / G), Math.round((z - z0) / G), f]];
  while (q.length) {
    const [i, j, g] = q.pop();
    if (Math.abs(i - tx) < 2 && Math.abs(j - tz) < 2 && Math.abs(g - F) < 0.05) return true;
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1], [i + 3, j], [i - 3, j], [i, j + 3], [i, j - 3]]) {   // bước 3 ô: bỏ qua kẽ hở ≤ 3 cm giữa hai khối
      if (a < 0 || b < 0 || a > nx || b > nz) continue;
      const h = C.levelAt(W, x0 + a * G, z0 + b * G, g), k = a + ',' + b + ',' + h;
      if (h === h && !seen.has(k)) { seen.add(k); q.push([a, b, h]); }
    }
  }
  return false;
}
function walkRandom(C, W, spawn, old) {                                             // 20 lượt x 60 s đẩy cần hết cỡ, đổi hướng ngẫu nhiên, 60 khung/giây
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out = { jumps: 0, dy: 0, edge: 0, stuck: 0 };
  for (let run = 0; run < 20; run++) {
    const S = { vx: 0, vz: 0 }; C.place(W, S, spawn.x, spawn.z, spawn.y || 0);
    let yaw = rnd() * 6.283, sp = C.SPEED, hold = 0, warm = 0;
    for (let i = 0; i < 3600; i++) {
      if (--hold <= 0) { yaw += (rnd() - 0.5) * 3.5; sp = old ? C.SPEED * (rnd() < 0.3 ? 1.7 : 1) : [2.5, 4.5, 7, 8.5][(rnd() * 4) | 0]; hold = 60 + rnd() * 120; warm = 30; }
      const tx = Math.cos(yaw) * sp, tz = Math.sin(yaw) * sp, f = S.floor, y = S.y, x = S.x, z = S.z;
      let moved;
      if (old) moved = oldStep(C, W, S, DT, tx, tz); else { moved = C.stepWalk(W, S, DT, tx, tz); C.followY(W, S, DT, false); }
      if (Math.abs(S.floor - f) > JUMP && (old || !linked(C, W, x, z, f, S.x, S.z, S.floor))) out.jumps++;
      out.dy = Math.max(out.dy, Math.abs(S.y - y));
      const open = (o) => { const x = S.x + Math.cos(yaw + o) * 0.1 * Math.cos(o), z = S.z + Math.sin(yaw + o) * 0.1 * Math.cos(o); return old ? C.fitsFlat(W, x, z) : !Number.isNaN(C.fitsAt(W, x, z, S.floor)); };
      if (--warm < 0 && !open(0)) { out.edge++; if (moved < 0.1 * sp * DT && [-1.2, -0.8, -0.4, 0.4, 0.8, 1.2].some(open)) out.stuck++; }
      if (moved < 0.1 * sp * DT && hold > 20) hold = 20;
    }
  }
  return out;
}
function flood(C, W, seed, old) {                                                   // loang lưới theo trạng thái (ô, tầng)
  const key = (i, j, f) => ((i + 5000) * 10000 + (j + 5000)) * 1000 + Math.round(f * 20), seen = new Map(), q = [[0, 0, seed.floor]];
  seen.set(key(0, 0, seed.floor), [0, 0, seed.floor]);
  while (q.length) {
    const [i, j, f] = q.pop();
    for (let d = 0; d < 4; d++) {
      const a = i + [1, -1, 0, 0][d], b = j + [0, 0, 1, -1][d], x = seed.x + a * CELL, z = seed.z + b * CELL;
      const g = old ? (C.fitsFlat(W, x, z) ? C.levelAt(W, x, z, f, Infinity) : NaN) : C.fitsAt(W, x, z, f);
      if (g !== g) continue;
      const k = key(a, b, g); if (seen.has(k)) continue;
      const s = [a, b, g]; seen.set(k, s); q.push(s);
    }
  }
  return [...seen.values()];
}
function reach(C, W, spawn) {
  const S = {}; C.place(W, S, spawn.x, spawn.z, spawn.y || 0);
  const now = flood(C, W, S, false), was = flood(C, W, S, true);
  const cells = (a) => new Set(a.map((s) => s[0] + ',' + s[1])), at = new Map();
  for (const [i, j, f] of now) { const k = i + ',' + j; (at.get(k) || at.set(k, []).get(k)).push(f); }
  const lost = [...cells(was)].filter((k) => !at.has(k)).length, lostLv = was.filter(([i, j, f]) => !(at.get(i + ',' + j) || []).some((g) => Math.abs(g - f) <= JUMP)).length;
  const ys = W.rs.map((r) => r.y), lo = Math.min(...ys), hi = Math.max(...ys);
  const minOf = (a) => a.reduce((m, s) => (s[2] < m[2] ? s : m)), maxOf = (a) => a.reduce((m, s) => (s[2] > m[2] ? s : m));
  const seedOf = ([i, j, f]) => ({ x: S.x + i * CELL, z: S.z + j * CELL, floor: f }), top = maxOf(now), bot = minOf(now);
  const down = minOf(flood(C, W, seedOf(top), false))[2], up = maxOf(flood(C, W, seedOf(bot), false))[2];
  const m2 = (n) => +(n * CELL * CELL).toFixed(1);
  return { lo, hi, got: [bot[2], top[2]], full: down - lo < 0.05 && hi - up < 0.05, before: m2(cells(was).size), after: m2(at.size), lost: m2(lost), lostLv: m2(lostLv) };
}

function steering(C, St, W, spawn) {                                             // lái một ngón: đi thẳng không lạng; cần lệch đi vòng; đâm tường/mép răng cưa không lắc
  const run = (sx, sy, sec, yaw0, warm = 0) => {
    const S = { vx: 0, vz: 0, pitch: 0 }; C.place(W, S, spawn.x, spawn.z, spawn.y || 0); S.yaw = yaw0;
    let turned = 0, flips = 0, last = 0, far = 0, path = 0; const x0 = S.x, z0 = S.z;
    for (let i = 0; i < sec / DT; i++) {
      const y = S.yaw; path += St.steer(W, S, { sx, sy, turn: 0, fwd: 0, side: 0, drag: false }, DT, false);
      const d = S.yaw - y, sg = Math.abs(d) > 0.002 ? Math.sign(d) : 0;
      if (i >= warm) turned += Math.abs(d);
      if (sg) { if (last && sg !== last) flips++; last = sg; }
      far = Math.max(far, Math.hypot(S.x - x0, S.z - z0));
    }
    return { turned, flips, far, path };
  };
  const probe = {}; C.place(W, probe, spawn.x, spawn.z, spawn.y || 0);
  const free = (yaw) => { let d = 0; while (d < 14 && !Number.isNaN(C.fitsAt(W, probe.x + Math.cos(yaw) * d, probe.z + Math.sin(yaw) * d, probe.floor))) d += 0.1; return d; };
  const yaws = [...Array(16)].map((_, k) => (k * Math.PI) / 8), best = yaws.reduce((a, b) => (free(b) > free(a) ? b : a));
  const straightSec = Math.min(5, Math.max(0, free(best) - 0.4) / St.LEVELS[1]), straight = run(0, 1, straightSec, best).turned * 57.3;
  let flips = 0, path = 0, arc = 0;
  for (const yaw of yaws) { const p = run(0, 1, 12, yaw); flips = Math.max(flips, p.flips); path += p.path / 16; }
  const c = run(0.55, 0.83, 30, best); arc = c.turned;
  return { straight, straightSec, flips, path, arc: arc / (2 * Math.PI), far: c.far };
}

function levels(C, St, W, spawn) {                                               // ba mức + chạy, khung 1/60 và 0,1 s: nhảy tầng, xuyên tường, mắt trễ, hãm
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, out = { jumps: 0, wall: 0, lag: 0, top: 0 };
  for (let level = 0; level < 3; level++) for (const dt of [DT, 0.1]) for (let run = 0; run < 4; run++) {
    const S = { vx: 0, vz: 0, pitch: 0 }; C.place(W, S, spawn.x, spawn.z, spawn.y || 0); S.yaw = rnd() * 6.283;
    let hold = 0;
    for (let i = 0; i < 60 / dt; i++) {
      if (--hold <= 0) { S.yaw += (rnd() - 0.5) * 3.5; hold = (1 + rnd() * 2) / dt; }
      const x = S.x, z = S.z; let f = S.floor;
      const moved = St.steer(W, S, { sx: 0, sy: 1, turn: 0, fwd: 0, side: 0, drag: false }, dt, false, level, run % 2 === 1);
      if (dt === DT && Math.abs(S.floor - f) > JUMP && !linked(C, W, x, z, f, S.x, S.z, S.floor)) out.jumps++;
      if (!linked(C, W, x, z, f, S.x, S.z, S.floor)) { out.wall++; if (process.env.DBG) console.log('WALL', level, dt, x.toFixed(3), z.toFixed(3), f, '->', S.x.toFixed(3), S.z.toFixed(3), S.floor); }
      if (dt === DT) { const lag = Math.abs(S.y - C.eyeFloor(W, S)); if (process.env.DBG && lag > 0.15) console.log('LAG', level, run % 2, S.x.toFixed(2), S.z.toFixed(2), f, '->', S.floor, lag.toFixed(3), (moved / dt).toFixed(1)); out.lag = Math.max(out.lag, lag); out.top = Math.max(out.top, moved / dt); }
    }
  }
  return out;
}

(async () => {
  const St = await import(pathToFileURL(path.join(ROOT, 'titanic', 'js', 'tt-walk-steer.js')).href);
  const C = await import(pathToFileURL(path.join(ROOT, 'titanic', 'js', 'tt-walk-core.js')).href), Z = await zoneRects(), bad = [], steer = [], fast = [];
  console.log('khu | tầng | nhảy cũ>mới | giật y/khung (cm) cũ>mới | kẹt dù còn lối (% khung sát mép) cũ>mới | m2 cũ>mới (mất mặt bằng, mất theo tầng) | cao-thấp');
  for (const [id, z] of Object.entries(Z)) {
    if (z.err) { bad.push(id + ' lỗi dựng: ' + z.err); continue; }
    if (!z.rects.length) continue;
    const W = C.makeWorld(z.rects), a = walkRandom(C, W, z.spawn, true), b = walkRandom(C, W, z.spawn, false), r = reach(C, W, z.spawn), pc = (o) => ((100 * o.stuck) / (o.edge || 1)).toFixed(0);
    const multi = r.hi - r.lo > JUMP;
    console.log([id, multi ? r.lo.toFixed(1) + '..' + r.hi.toFixed(1) : '1', a.jumps + '>' + b.jumps, (a.dy * 100).toFixed(1) + '>' + (b.dy * 100).toFixed(1), pc(a) + '>' + pc(b),
      r.before + '>' + r.after + ' (' + r.lost + ', ' + r.lostLv + ')', multi ? (r.full ? 'đủ' : 'ĐỨT ' + r.got.map((v) => v.toFixed(2)).join('..')) : '-'].join(' | '));
    const g = steering(C, St, W, z.spawn);
    steer.push([id, g.straight.toFixed(2) + ' (' + g.straightSec.toFixed(1) + ' s)', g.flips, g.path.toFixed(1), g.arc.toFixed(1), g.far.toFixed(1)].join(' | '));
    if (g.straight > 1) bad.push(id + ' đi thẳng lệch ' + g.straight.toFixed(1) + ' độ');
    if (g.flips > 6) bad.push(id + ' lắc khi đâm tường (' + g.flips + ' lần đổi chiều)');
    const v = levels(C, St, W, z.spawn);
    fast.push([id, v.jumps, v.wall, (v.lag * 100).toFixed(1), v.top.toFixed(1)].join(' | '));
    if (v.jumps || v.wall) bad.push(id + ' ba mức: nhảy ' + v.jumps + ', xuyên ' + v.wall);
    if (v.lag > 0.15) bad.push(id + ' mắt trễ ' + (v.lag * 100).toFixed(0) + ' cm');
    if (b.jumps) bad.push(id + ' còn nhảy ' + b.jumps);
    if (multi && !r.full) bad.push(id + ' không đi hết tầng');
  }
  console.log('\nlái một ngón | đi thẳng lệch độ | đổi chiều quay (12 s, tệ nhất) | quãng đi TB khi chỉ giữ tới (m) | vòng quay khi cần lệch 30 s | xa điểm đầu (m)\n' + steer.join('\n'));
  console.log('\nba mức + chạy | nhảy tầng | xuyên tường | mắt trễ tối đa (cm) | tốc độ đạt (m/s)\n' + fast.join('\n'));
  const R = { x: -60, z: -5, x1: 60, z1: 5 }, W = C.makeWorld([{ x0: R.x, z0: R.z, x1: R.x1, z1: R.z1, y: 0 }]), acc = [];
  for (let level = 0; level < 3; level++) {                                        // sân trống: thời gian đạt 90% tốc độ và thời gian/quãng dừng
    const S = { vx: 0, vz: 0, pitch: 0 }, inp = { sx: 0, sy: 1, turn: 0, fwd: 0, side: 0, drag: false }; C.place(W, S, -55, 0, 0); S.yaw = 0;
    let up = 0, down = 0;
    while (Math.hypot(S.vx, S.vz) < 0.9 * St.LEVELS[level] && up < 2) { St.steer(W, S, inp, DT, false, level); up += DT; }
    for (let i = 0; i < 60; i++) St.steer(W, S, inp, DT, false, level);
    const x = S.x; inp.sy = 0;
    while (Math.hypot(S.vx, S.vz) > 0 && down < 2) { St.steer(W, S, inp, DT, false, level); down += DT; }
    acc.push(St.LEVELS[level] + ' m/s: 90% sau ' + up.toFixed(2) + ' s, dừng sau ' + down.toFixed(2) + ' s (' + (S.x - x).toFixed(2) + ' m)');
  }
  console.log(acc.join('; '));
  console.log(bad.length ? 'CHƯA ĐẠT: ' + bad.join('; ') : '✓ tất cả đạt');
  process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
