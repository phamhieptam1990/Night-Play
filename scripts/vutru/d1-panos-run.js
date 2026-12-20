// D1: chạy tìm pano cho các nước ứng viên -> cache JSON trung gian
const fs = require('fs'); const p = require('./d1-panos');
const OUT = '/private/tmp/claude-501/s/653889225708/scratchpad/vutru-d1/panos-raw.json';
const CAND = { VNM: 'Vietnam', JPN: 'Japan', KOR: 'South Korea', CHN: 'China', THA: 'Thailand', IND: 'India', FRA: 'France', ITA: 'Italy', GBR: 'United Kingdom', DEU: 'Germany', ESP: 'Spain', EGY: 'Egypt', ZAF: 'South Africa', KEN: 'Kenya', USA: 'United States', CAN: 'Canada', BRA: 'Brazil', PER: 'Peru', AUS: 'Australia', NZL: 'New Zealand', ISL: 'Iceland', NOR: 'Norway', MEX: 'Mexico', PRT: 'Portugal' };
(async () => {
  const idx = await p.categoryIndex(); const res = {};
  for (const [iso, name] of Object.entries(CAND)) {
    const cats = [idx[name], 'Category:Panoramas of ' + name, 'Category:360° panoramics in ' + name].filter(Boolean);
    const got = new Map();
    for (const c of [...new Set(cats)]) { try { for (const f of await p.panosFor(c)) got.set(f.title, f); } catch (e) { console.log('err', iso, c, e.message.slice(0, 60)); } }
    res[iso] = [...got.values()].sort((a, b) => b.w - a.w);
    fs.writeFileSync(OUT, JSON.stringify(res));
    console.log(iso, name, res[iso].length, res[iso].slice(0, 3).map(x => x.title.slice(5, 45) + ' ' + x.w).join(' | '));
  }
  fs.writeFileSync(OUT, JSON.stringify(res));
})();
