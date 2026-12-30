/* rb-journey.js - lõi "lý do quay lại" (đợt B): ngày luyện + chuỗi có ngày nghỉ, khối của em, chọn việc cho buổi 3 phút. UMD (Node + trang).
 * Lưu máy: 'rb-journey-v1' = { mine:{seed,scr,seen}, ses:{items,i,rec,now,hist}|null, n (số buổi đã xong), first:{...} }, 'rb-days' (dùng chung với huy hiệu) + 'rb-day-at' {ngày: ms}.
 * RB.journey = { dayKey(date), dayNum(key), streak(days, today, at), touch(now), current(now), read(), patch(obj), mine(), newMine(seed), learned(prog), floor(prog),
 *   mineState(mine, floor), plan({prog, tops, due, n}) -> [việc] }. */
(function (root, factory) {
  var nd = typeof module === 'object' && module.exports;
  var api = factory(nd ? require('./rb-state.js') : root.RB.state, nd ? require('./rb-case-gen.js') : root.RB.caseGen, nd ? require('./rb-stats.js') : root.RB.stats);
  if (nd) module.exports = api; else { root.RB = root.RB || {}; root.RB.journey = api; }
})(typeof self !== 'undefined' ? self : this, function (S, C, T) {
  var KEY = 'rb-journey-v1', KD = 'rb-days', KA = 'rb-day-at', CORE = [1, 2, 3, 4, 5, 6, 7], SHIFT = 36 * 36e5;
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }   // ngày ĐỊA PHƯƠNG
  function dayNum(k) { var p = k.split('-'); return Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5); }   // đếm ngày không dính giờ mùa hè
  var week = function (n) { return Math.floor((n + 3) / 7); };   // tuần bắt đầu Thứ Hai

  /* Chuỗi = số ngày có luyện, đi lùi từ hôm nay. Mỗi tuần được lỡ 1 ngày. Hôm nay chưa luyện thì chưa tính là lỡ. Đổi múi giờ làm nhảy ngày
   * (hai lần luyện cách nhau thật <= 36 giờ) thì không coi là lỡ; ngày đã ghi nằm "sau hôm nay" (bay về phía tây) thì lấy ngày đó làm hôm nay. */
  function streak(days, today, at) {
    var has = {}, nums = [], used = {}, n = 0, cur, t = dayNum(today), i, prev, next;
    (days || []).forEach(function (k) { var x = /^\d{4}-\d\d-\d\d$/.test(k) ? dayNum(k) : NaN; if (x <= t + 2 && !has[x]) { has[x] = k; nums.push(x); } });
    if (!nums.length) return { n: 0, today: false, rest: false };
    nums.sort(function (a, b) { return a - b; });
    if (nums[nums.length - 1] > t) t = nums[nums.length - 1];
    var done = !!has[t]; cur = done ? t : t - 1;
    while (cur >= nums[0]) {
      if (has[cur]) { n++; cur--; continue; }
      prev = null; next = null;
      for (i = 0; i < nums.length; i++) { if (nums[i] < cur) prev = nums[i]; else if (nums[i] > cur) { next = nums[i]; break; } }
      if (prev != null && next != null && at && at[has[prev]] && at[has[next]] && at[has[next]] - at[has[prev]] <= SHIFT) { cur = prev; continue; }
      if (prev == null || used[week(cur)]) break;
      used[week(cur)] = 1; cur--;
    }
    return { n: n, today: done, rest: !!used[week(t)] };
  }
  function touch(now) {
    now = now || new Date(); var k = dayKey(now), a = jget(KD, []), at = jget(KA, {});
    if (!Array.isArray(a)) a = [];
    if (a.indexOf(k) < 0) { a.push(k); jset(KD, a.slice(-400)); }
    at[k] = now.getTime(); var keys = Object.keys(at).sort(); while (keys.length > 60) delete at[keys.shift()];
    jset(KA, at); return k;
  }
  function current(now) { var a = jget(KD, []); return streak(Array.isArray(a) ? a : [], dayKey(now), jget(KA, {})); }

  function read() { return jget(KEY, {}); }
  function patch(o) { var d = read(); Object.keys(o).forEach(function (k) { if (o[k] == null) delete d[k]; else d[k] = o[k]; }); jset(KEY, d); return d; }
  function newMine(seed) {
    seed = seed == null ? Math.floor(Math.random() * 4294967296) : seed >>> 0;
    var scr = ['z2'].concat(T.scramble(20, C.rng(seed))).join(' ');   // z2: trắng ở đáy, xanh lá phía trước như khoá học
    var m = { seed: seed, scr: scr, seen: 0 }; patch({ mine: m }); return m;
  }
  function mine() { var m = read().mine; return m && typeof m.scr === 'string' && /^z2( [URFDLB]['2]?)+$/.test(m.scr) ? m : newMine(); }
  var learned = function (prog) { return CORE.filter(function (k) { return prog[k] === 2; }); };
  function floor(prog) { var f = 0; while (f < 7 && prog[f + 1] === 2) f++; return f; }   // khối đẹp dần từ đáy: chỉ tính các tầng liền nhau
  function mineState(m, k) {
    var st = S.applySeq(S.SOLVED, m.scr), mv = k > 0 ? C.solve(st, k) : null;
    return mv ? S.applySeq(st, mv) : st;
  }
  /* Buổi 3 phút: ôn cũ + một nhịp mới + thử thách nhỏ. Luôn đủ việc, kể cả người mới tinh và người đã xong hết. */
  function plan(o) {
    var prog = o.prog || {}, tops = o.tops || {}, n = o.n || 0, know = learned(prog), due = (o.due || []).filter(function (k) { return know.indexOf(k) >= 0; });
    var at = function (a, i) { return a[((i % a.length) + a.length) % a.length]; };
    var next = CORE.filter(function (k) { return prog[k] !== 2; })[0] || CORE.filter(function (k) { return (tops[k] || 0) < 4; })[0] || null;
    var out = [], first = due.length ? due[0] : know.length ? at(know, n) : null;
    if (first) out.push({ t: 'case', k: first, b: 2, why: 'review' });
    else out.push(prog[0] === 2 ? { t: 'undo', n: 1 } : { t: 'lesson', id: 0 });
    if (next) out.push({ t: 'beat', id: next });
    else out.push({ t: 'case', k: at(know.filter(function (k) { return k !== first; }), n + 2), b: 2, why: 'review' });
    if (know.length && n % 2) out.push({ t: 'case', k: at(know, n + 3), b: 3, why: 'challenge' });
    else out.push({ t: 'undo', n: 2 + Math.min(2, Math.floor(know.length / 3)) });
    return out;
  }
  return { dayKey: dayKey, dayNum: dayNum, streak: streak, touch: touch, current: current, read: read, patch: patch, mine: mine, newMine: newMine, learned: learned,
    floor: floor, mineState: mineState, plan: plan, CORE: CORE };
});
