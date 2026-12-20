// D1: "điều thú vị" sinh bằng code từ số liệu thật (không bịa) + câu chào đã kiểm chắc.
const fmt = (n, l) => Math.round(n).toLocaleString(l === 'vi' ? 'de-DE' : 'en-US');
const dec = (x, l) => (Math.round(x * 10) / 10).toString().replace('.', l === 'vi' ? ',' : '.');
function popTxt(n, l) {
  if (n >= 1e6) return dec(n / 1e6, l) + (l === 'vi' ? ' triệu' : ' million');
  if (n >= 1e4) return Math.round(n / 1e3) + (l === 'vi' ? ' nghìn' : ' thousand');
  return fmt(n, l);
}
const areaTxt = (n, l) => n < 10 ? dec(n * 10 / 10, l).replace(/^(\d+)$/, '$1') : fmt(n, l);
const GREET = {
  VNM: ['Xin chào', 'vi'], JPN: ['こんにちは', 'ja', 'Konnichiwa'], KOR: ['안녕하세요', 'ko', 'Annyeonghaseyo'], PRK: ['안녕하세요', 'ko', 'Annyeonghaseyo'],
  CHN: ['你好', 'zh', 'Nǐ hǎo'], TWN: ['你好', 'zh', 'Nǐ hǎo'], THA: ['สวัสดี', 'th', 'Sawasdee'], IND: ['नमस्ते', 'hi', 'Namaste'], NPL: ['नमस्ते', 'ne', 'Namaste'],
  FRA: ['Bonjour', 'fr'], ITA: ['Buongiorno', 'it'], DEU: ['Guten Tag', 'de'], AUT: ['Grüß Gott', 'de'], CHE: ['Grüezi', 'de'], ESP: ['Hola', 'es'], PRT: ['Olá', 'pt'], BRA: ['Olá', 'pt'],
  MEX: ['Hola', 'es'], ARG: ['Hola', 'es'], PER: ['Hola', 'es'], CHL: ['Hola', 'es'], COL: ['Hola', 'es'], CUB: ['Hola', 'es'], VEN: ['Hola', 'es'], ECU: ['Hola', 'es'], URY: ['Hola', 'es'],
  GBR: ['Hello', 'en'], USA: ['Hello', 'en'], CAN: ['Hello', 'en'], AUS: ["G'day", 'en'], NZL: ['Kia ora', 'mi'], IRL: ['Dia duit', 'ga'],
  EGY: ['مرحبا', 'ar', 'Marhaba'], SAU: ['السلام عليكم', 'ar', 'As-salamu alaykum'], ARE: ['السلام عليكم', 'ar', 'As-salamu alaykum'], QAT: ['السلام عليكم', 'ar', 'As-salamu alaykum'],
  JOR: ['السلام عليكم', 'ar', 'As-salamu alaykum'], MAR: ['السلام عليكم', 'ar', 'As-salamu alaykum'], DZA: ['السلام عليكم', 'ar', 'As-salamu alaykum'], TUN: ['السلام عليكم', 'ar', 'As-salamu alaykum'],
  ZAF: ['Sawubona', 'zu'], KEN: ['Jambo', 'sw'], TZA: ['Jambo', 'sw'], ETH: ['ሰላም', 'am', 'Selam'], ISL: ['Halló', 'is'], NOR: ['Hei', 'no'], SWE: ['Hej', 'sv'], DNK: ['Hej', 'da'], FIN: ['Hei', 'fi'],
  NLD: ['Hallo', 'nl'], GRC: ['Γεια σου', 'el', 'Yia sou'], TUR: ['Merhaba', 'tr'], RUS: ['Здравствуйте', 'ru', 'Zdravstvuyte'], UKR: ['Привіт', 'uk', 'Pryvit'], POL: ['Cześć', 'pl'],
  CZE: ['Ahoj', 'cs'], HUN: ['Szia', 'hu'], ROU: ['Bună', 'ro'], PHL: ['Kumusta', 'tl'], IDN: ['Halo', 'id'], MYS: ['Apa khabar', 'ms'], LAO: ['ສະບາຍດີ', 'lo', 'Sabaidee'],
  KHM: ['សួស្តី', 'km', 'Suosdey'], MMR: ['မင်္ဂလာပါ', 'my', 'Mingalaba'], LKA: ['ආයුබෝවන්', 'si', 'Ayubowan'], ISR: ['שלום', 'he', 'Shalom'], IRN: ['سلام', 'fa', 'Salaam'],
  MNG: ['Сайн уу', 'mn', 'Sain uu'], UZB: ['Salom', 'uz'], SGP: ['Hello', 'en'], HKG: ['你好', 'zh', 'Nei hou'],
};
const FIX = { HKG: ['你好', 'yue', 'Néih hóu'] };
const greeting = id => { const g = FIX[id] || GREET[id]; return g ? { t: g[0], l: g[1], ...(g[2] ? { r: g[2] } : {}) } : null; };

// c: mảng quốc gia có sovereign=true đã có pop/area; trả về hàm facts(country)
function makeFacts(all, vn) {
  const sov = all.filter(c => !c.territory);
  const rk = (key, asc) => { const s = sov.filter(c => c[key]).sort((a, b) => asc ? a[key] - b[key] : b[key] - a[key]); const m = {}; s.forEach((c, i) => { m[c.id] = i + 1; }); return { m, n: s.length }; };
  const A = rk('area'), P = rk('pop'), Aa = rk('area', true), Pa = rk('pop', true), D = rk('density'), Da = rk('density', true);
  const worldPop = sov.reduce((s, c) => s + (c.pop || 0), 0);
  return c => {
    const f = [];
    if (c.territory) { if (c.area && c.pop) f.push({ vi: `Diện tích khoảng ${fmt(c.area, 'vi')} km² và khoảng ${popTxt(c.pop, 'vi')} người sinh sống.`, en: `About ${fmt(c.area, 'en')} km² in area, home to about ${popTxt(c.pop, 'en')} people.` }); return f.slice(0, 3); }
    const ra = A.m[c.id], rp = P.m[c.id];
    if (ra && ra <= 40) f.push({ vi: `Lớn thứ ${ra} thế giới về diện tích (${fmt(c.area, 'vi')} km²).`, en: `The ${ordEn(ra)} largest country in the world by area (${fmt(c.area, 'en')} km²).` });
    else if (Aa.m[c.id] <= 12) f.push({ vi: `Một trong ${12} nước nhỏ nhất thế giới: chỉ ${areaTxt(c.area, 'vi')} km².`, en: `One of the 12 smallest countries in the world: just ${areaTxt(c.area, 'en')} km².` });
    if (rp && rp <= 40) f.push({ vi: `Đông dân thứ ${rp} thế giới (khoảng ${popTxt(c.pop, 'vi')} người${yr(c, 'vi')}).`, en: `The ${ordEn(rp)} most populous country (about ${popTxt(c.pop, 'en')} people${yr(c, 'en')}).` });
    else if (Pa.m[c.id] <= 12) f.push({ vi: `Một trong ${12} nước ít dân nhất thế giới (khoảng ${popTxt(c.pop, 'vi')} người).`, en: `One of the 12 least populous countries (about ${popTxt(c.pop, 'en')} people).` });
    if (D.m[c.id] && D.m[c.id] <= 20 && c.pop > 100000) f.push({ vi: `Đông đúc: khoảng ${fmt(c.density, 'vi')} người trên mỗi km², thuộc nhóm đông đúc nhất thế giới.`, en: `Crowded: about ${fmt(c.density, 'en')} people per km², among the densest in the world.` });
    else if (Da.m[c.id] && Da.m[c.id] <= 15 && c.pop > 100000) f.push({ vi: `Rất thưa dân: chỉ khoảng ${c.density < 10 ? c.density.toFixed(1).replace('.', ',') : fmt(c.density, 'vi')} người trên mỗi km².`, en: `Very sparsely populated: only about ${c.density < 10 ? c.density.toFixed(1) : fmt(c.density, 'en')} people per km².` });
    const sh = c.pop / worldPop * 100;
    if (sh >= 1) f.push({ vi: `Chiếm khoảng ${sh.toFixed(sh >= 10 ? 0 : 1).replace('.', ',')}% dân số thế giới.`, en: `Home to about ${sh.toFixed(sh >= 10 ? 0 : 1)}% of the world's people.` });
    if (c.langs && c.langs.length >= 3) f.push({ vi: `Có ${c.langs.length} ngôn ngữ chính thức: ${c.langs.map(l => l.vi || l.en).slice(0, 6).join(', ')}.`, en: `Has ${c.langs.length} official languages: ${c.langs.map(l => l.en || l.vi).slice(0, 6).join(', ')}.` });
    if (c.tz && c.tz.length >= 3) f.push({ vi: `Trải dài ${c.tz.length} múi giờ.`, en: `Spans ${c.tz.length} time zones.` });
    if (c.id !== 'VNM' && c.area && vn) {
      const r = c.area / vn;
      if (r >= 1.5) f.push({ vi: `Rộng gấp khoảng ${r >= 10 ? fmt(r, 'vi') : r.toFixed(1).replace('.', ',')} lần Việt Nam.`, en: `About ${r >= 10 ? fmt(r, 'en') : r.toFixed(1)} times the size of Vietnam.` });
      else if (r <= 0.5) f.push({ vi: `${r < 0.01 ? 'Nhỏ hơn 1% diện tích Việt Nam.' : 'Diện tích chỉ bằng khoảng ' + Math.round(r * 100) + '% Việt Nam.'}`, en: `${r < 0.01 ? 'Less than 1% the size of Vietnam.' : 'Only about ' + Math.round(r * 100) + '% of the size of Vietnam.'}` });
    }
    if (f.length < 3 && c.density && !f.some(x => /km²/.test(x.en) && /people/.test(x.en))) f.push({ vi: `Trung bình mỗi km² có khoảng ${c.density < 10 ? c.density.toFixed(1).replace('.', ',') : fmt(c.density, 'vi')} người sinh sống.`, en: `On average about ${c.density < 10 ? c.density.toFixed(1) : fmt(c.density, 'en')} people live per km².` });
    return f.slice(0, 3);
  };
}
const yr = (c, l) => c.popYear ? (l === 'vi' ? `, năm ${c.popYear}` : `, ${c.popYear}`) : '';
function ordEn(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
module.exports = { greeting, makeFacts };
