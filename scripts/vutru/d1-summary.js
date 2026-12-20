// D1: tóm tắt Wikipedia (CC BY-SA 4.0) vi/en qua REST page/summary + làm sạch.
const { getJSON, sparql, sleep } = require('./d1-net');

async function sitelinks(isos) {
  const V = 'VALUES ?iso {' + isos.map(i => `"${i}"`).join(' ') + '}';
  const rows = await sparql(`SELECT ?iso ?vi ?en WHERE{${V} ?c wdt:P298 ?iso.
    OPTIONAL{?vi schema:about ?c; schema:isPartOf <https://vi.wikipedia.org/>} OPTIONAL{?en schema:about ?c; schema:isPartOf <https://en.wikipedia.org/>}}`);
  const o = {}; const t = u => u && decodeURIComponent(u.replace(/^.*\/wiki\//, ''));
  rows.forEach(r => { o[r.iso] = { vi: t(r.vi), en: t(r.en) }; }); return o;
}
const HARD = /[ɐ-ʯͰ-ϿЀ-ӿ֐-ۿऀ-෿฀-๿က-႟぀-ヿ㐀-鿿가-힯]|phát âm|pronounced|IPA|\/.+\//;
function clean(t, maxChars = 430, maxSent = 3) {
  if (!t) return '';
  t = t.replace(/\[[^\]]*\]/g, '');
  for (let i = 0; i < 3; i++) t = t.replace(/\s*[\(（]([^()（）]*)[\)）]/g, (m, inner) => (inner.length <= 14 && !HARD.test(inner) && /^[A-Za-zÀ-ỹ0-9 .,–-]+$/.test(inner) ? m : ''));
  t = t.replace(/\s+([,.;])/g, '$1').replace(/\s{2,}/g, ' ').replace(/,\s*,/g, ',').trim();
  const sents = t.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ỹ0-9"“])/);
  let out = '';
  for (const s of sents.slice(0, maxSent)) { if ((out + ' ' + s).trim().length > maxChars && out) break; out = (out + ' ' + s).trim(); }
  return out.length > maxChars + 80 ? '' : out;
}
async function fetchSummary(lang, title) {
  if (!title) return null;
  let j; for (let k = 0; k < 4; k++) { try { j = await getJSON(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}?redirect=true`, { gap: 120 }); break; } catch (e) { if (k === 3) { console.log('  ! lỗi tóm tắt', lang, title); return null; } await sleep(8000); } }
  if (!j || j.type === 'disambiguation' || !j.extract) return null;
  return { text: clean(j.extract), full: j.extract, url: j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page, title: j.title };
}
module.exports = { sitelinks, fetchSummary, clean };
