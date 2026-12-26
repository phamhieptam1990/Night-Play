// Dàn cảnh: nhóm loài hợp nơi sống + độ sâu, và cách dựng từng mô hình (xoay, kiểu bơi). Loài chỉ được hiện khi đúng khoảng độ sâu của nó.
import { inDepth } from '../../../kham-pha/engine/fauna/kp-species.js';
import { aliasOf } from '../dd-alias.js';

// có đáy nhìn thấy (khớp js/env): rạn ≤40 m, thuỷ nhiệt, đồng bằng, rãnh
export const floorZone = (d) => d <= 40 || (d >= 2000 && d <= 3000) || (d >= 3800 && d <= 5950) || d >= 6100;
const PLACE = {
  reef: (d) => d <= 40,                         // cạnh rạn nhiệt đới
  open: (d) => d >= 55 && d <= 1250,            // nước mở, không thấy rạn (không để loài Nam Cực đứng cạnh san hô)
  dark: (d) => d >= 300,
  floor: (d) => floorZone(d) && d > 1000
};
// [id cảnh, nơi, chủ thể, phụ…]. Thứ tự = ưu tiên; cảnh hiện lâu nhất chưa thấy được chọn trước.
const TABLE = [
  ['hai-quy', 'reef', 'ca-he-ocellaris'],
  ['rua', 'reef', 'rua-bien-xanh', 'ca-thien-than', 'ca-bo-lieu'],
  ['manta', 'reef', 'manta-rif', 'ca-bo-lieu', 'ca-map-chop-den'],
  ['map-ran', 'reef', 'ca-map-chop-den', 'ca-thien-than', 'rua-do-mi'],
  ['doi-moi', 'reef', 'rua-do-mi', 'ca-bo-lieu'],
  ['day-ran', 'reef', 'bach-tuoc-thuong', 'ca-ngua-kuda'],
  ['co-bien', 'reef', 'bo-bien', 'ca-ngua-kuda'],
  ['ba-chan', 'floor', 'ca-ba-chan', 'tom-mu-thuy-nhiet'],
  ['dumbo-day', 'floor', 'bach-tuoc-dumbo', 'ca-chuot-vuc'],
  ['ranh-mariana', 'floor', 'ca-oc-mariana', 'amphipod-hirondellea'],
  ['ranh-kermadec', 'floor', 'ca-oc-kermadec'],
  ['nha-tang', 'dark', 'ca-nha-tang', 'sua'],
  ['muc', 'dark', 'muc-khong-lo'],
  ['bang-cut', 'open', 'chim-canh-cut-hoang-de', 'chim-canh-cut-adelie'],
  ['heo', 'open', 'ca-heo-mui-chai'],
  ['lung-gu', 'open', 'ca-voi-lung-gu'],
  ['map-trang', 'open', 'ca-map-trang'],
  ['orca', 'open', 'ca-voi-sat-orca'],
  ['manta-khoi', 'open', 'manta-khong-lo'],
  ['weddell', 'open', 'hai-cau-weddell', 'chim-canh-cut-hoang-de'],
  ['bao', 'open', 'hai-cau-bao', 'chim-canh-cut-adelie'],
  ['rai-ca', 'open', 'rai-ca-bien'],
  ['cut-phi', 'open', 'chim-canh-cut-chau-phi'],
  ['muc-ma', 'dark', 'muc-ma-ca-rong', 'ca-rang-nanh'],
  ['sua', 'dark', 'sua', 'muc-ma-ca-rong'],
  ['ran-vipe', 'dark', 'ca-ran-viper', 'ca-rang-nanh'],
  ['den-long', 'dark', 'ca-quy-den', 'ca-ran-viper'],
  ['dumbo', 'dark', 'bach-tuoc-dumbo'],
  ['nuot', 'dark', 'ca-nuot-chung', 'ca-chuot-vuc'],
  ['chuot', 'dark', 'ca-chuot-vuc', 'bach-tuoc-dumbo'],
  ['amphi', 'floor', 'amphipod-hirondellea']
];
// sứa trôi (sua.glb) không gắn loài nào: chỉ trang trí, không chạm được
const JELLY = { id: 'sua', decor: true, size: { len_m: 0.3 }, depth: { min: 200, max: 1100 }, move: 'swim' };
// loài không có mô hình nhưng nhỏ và đi thành đàn: vẽ đàn chấm nhỏ đúng cỡ
export const SWARMS = new Set(['tom-mu-thuy-nhiet', 'amphipod-hirondellea']);

// rot: xoay mô hình [x,y,z] để mũi +x, lưng +y; mode: kiểu chuyển động; bend: uốn thân ('z' ngang, 'y' dọc); ref: cạnh dùng làm chiều dài
export const TRAITS = {
  // thân nghiêng đầu chúi, lặn chếch xuống, đuôi quẫy lên xuống chậm
  'ca-nha-tang': { dim: 2.6, still: true, bend: 'y', amp: 0.055, tilt: -0.3, dive: 0.16 },   // thân quét rất sẫm: nâng màu để vẫn đọc được trên nền xanh đậm
  'muc-khong-lo': { dim: 2.6, far: 0.9, smooth: true, rot: [0, Math.PI, 0], mode: 'loop', bend: 'y', amp: 0.02, ref: 'x', tilt: 0.12 },
  'muc-ma-ca-rong': { mode: 'hover', ref: 'max' }, 'bach-tuoc-dumbo': { mode: 'hover', ref: 'max', dim: 0.85 },
  sua: { mode: 'hover', ref: 'max', alpha: 0.8, dim: 0.62, still: true, bend: 'jelly', amp: 0.05 },
  'chim-canh-cut-hoang-de': { rot: [0, 0, -1.3], flock: 2, still: true, smooth: true, bend: 'y', amp: 0.03, far: 1.35 },
  'chim-canh-cut-adelie': { rot: [0, 0, -1.3], still: true, smooth: true, bend: 'y', amp: 0.03 }, 'chim-canh-cut-chau-phi': { flock: 2, smooth: true },
  'ca-voi-sat-orca': { flock: 2 }, 'ca-heo-mui-chai': { flock: 2 },
  'ca-ngua-kuda': { mode: 'hover', ref: 'max' },
  'bach-tuoc-thuong': { mode: 'crawl' }, 'ca-ba-chan': { mode: 'still' },
  'ca-oc-mariana': { bend: 'z', amp: 0.08, mode: 'loop', far: 0.75 }, 'ca-oc-kermadec': { bend: 'z', amp: 0.08, mode: 'loop', far: 0.75 },
  'bo-bien': { bend: 'y', amp: 0.05 }, 'hai-cau-bao': { bend: 'y' }, 'hai-cau-weddell': { bend: 'y' }, 'rai-ca-bien': { bend: 'y' },
  'manta-rif': { bend: 'flap', amp: 0.09, show: 0.6 }, 'manta-khong-lo': { bend: 'flap', amp: 0.09, show: 0.6 }
};
export const traitOf = (sp) => TRAITS[sp.id] || {};
export const modelId = (sp, store) => aliasOf(sp).model || (store.meta[sp.id] ? sp.id : null);

const byId = (species) => { const m = new Map(species.map((s) => [s.id, s])); if (!m.has('sua')) m.set('sua', JELLY); return m; };
// các cảnh dựng được ở độ sâu d: chủ thể đúng độ sâu và có mô hình (hoặc là đàn nhỏ)
export function scenesAt(species, d, store) {
  const map = byId(species), ok = (id) => { const s = map.get(id); return s && inDepth(s, d) && (SWARMS.has(id) || store.has(modelId(s, store))) ? s : null; };
  const out = [];
  for (const [id, place, hero, ...rest] of TABLE) {
    if (!PLACE[place](d) || !ok(hero)) continue;
    const cast = [ok(hero), ...rest.map(ok).filter(Boolean)];
    const models = new Set(), list = cast.filter((s) => { const m = SWARMS.has(s.id) ? s.id : modelId(s, store); if (models.has(m)) return false; models.add(m); return true; });
    out.push({ id, place, cast: list });
  }
  return out;
}
