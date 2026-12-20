// P4: tìm pano 360° theo địa danh trên Wikimedia Commons (metadata). Giãn cách 3s. Ra JSON trung gian.
process.env.VUTRU_GAP = process.env.VUTRU_GAP || '3000';
const fs = require('fs'); const p = require('./d1-panos');
const OUT = '/private/tmp/claude-501/s/653889225708/scratchpad/vutru-d1/p4-raw.json';
const Q = {
  VNM: ['Ha Long Bay', 'Hoi An', 'Hanoi', 'Hoan Kiem', 'Ho Chi Minh City', 'Saigon', 'Phong Nha', 'Sa Pa', 'Hue', 'Vietnam', 'Da Nang', 'Mekong', 'Ninh Binh', 'Da Lat'],
  THA: ['Bangkok', 'Thailand', 'Chiang Mai', 'Ayutthaya', 'Phuket', 'Wat'],
  EGY: ['Egypt', 'Cairo', 'Giza', 'Luxor', 'Karnak', 'Pyramid'],
  KEN: ['Kenya', 'Nairobi', 'Masai Mara', 'Mombasa'],
  AUS: ['Australia', 'Sydney', 'Uluru', 'Melbourne'],
  NZL: ['New Zealand', 'Auckland', 'Milford Sound', 'Wellington', 'Queenstown'],
  PER: ['Peru', 'Machu Picchu', 'Cusco', 'Lima'],
};
(async () => {
  const res = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT)) : {};
  for (const [iso, places] of Object.entries(Q)) {
    if (res[iso]) continue; const got = new Map();
    for (const pl of places) {
      for (const k of ['equirectangular', '360° panorama', 'spherical panorama', 'photosphere']) {
        try { for (const f of await p.panosSearch([`${pl} ${k} filetype:bitmap`])) got.set(f.title, f); } catch (e) { console.log('err', iso, pl, k, e.message.slice(0, 60)); }
      }
    }
    res[iso] = [...got.values()].sort((a, b) => b.w - a.w); fs.writeFileSync(OUT, JSON.stringify(res));
    console.log(iso, res[iso].length, res[iso].slice(0, 6).map(x => x.title.slice(5, 40) + ' ' + x.w + ' ' + (x.lat ? x.lat.toFixed(1) + ',' + x.lon.toFixed(1) : '-')).join(' | '));
  }
})();
