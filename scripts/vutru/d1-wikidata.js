// D1: số liệu quốc gia từ Wikidata (CC0) bằng SPARQL, chia nhiều truy vấn nhỏ.
const { sparql } = require('./d1-net');
const TERR = 'HKG MAC PRI GRL FRO NCL PYF ABW GUM CYM BMU TWN'.split(' ');
const WD = id => id.replace(/^.*\//, '');

async function sovereigns() {
  const r = await sparql(`SELECT ?iso WHERE{?c wdt:P31 wd:Q3624078; wdt:P298 ?iso. FILTER NOT EXISTS{?c wdt:P576 ?d}}`);
  return r.map(x => x.iso);
}
const L = (v, lg) => `OPTIONAL{${v} rdfs:label ?${lg.n} FILTER(lang(?${lg.n})="${lg.l}")}`;

async function fetchAll(isos) {
  const V = 'VALUES ?iso {' + isos.map(i => `"${i}"`).join(' ') + '}';
  const head = `${V} ?c wdt:P298 ?iso.`;
  const out = {}; const get = iso => (out[iso] = out[iso] || { iso });
  const run = async (name, q, fn) => { const rows = await sparql(q); rows.forEach(r => fn(get(r.iso), r)); console.log('  wd', name, rows.length); };
  const add = (o, k, v) => { if (v == null || v === '') return; (o[k] = o[k] || []); if (!o[k].includes(v)) o[k].push(v); };

  await run('base', `SELECT ?iso ?c ?vi ?en ?iso2 ?call ?tldl ?flag WHERE{${head}
    OPTIONAL{?c rdfs:label ?vi FILTER(lang(?vi)="vi")} OPTIONAL{?c rdfs:label ?en FILTER(lang(?en)="en")}
    OPTIONAL{?c wdt:P297 ?iso2} OPTIONAL{?c wdt:P474 ?call} OPTIONAL{?c wdt:P78 ?t0. ?t0 rdfs:label ?tldl FILTER(lang(?tldl)="en")} OPTIONAL{?c wdt:P41 ?flag}}`,
    (o, r) => { o.qid = WD(r.c); o.vi = r.vi; o.en = r.en; o.iso2 = r.iso2; add(o, 'call', r.call); add(o, 'tld', r.tldl); if (r.flag && !o.flag) o.flag = decodeURIComponent(r.flag.replace(/^.*FilePath\//, '')); });
  await run('native', `SELECT ?iso ?n ?lang WHERE{${head} ?c wdt:P1448 ?n. BIND(lang(?n) AS ?lang)}`, (o, r) => { (o.native = o.native || []).push({ n: r.n, l: r.lang }); });
  await run('capital', `SELECT ?iso ?cap ?vi ?en WHERE{${head} ?c p:P36 ?s. ?s ps:P36 ?cap. FILTER NOT EXISTS{?s pq:P582 ?e}
    OPTIONAL{?cap rdfs:label ?vi FILTER(lang(?vi)="vi")} OPTIONAL{?cap rdfs:label ?en FILTER(lang(?en)="en")}}`,
    (o, r) => { (o.capital = o.capital || []); if (!o.capital.some(c => c.q === WD(r.cap))) o.capital.push({ q: WD(r.cap), vi: r.vi, en: r.en }); });
  await run('pop', `SELECT ?iso ?v ?t WHERE{${head} ?c p:P1082 ?s. ?s ps:P1082 ?v. OPTIONAL{?s pq:P585 ?t} ?s wikibase:rank ?rk. FILTER(?rk != wikibase:DeprecatedRank)}`,
    (o, r) => { const y = r.t ? +r.t.slice(0, 4) : 0; if (!o.pop || y > o.popYear) { o.pop = Math.round(+r.v); o.popYear = y; } });
  await run('area', `SELECT ?iso ?v WHERE{${head} ?c p:P2046 ?s. ?s psn:P2046/wikibase:quantityAmount ?v. ?s wikibase:rank ?rk. FILTER(?rk != wikibase:DeprecatedRank)}`,
    (o, r) => { const km = +r.v / 1e6; const v = km < 10 ? Math.round(km * 100) / 100 : Math.round(km); if (!o.area || v > o.area) o.area = v; });
  await run('continent', `SELECT ?iso ?en WHERE{${head} ?c wdt:P30 ?k. ?k rdfs:label ?en FILTER(lang(?en)="en")}`, (o, r) => add(o, 'continentWd', r.en));
  await run('lang', `SELECT ?iso ?l ?vi ?en ?code WHERE{${head} ?c wdt:P37 ?l. OPTIONAL{?l wdt:P424 ?code} OPTIONAL{?l rdfs:label ?vi FILTER(lang(?vi)="vi")} OPTIONAL{?l rdfs:label ?en FILTER(lang(?en)="en")}}`,
    (o, r) => { (o.lang = o.lang || []); if (!o.lang.some(x => x.en === r.en)) o.lang.push({ vi: r.vi, en: r.en, code: r.code }); });
  await run('cur', `SELECT ?iso ?cu ?vi ?en ?code WHERE{${head} ?c p:P38 ?s. ?s ps:P38 ?cu. FILTER NOT EXISTS{?s pq:P582 ?e}
    OPTIONAL{?cu rdfs:label ?vi FILTER(lang(?vi)="vi")} OPTIONAL{?cu rdfs:label ?en FILTER(lang(?en)="en")} OPTIONAL{?cu wdt:P498 ?code}}`,
    (o, r) => { (o.cur = o.cur || []); if (!o.cur.some(x => x.en === r.en)) o.cur.push({ vi: r.vi, en: r.en, code: r.code }); });
  await run('tz', `SELECT ?iso ?en WHERE{${head} ?c wdt:P421 ?z. ?z rdfs:label ?en FILTER(lang(?en)="en")}`, (o, r) => add(o, 'tz', r.en));
  await run('gdp', `SELECT ?iso ?v ?t WHERE{${head} ?c p:P2132 ?s. ?s ps:P2132 ?v. OPTIONAL{?s pq:P585 ?t}}`,
    (o, r) => { const y = r.t ? +r.t.slice(0, 4) : 0; if (!o.gdpYear || y > o.gdpYear) { o.gdp = Math.round(+r.v); o.gdpYear = y; } });
  return out;
}
module.exports = { sovereigns, fetchAll, TERR };
