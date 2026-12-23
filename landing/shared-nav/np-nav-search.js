// Tìm kiếm của menu chung (nạp trễ khi mở ô tìm lần đầu). Nguồn: 5 mục chính + liên kết nhanh + thiên thể + quốc gia (landing/vu-tru/data). Bỏ dấu tiếng Việt khi so khớp.
import { ITEMS, QUICK, pick } from './np-nav-i18n.js';

export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const LBL = { vi: { page: 'Trang', body: 'Vũ Trụ', ctry: 'Quốc gia' }, en: { page: 'Page', body: 'Space', ctry: 'Country' } };
let space = null, pending = null;
// nhóm màu + icon theo đường dẫn (khớp data-m của menu)
const grp = (h) => (/^\/(en\/)?(vu-tru|titanic|dai-duong|rung-xanh|bau-troi|long-dat|rubik|moi$)/.test(h) ? 'explore' : /^\/(en\/)?(hoc|tinhoc|learn)/.test(h) ? 'learn' : /^\/(en\/)?ngoaingu/.test(h) ? 'ngoaingu' : /(popplay|cozyplay|moi)/.test(h) ? 'game' : '');
const GIC = { explore: 'explore', learn: 'hoc', ngoaingu: 'ngoaingu', game: 'game', '': 'go' };

function pages(lang) {
  const out = ITEMS.map((i) => ({ id: i.id, name: pick(i.name, lang), href: pick(i.href, lang), type: 'page', k: norm(pick(i.name, lang) + ' ' + pick(i.short, lang) + ' ' + i.id) }));
  QUICK.filter((q) => !q.href.vi.startsWith('/vu-tru/')).forEach((q) => out.push({ id: q.href.vi, name: pick(q.name, lang), href: pick(q.href, lang), type: 'page', k: norm(pick(q.name, lang) + ' ' + q.k) }));
  return out;
}
export function loadSpace() { // thiên thể + quốc gia, nạp một lần
  if (space) return Promise.resolve(space);
  return pending || (pending = Promise.all(['bodies', 'countries'].map((f) => fetch('/vu-tru/data/' + f + '.json').then((r) => r.json()))).then(([b, c]) => {
    space = [].concat(b.bodies.map((x) => ({ id: x.id, name: x.name, type: 'body', k: norm(x.name.vi + ' ' + x.name.en + ' ' + x.id) })),
      c.countries.map((x) => ({ id: x.id, name: x.name, type: 'ctry', k: norm(x.name.vi + ' ' + x.name.en + ' ' + x.id + ' ' + ((x.capital && x.capital.vi) || '')) })));
    return space;
  }).catch(() => { pending = null; return []; }));
}
const hrefOf = (e, lang) => (e.type === 'body' ? (lang === 'en' ? '/en' : '') + '/vu-tru/' + e.id + '/' : (lang === 'en' ? '/en' : '') + '/vu-tru/#country-' + e.id);

// Trả về tối đa max kết quả {name, href, label}. Xếp: khớp đầu tên > khớp đầu từ > chứa trong tên > chỉ khớp từ khoá.
export function search(q, lang, max = 10) {
  const n = norm(q).trim(); if (!n) return [];
  const all = pages(lang).concat(space || []), res = [];
  all.forEach((e, idx) => {
    const nm = norm(e.name.vi ? e.name[lang] || e.name.vi : e.name);
    let s = -1;
    if (nm.startsWith(n)) s = 0; else if (nm.includes(' ' + n)) s = 1; else if (nm.includes(n)) s = 2; else if (e.k.includes(n)) s = 3;
    if (s >= 0) res.push({ s, idx, e });
  });
  res.sort((a, b) => a.s - b.s || a.idx - b.idx);
  return res.slice(0, max).map(({ e }) => {
    const name = e.name.vi ? e.name[lang] || e.name.vi : e.name;
    const href = e.type === 'page' ? e.href : hrefOf(e, lang), g = e.type === 'page' ? grp(href) : 'explore';
    return { name, href, label: LBL[lang][e.type], g, ic: e.type === 'body' ? 'vutru' : e.type === 'ctry' ? 'pin' : GIC[g] };
  });
}
