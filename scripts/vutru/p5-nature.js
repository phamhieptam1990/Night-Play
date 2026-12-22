// P5 dự phòng (c): nước KHÔNG có ảnh 360° thật nào -> cảnh thiên nhiên minh hoạ Poly Haven (CC0), chọn theo khí hậu. Giao diện luôn ghi "không phải địa điểm thật".
// Chạy: node scripts/vutru/p5-nature.js (ghi $P5/sel-nature.json) -> P5_SEL=sel-nature.json NODE_PATH=<puppeteer-core> node scripts/vutru/p5-fetch.js -> p5-apply.js
// Ảnh dùng chung: img/pano/nature-<kiểu>.webp (+ -m), mỗi nước trỏ tới cùng một tệp (tiết kiệm dung lượng).
const fs = require('fs'), path = require('path');
const SP = process.env.P5 || '/private/tmp/claude-501/s/823909885428/scratchpad/p5', D = path.join(__dirname, '../../landing/vu-tru/data');
const KINDS = {
  desert: ['goegap', 'Sa mạc / vùng khô', 'Desert / arid land'], beach: ['secluded_beach', 'Bãi biển', 'Beach'], snow: ['snowy_hillside', 'Đồi tuyết', 'Snowy hillside'],
  forest: ['forest_slope', 'Rừng ôn đới', 'Temperate forest'], rainforest: ['rainforest_trail', 'Rừng nhiệt đới', 'Rainforest'], mountain: ['drakensberg_solitary_mountain', 'Núi', 'Mountains'],
  grass: ['kloofendal_48d_partly_cloudy', 'Đồng cỏ', 'Grassland'], lake: ['lakeside', 'Bờ hồ', 'Lakeside'] };
const DESERT = 'SAU ARE QAT KWT BHR OMN YEM JOR IRQ LBY DZA TUN NER TCD MRT MLI EGY SDN NAM BWA TKM UZB AFG PAK DJI ERI SOM ISR PSE SYR IRN'.split(' ');
const MOUNT = 'NPL BTN KGZ TJK GEO ARM AND LIE CHE AUT LSO RWA BDI MNE ALB MKD XKX SVN SMR MCO LUX'.split(' ');
const ISLE = 'ATG BHS BRB DMA GRD KNA LCA VCT TTO CUB JAM HTI DOM FJI KIR MHL FSM NRU PLW WSM SLB TON TUV VUT MDV MUS SYC COM STP CPV SGP MLT CYP BRN TLS BMU ABW CYM AIA VGB PRI GUM'.split(' ');
const pick = c => { const lat = Math.abs((c.capital && c.capital.ll ? c.capital.ll[1] : c.center ? c.center[1] : 0)); const i = c.id;
  if (DESERT.includes(i)) return 'desert'; if (ISLE.includes(i)) return 'beach'; if (MOUNT.includes(i)) return 'mountain'; if (lat > 55) return 'snow';
  if (lat < 14 && ['AS', 'AF', 'SA', 'NA', 'OC'].includes(c.continent)) return c.continent === 'AF' ? 'grass' : 'rainforest'; return c.continent === 'AF' ? 'grass' : lat > 40 ? 'forest' : 'lake'; };
(async () => {
  const P = JSON.parse(fs.readFileSync(D + '/panos.json')), C = JSON.parse(fs.readFileSync(D + '/countries.json')).countries, have = P.byCountry || {};
  const sel = JSON.parse(fs.readFileSync(SP + '/sel.json')), real = new Set([...Object.keys(have).filter(k => have[k].some(x => x.type !== 'nature')), ...sel.map(x => x.iso)]);
  const mly = JSON.parse(fs.readFileSync(D + '/places/index.json')); // nước có điểm Mapillary (data/places, agent B) thì đã có ảnh thật -> không cần cảnh minh hoạ
  const missing = C.filter(c => !real.has(c.id) && !mly[c.id]); const map = {}, used = new Set();
  for (const c of missing) { const k = pick(c); map[c.id] = k; used.add(k); }
  const out = [];
  for (const k of used) {
    const [id] = KINDS[k], f = await (await fetch('https://api.polyhaven.com/files/' + id)).json(), inf = await (await fetch('https://api.polyhaven.com/info/' + id)).json();
    out.push({ iso: 'nature', base: 'nature-' + k, title: id, dl: f.tonemapped.url, w: 4000, kind: k, id, author: Object.keys(inf.authors).join(', '), name: inf.name });
  }
  fs.writeFileSync(SP + '/sel-nature.json', JSON.stringify(out, null, 1)); fs.writeFileSync(SP + '/nature-map.json', JSON.stringify({ map, kinds: KINDS, info: out }, null, 1));
  console.log('thiếu ảnh thật:', missing.length, 'nước;', out.length, 'cảnh dùng chung:', [...used].join(','));
})();
