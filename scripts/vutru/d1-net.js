// D1: tải có cache (chạy lại không gọi lại mạng). UA chung chung.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const CACHE = process.env.VUTRU_CACHE || '/private/tmp/claude-501/s/653889225708/scratchpad/vutru-d1/cache';
fs.mkdirSync(CACHE, { recursive: true });
const UA = 'vutru-data-builder/1.0 (educational open data build)';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let last = 0;

async function getText(url, { headers = {}, gap = +process.env.VUTRU_GAP || 150, retries = 7 } = {}) {
  const key = crypto.createHash('sha1').update(url).digest('hex');
  const f = path.join(CACHE, key);
  if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8');
  let le = '';
  for (let i = 0; i < retries; i++) {
    const w = last + gap - Date.now(); if (w > 0) await sleep(w);
    last = Date.now();
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, ...headers }, signal: AbortSignal.timeout(25000) });
      if (r.status === 404) { fs.writeFileSync(f, ''); return ''; }
      if (r.status === 429 || r.status >= 500) { le = 'HTTP ' + r.status; await sleep(Math.max(2000 * (i + 1), (+r.headers.get('retry-after') || 0) * 1000 + 1500)); continue; }
      if (!r.ok) throw new Error(r.status + ' ' + url);
      const t = await r.text(); if (/^\s*\{"error"/.test(t)) { await sleep(3000 * (i + 1)); if (i === retries - 1) throw new Error('api error ' + url); continue; } fs.writeFileSync(f, t); return t;
    } catch (e) { le = String(e.cause || e); if (i === retries - 1) throw new Error(le + ' ' + url); await sleep(1500 * (i + 1)); }
  }
  throw new Error('fail ' + le + ' ' + url);
}
async function getJSON(url, opt) { const t = await getText(url, opt); return t ? JSON.parse(t) : null; }
async function sparql(q) {
  const u = 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q);
  const j = await getJSON(u, { headers: { Accept: 'application/sparql-results+json' }, gap: 1200 });
  return j.results.bindings.map(b => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])));
}
module.exports = { getText, getJSON, sparql, CACHE, sleep };
