// Theo dõi "đang ở đâu" từ sự kiện 3D (vt:scene, vt:pano-credit, vt:mly-*, vt:walk-info) -> tên nơi vi/en, ghi công, liên kết sâu. Không phụ thuộc UI.
import { st } from './vt-share-text.js';
import { S } from './vt-ui-state.js';
import { loadCountries } from './vt-countries-data.js';

const cur = { scene: 'system', id: null, credit: null, mly: null, walk: null };
let bodies = null, countries = null;
const L = (o, l) => (o == null ? '' : typeof o === 'string' ? o : o[l] || o.vi || o.en || '');
// nghe sự kiện ngay khi module được nạp (trước vt-ui.js) để không lỡ vt:scene phát sớm
addEventListener('vt:scene', (e) => { const d = e.detail || {}; cur.scene = d.scene || 'system'; cur.id = d.id || null; if (cur.scene !== 'pano') cur.credit = null; if (cur.scene !== 'walk') cur.walk = null; });
addEventListener('vt:pano-credit', (e) => { cur.credit = e.detail || null; });
addEventListener('vt:mly-photo', (e) => { cur.mly = e.detail || null; });
addEventListener('vt:mly-end', () => { cur.mly = null; });
addEventListener('vt:walk-info', (e) => { cur.walk = e.detail || null; });
export async function initShareCtx(data) { bodies = data.byId; try { countries = await loadCountries(); } catch (e) { countries = null; } }
const body = (id) => bodies && bodies[id];
const country = (id) => countries && countries.byId && countries.byId[id];
// -> { name:{vi,en}, credit:{vi,en}, hash, scene }
export function place() {
  const { scene, id } = cur, both = (f) => ({ vi: f('vi'), en: f('en') }), mly = cur.mly, isMly = scene === 'pano' && mly;
  if (scene === 'walk' && cur.walk) {
    const w = cur.walk, tl = w.id === 'halong' ? 'credHalong' : w.id === 'sao-hoa' ? 'credMarsT' : 'credMoonT';
    return { scene, name: both((l) => L(w.name, l).split(' · ')[0]), credit: both((l) => stFor(l, tl)), hash: '#walk-' + w.id };
  }
  if (isMly) {
    const ll = mly.photo.ll, c = mly.from && country(mly.from), who = mly.photo.creator || 'Mapillary';
    return { scene: 'mly', name: both((l) => stFor(l, 'streets') + (c ? ' · ' + L(c.name, l) : '')), credit: both((l) => stFor(l, 'credMly', { who })), hash: '#mly-' + (+ll[1]).toFixed(5) + ',' + (+ll[0]).toFixed(5) };
  }
  if (scene === 'pano' && /^[A-Z]{3}$/.test(id || '') && country(id)) {
    const c = country(id), cr = cur.credit || {};
    return { scene, name: both((l) => L(c.name, l) + ' · 360°'), credit: both((l) => stFor(l, 'credPano', { who: cr.author || '—', lic: cr.license || '—' })), hash: '#country-' + id };
  }
  if (scene === 'pano' && body(id)) {
    const b = body(id);
    return { scene, name: both((l) => L(b.name, l) + ' · 360°'), credit: both((l) => stFor(l, id === 'sao-hoa' ? 'credMars' : 'credSim')), hash: '#' + id };
  }
  if (scene === 'country' && country(id)) return { scene, name: both((l) => L(country(id).name, l)), credit: both((l) => stFor(l, 'credEarth')), hash: '#country-' + id };
  if (scene === 'earth') return { scene, name: both((l) => stFor(l, 'earth')), credit: both((l) => stFor(l, 'credEarth')), hash: '#earth' };
  if ((scene === 'body') && body(id)) return { scene, name: both((l) => L(body(id).name, l)), credit: both((l) => stFor(l, 'credSys')), hash: '#' + id };
  return { scene: 'system', name: both((l) => stFor(l, 'sys')), credit: both((l) => stFor(l, 'credSys')), hash: '' };
}
function stFor(l, k, v) { const o = S.lang; S.lang = l; try { return st(k, v); } finally { S.lang = o; } }
export const placeUrl = (p) => location.origin + location.pathname.replace(/index\.html$/, '') + (p.hash || '');
