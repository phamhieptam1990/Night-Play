// Hộ chiếu vũ trụ: lưu dấu (localStorage "vt-passport") + nghe sự kiện cảnh để ghi dấu.
// API cho agent khác: window.vtPassport.stamp(kind, id, meta) với kind = 'body' | 'country' | 'mly' | 'place' | 'event'
//   body: id thiên thể ('sao-hoa') · country: ISO3 ('VNM') · mly: id ảnh Mapillary, meta {ll:[lon,lat], iso} · place: 'halong'
//   event (hiện tượng, W6): id tự đặt ('nhat-thuc-2026'), meta {name:{vi,en}} . Trả {first, badges:[id huy hiệu mới]}.
// Phát window 'vt:passport-stamp' {kind, id, first, badges}. Đọc: has(kind,id) / get / list(kind) / count(kind) / progress() / badges().
import { BADGES, BODY_IDS, CONTINENTS, evalBadge } from './vt-passport-badges.js';
import { loadCountries } from './vt-countries-data.js';

const KEY = 'vt-passport', MAX_MLY = 120;
function load() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.stamps) return o; } catch (e) { /* hỏng */ } return { v: 1, name: '', stamps: {}, badges: {} }; }
let st = load(); const subs = [];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* riêng tư */ } };
const key = (k, i) => k + ':' + i;
const P = {
  has: (k, i) => !!st.stamps[key(k, i)], get: (k, i) => st.stamps[key(k, i)] || null,
  list: (k) => Object.values(st.stamps).filter((s) => s.k === k).sort((a, b) => a.t - b.t),
  count: (k) => Object.values(st.stamps).filter((s) => s.k === k).length, total: () => Object.keys(st.stamps).length,
  conts: () => [...new Set(P.list('country').map((s) => s.m && s.m.cont).filter((c) => CONTINENTS.includes(c)))]
};
export const passport = {
  ...P,
  get name() { return st.name || ''; }, setName(n) { st.name = String(n || '').slice(0, 28); save(); },
  onChange: (fn) => subs.push(fn),
  progress: (landingN = 23) => ({ bodies: [BODY_IDS.filter((i) => P.has('body', i)).length, BODY_IDS.length], countries: [P.count('country'), Math.max(landingN, P.count('country'))], continents: [P.conts().length, 6] }),
  badges: () => BADGES.map((b) => ({ ...b, ...evalBadge(b, P), at: st.badges[b.id] || 0 })),
  stamp(kind, id, meta) {
    if (!kind || !id) return null;
    const k = key(kind, id), old = st.stamps[k], now = Date.now();
    if (old) { old.n = (old.n || 1) + 1; old.l = now; save(); return { first: false, badges: [] }; }
    st.stamps[k] = { k: kind, i: id, t: now, l: now, n: 1, m: meta || undefined };
    if (kind === 'mly' && P.count('mly') > MAX_MLY) { const o = P.list('mly')[0]; delete st.stamps[key('mly', o.i)]; }
    const fresh = []; for (const b of BADGES) if (!st.badges[b.id] && evalBadge(b, P).done) { st.badges[b.id] = now; fresh.push(b.id); }
    save(); const d = { kind, id, first: true, badges: fresh, meta };
    window.dispatchEvent(new CustomEvent('vt:passport-stamp', { detail: d })); subs.forEach((f) => f(d));
    return { first: true, badges: fresh };
  }
};
window.vtPassport = passport;

// ghi dấu từ sự kiện cảnh của 3D (không phụ thuộc UI)
const isIso = (s) => /^[A-Z]{3}$/.test(s || '');
async function stampCountry(iso) {
  const d = await loadCountries().catch(() => null), c = d && d.byId[iso];
  passport.stamp('country', iso, c ? { cont: c.continent, iso2: c.iso2 } : undefined); passport.stamp('body', 'trai-dat');
}
window.addEventListener('vt:scene', (e) => {
  const { scene, id } = e.detail || {};
  if (scene === 'pano' && id) { if (isIso(id)) stampCountry(id); else if (id !== 'MLY' && BODY_IDS.includes(id)) passport.stamp('body', id); }
  else if (scene === 'walk' && id) { if (id === 'halong') passport.stamp('place', 'halong'); else if (BODY_IDS.includes(id)) passport.stamp('body', id); }
});
window.addEventListener('vt:mly-photo', (e) => {
  const d = e.detail || {}, p = d.photo; if (!p) return;
  passport.stamp('mly', String(p.id), { ll: p.ll, iso: isIso(d.from) ? d.from : undefined });
  if (isIso(d.from)) stampCountry(d.from);
});
