/* ===== LÕI: tình huống từng lượt, độ thuyết phục theo sếp, chuỗi nhiều lượt, độ tin cậy, phép năm, điểm ===== */
const clamp = (a, b, x) => Math.max(a, Math.min(b, x));
/* tình huống (tâm trạng sếp, ngày, nhiễu) từ hạt giống; mỗi lượt một hạt riêng, vẫn xác định theo seed */
function genSit(seed, hol) {
  const R = mulberry32(seed), mood = Math.floor(R() * 3);
  let day = Math.floor(R() * 3);
  const soft = Math.floor(R() * CATS.length), noise = CATS.map(() => Math.floor(R() * 13) - 6);
  if (hol) day = -1;
  return { seed, mood, day, hol: hol || null, soft, noise };
}
const turnSit = (seed, t, hol) => genSit((seed + Math.imul(t, 0x9E3779B1)) >>> 0, hol);
const dayInfo = s => s.day < 0 ? { e: "🎊", vi: "Sắp tới " + s.hol[1], en: "Coming up: " + s.hol[2], b: 15 } : DAYS[s.day];
/* cấu hình ván: ván hôm nay / thách đấu = 1 sếp theo seed, 4 lượt; chơi thường = bảng LEVELS */
function dailyCfg(seed) {
  return { b: [BOSS_POOL[fnv("boss|" + seed) % BOSS_POOL.length]], turns: 4, need: 2, quota: 3, trust: 90, diff: -2, cue: 1 };
}
function newRun(seed, mode, ch, o) {
  o = o || {};
  const d = mode === "daily" || !!ch || !!o.d, lv = clamp(0, LV_MAX - 1, o.lv | 0), cfg = d ? dailyCfg(seed) : LEVELS[lv];
  const g = { seed, mode, ch: ch || null, dcfg: d, lv, cfg, fixed: !!o.fixed, turn: 0, trust: cfg.trust, pts: 0, used: [], hist: [], ps: [],
    run: 0, maxRun: 0, done: false, end: null, win: false, ci: -1, di: 0, mods: [], own: false,
    hol: mode === "daily" ? holidayNear(dayKey()) : null };
  if (o.p) restoreP(g, o.p);
  setTurn(g);
  return g;
}
function setTurn(g) { g.sit = turnSit(g.seed, g.turn, g.hol); g.boss = g.cfg.b[g.turn % g.cfg.b.length]; g.ci = -1; g.di = 0; g.mods = []; g.own = false; }
const leavesLeft = g => Math.max(0, g.cfg.quota - g.pts);
const lastKey = g => g.used.length ? g.used[g.used.length - 1] : null;
const keyOf = (ci, di, text) => ci + "." + (text != null ? "o" + (fnv(text.toLowerCase()) % 99991) : di);
/* tính độ thuyết phục (0..100) — xác định theo lựa chọn + tình huống + sếp; why = các "dấu hiệu" cho người chơi học */
function evalReq(g, ci, di, mods, text) {
  const c = CATS[ci], b = BOSSES[g.boss], sit = g.sit, why = [];
  let p = c.base + MOODS[sit.mood].b + dayInfo(sit).b + sit.noise[ci] + (sit.soft === ci ? 12 : 0) + (g.cfg.diff || 0);
  const tb = b.cat[ci]; p += tb;
  if (tb >= 14) why.push("tasteUp"); else if (tb <= -12) why.push("tasteDown");
  for (const id of mods) {
    const m = MODS.find(x => x.id === id), bm = b.mod[id] || 0;
    p += id === "proof" ? (c.proof ? 10 + bm : -10 - bm * .5) : m.b + bm;
    if (bm >= 10 || (id === "proof" && bm && c.proof)) why.push("modUp:" + id); else if (bm <= -10) why.push("modDown:" + id);
  }
  if (text != null) {
    const t = text.trim().toLowerCase();
    p += t.length >= 25 ? 5 : 0;
    if (/(ốm|sốt|bệnh|khám|con|bà|mẹ|bố|gia đình|giấy|cưới|tang|sick|doctor|family|kid|mom|dad)/.test(t)) p += 6;
    if (/(ngoài hành tinh|alien|ma|zombie|thần)/.test(t)) p -= 4;
    if (b.kw && b.kw.test(t)) { p += 10; why.push("tasteUp"); }
  } else p += [0, 2, -2, 1, -1, 2, 0][di % 7];
  p += Math.round((g.trust - 80) / 4);
  const key = keyOf(ci, di, text), lk = lastKey(g);
  if (g.used.includes(key)) { p -= 22 * b.reuse; why.push("reuseLine"); }
  else if (lk != null && parseInt(lk, 10) === ci) { p -= 10 * b.reuse; why.push("reuseCat"); }
  p = b.never ? 0 : clamp(5, 95, Math.round(p));
  const R = mulberry32((g.seed ^ fnv(g.turn + "|" + ci + "|" + di + "|" + mods.join() + "|" + (text || ""))) >>> 0), roll = Math.floor(R() * 100);
  const out = b.never ? "no" : roll < p ? "ok" : roll < p + 12 ? "half" : "no";
  return { p, roll, out, pick: Math.floor(R() * 3), why, key };
}
/* cập nhật ván sau một lượt; trả về lý do kết thúc ("fired" | "full" | "end") hoặc null nếu còn lượt */
function applyTurn(g, r) {
  g.ps.push(r.p); g.used.push(r.key); g.hist.push(r.out);
  if (r.out === "ok") { g.pts += 1; g.run++; g.maxRun = Math.max(g.maxRun, g.run); g.trust = Math.min(100, g.trust + 3); }
  else { g.run = 0; if (r.out === "half") { g.pts += .5; g.trust -= 6; } else g.trust -= 18; }
  if (r.why.includes("reuseLine")) g.trust -= 10;
  g.turn++;
  g.end = g.trust <= 0 ? "fired" : leavesLeft(g) <= 0 ? "full" : g.turn >= g.cfg.turns ? "end" : null;
  if (g.end) { g.win = g.trust > 0 && g.pts >= g.cfg.need && !BOSSES[g.cfg.b[0]].never; g.score = finalScore(g); }
  return g.end;
}
function finalScore(g) {
  const den = Math.min(g.cfg.turns, g.cfg.quota), avg = g.ps.length ? g.ps.reduce((a, b) => a + b, 0) / g.ps.length : 0;
  let s = .4 * avg + 60 * Math.min(1, g.pts / den);
  if (g.maxRun >= 2) s += (g.maxRun - 1) * 4;
  if (g.trust > 0) s += g.trust / 20;
  return clamp(0, 100, Math.round(s));
}
/* trạng thái nhỏ cho chơi hộ (NP.state): đủ để chơi tiếp đúng lượt đang dở */
const OC = { ok: "o", no: "n", half: "h" };
function snapP(g) {
  return { t: g.turn, tr: g.trust, pt: g.pts, u: g.used.slice(0, 8), h: g.hist.map(x => OC[x]).join(""), ps: g.ps, r: g.run, mr: g.maxRun };
}
function restoreP(g, p) {
  if (!p || typeof p !== "object") return;
  const n = (x, lo, hi, d) => Number.isFinite(+x) ? clamp(lo, hi, +x) : d;
  const t = n(p.t, 0, g.cfg.turns - 1, 0), h = String(p.h || "").slice(0, t).replace(/[^onh]/g, "");
  if (h.length !== t) return;
  g.turn = t; g.trust = n(p.tr, 1, 100, g.cfg.trust); g.pts = n(p.pt, 0, 12, 0);
  g.used = (Array.isArray(p.u) ? p.u : []).filter(k => /^[0-5]\.o?\d{1,5}$/.test(k)).slice(0, t);
  g.hist = h.split("").map(c => ({ o: "ok", n: "no", h: "half" })[c]);
  g.ps = (Array.isArray(p.ps) ? p.ps : []).slice(0, t).map(x => n(x, 0, 100, 0));
  while (g.used.length < t) g.used.push("0.0"); while (g.ps.length < t) g.ps.push(50);
  g.run = n(p.r, 0, 12, 0); g.maxRun = n(p.mr, 0, 12, 0);
}
