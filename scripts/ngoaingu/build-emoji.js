/* Sinh data/emoji/words.json + chép SVG Twemoji được dùng vào assets/emoji/ (lớp hình DỰ PHÒNG cho từ chưa có ảnh thật).
   Dùng: TW=<thư mục chứa node_modules có @twemoji/svg + emojibase-data> node scripts/ngoaingu/build-emoji.js [--sheet=out.json]
   Nguồn từ: data/vocab/en-cefr (A1–C2), topics.json, ielts-topics (từ đơn). Khớp chặt; loại tay: emoji-exclude.json; trừu tượng ghép tay: emoji-abstract.json. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../landing/ngoaingu');
const TW = process.env.TW || '/private/tmp/claude-501/s/494463761824/scratchpad/tw';
const SVG = path.join(TW, 'node_modules/@twemoji/svg');
const emo = require(path.join(TW, 'node_modules/emojibase-data/en/data.json'));
const rd = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const keep = new Set(rd(path.join(__dirname, 'emoji-keep.json')));   // từ được duyệt cho khớp qua tag/last (mức thô, cần duyệt tay)
const excl = rd(path.join(__dirname, 'emoji-exclude.json'));     // {words:[...], pairs:["w=code"...]}
const concrete = rd(path.join(__dirname, 'emoji-concrete.json')); // {từ:"emoji"} cụ thể ghép tay
const abstract = rd(path.join(__dirname, 'emoji-abstract.json')); // {word:"emoji emoji"}
const images = rd(path.join(ROOT, 'data/images.json'));
const SKIP_POS = new Set(['det', 'prep', 'conj', 'infinitive-to', 'pron', 'modal auxiliary', 'num', 'intj', 'aux']);
const OK_GROUPS = new Set([0, 1, 3, 4, 5, 6, 7]);

// 1) tập từ
const words = new Map(); // w -> Set(pos)
const add = (w, pos) => {
  w = String(w || '').toLowerCase().trim();
  if (!/^[a-z]+$/.test(w) || w.length < 3) return;
  (words.get(w) || words.set(w, new Set()).get(w)).add(pos || 'noun');
};
const cefr = new Set();
const dirC = path.join(ROOT, 'data/vocab/en-cefr');
for (const f of fs.readdirSync(dirC).filter((f) => /^[abc]\d-\d+\.json$/.test(f))) {
  for (const x of rd(path.join(dirC, f))) { cefr.add(x.w.toLowerCase()); add(x.w, x.pos); }
}
for (const t of rd(path.join(ROOT, 'data/vocab/topics.json')).topics) for (const a of t.words.en || []) add(a[0], a[1]);
const dirI = path.join(ROOT, 'data/vocab/ielts-topics');
for (const f of fs.readdirSync(dirI)) { const j = rd(path.join(dirI, f)); for (const x of j.words || []) if (x.kind !== 'collocation') add(x.w, x.pos); }

// 2) chỉ mục emoji
const hex = (e) => e.hexcode.toLowerCase().split('-');
const fileFor = (e) => {
  const h = hex(e);
  const c = [h.join('-'), h.filter((x) => x !== 'fe0f').join('-')];
  return c.find((n) => fs.existsSync(path.join(SVG, n + '.svg')));
};
const list = emo.filter((e) => e.type === 1 && OK_GROUPS.has(e.group) && e.version <= 15 && !e.skins && !/^(flag|regional|keycap)/.test(e.label)).map((e) => ({ e, code: fileFor(e) })).filter((x) => x.code);
const byLabel = new Map(), byTag = new Map(), byLast = new Map();
for (const o of list) {
  const l = o.e.label.toLowerCase();
  (byLabel.get(l) || byLabel.set(l, []).get(l)).push(o);
  const last = l.split(' ').pop();
  if (l.includes(' ')) (byLast.get(last) || byLast.set(last, []).get(last)).push(o);
  for (const t of o.e.tags || []) (byTag.get(t.toLowerCase()) || byTag.set(t.toLowerCase(), []).get(t.toLowerCase())).push(o);
}
const stem = (w) => (w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
function match(w, pos) {
  const forms = [w]; const s = stem(w); if (s !== w) forms.push(s);
  const noun = pos.has('noun');
  for (const f of forms) {
    const a = byLabel.get(f); if (a) return { o: a[0], how: 'label' };
    const a2 = byLabel.get(f + ' face'); if (a2 && noun) return { o: a2[0], how: 'face' };
  }
  if (!noun || !keep.has(w)) return null;
  for (const f of forms) {
    const a = byLast.get(f); if (a && a.length === 1) return { o: a[0], how: 'last' };
    const b = byTag.get(f); if (b && b.length === 1) return { o: b[0], how: 'tag' };
  }
  return null;
}

// 3) ghép
const out = {}, meta = {};
const ex = new Set(excl.words || []);
const exPair = new Set(excl.pairs || []);
let nc = 0, na = 0;
for (const [w, pos] of words) {
  if (images[w] && images[w].f) continue;
  if (ex.has(w) || [...pos].every((p) => SKIP_POS.has(p))) continue;
  const m = match(w, pos);
  if (!m || exPair.has(w + '=' + m.o.code)) continue;
  out[w] = { e: m.o.code }; meta[w] = { how: m.how, label: m.o.e.label, ch: m.o.e.emoji }; nc++;
}
const chars = (s) => [...String(s).matchAll(/\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}️?)*/gu)].map((x) => x[0]);
const codeOf = (ch) => {
  const h = [...ch].map((c) => c.codePointAt(0).toString(16));
  const c = [h.join('-'), h.filter((x) => x !== 'fe0f').join('-')];
  return c.find((n) => fs.existsSync(path.join(SVG, n + '.svg')));
};
for (const [isAbs, tbl] of [[0, concrete], [1, abstract]]) for (const [w, s] of Object.entries(tbl)) {
  if (!/^[a-z]+$/.test(w) || (images[w] && images[w].f) || ex.has(w)) continue;
  const codes = chars(s).map(codeOf).filter(Boolean);
  if (!codes.length) { console.warn('abstract thiếu SVG:', w, s); continue; }
  out[w] = isAbs ? { e: codes.slice(0, 2).join(','), abs: 1 } : { e: codes[0] }; meta[w] = { how: isAbs ? 'abs' : 'man', label: '', ch: chars(s).join('') };
}
// 4) ghi
const used = new Set(Object.values(out).flatMap((v) => v.e.split(',')));
fs.mkdirSync(path.join(ROOT, 'data/emoji'), { recursive: true });
fs.rmSync(path.join(ROOT, 'assets/emoji'), { recursive: true, force: true });
fs.mkdirSync(path.join(ROOT, 'assets/emoji'), { recursive: true });
for (const c of used) fs.copyFileSync(path.join(SVG, c + '.svg'), path.join(ROOT, 'assets/emoji', c + '.svg'));
const sorted = Object.fromEntries(Object.keys(out).sort().map((k) => [k, out[k]]));
fs.writeFileSync(path.join(ROOT, 'data/emoji/words.json'), JSON.stringify(sorted));
const sh = process.argv.find((a) => a.startsWith('--sheet='));
if (sh) fs.writeFileSync(sh.slice(8), JSON.stringify(Object.keys(sorted).map((k) => ({ w: k, ...sorted[k], ...meta[k] }))));
const inC = (abs) => Object.keys(sorted).filter((w) => cefr.has(w) && !!sorted[w].abs === abs).length;
console.log(`cụ thể ${Object.values(sorted).filter((v) => !v.abs).length} (CEFR ${inC(false)}), trừu tượng ${Object.values(sorted).filter((v) => v.abs).length} (CEFR ${inC(true)}), SVG ${used.size}; CEFR ${cefr.size}`);
