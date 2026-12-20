// Sinh landing/vu-tru/data/volcanoes.json từ Smithsonian Global Volcanism Program (GVP, Volcanoes of the World, lớp Holocene) qua WFS công khai.
// Số liệu (toạ độ, độ cao, năm phun gần nhất) lấy nguyên từ GVP, không bịa; thiếu thì bỏ. Mô tả riêng 6 núi lửa tự viết. Chạy: node scripts/vutru/fx-volcanoes.js
const fs = require('fs'), path = require('path');
// [tên GVP, id, tên vi, tên en, kiểu cảnh phun, quốc gia vi, quốc gia en]
const LIST = [
  ['Etna', 'etna', 'Etna', 'Mount Etna', 'fountain', 'Ý (Sicilia)', 'Italy (Sicily)'], ['Fujisan', 'fuji', 'Núi Phú Sĩ', 'Mount Fuji', 'vulcanian', 'Nhật Bản', 'Japan'],
  ['Kilauea', 'kilauea', 'Kīlauea', 'Kīlauea', 'effusive', 'Mỹ (Hawaii)', 'USA (Hawaii)'], ['Krakatau', 'krakatau', 'Krakatau', 'Krakatau', 'plinian', 'Indonesia', 'Indonesia'],
  ['Eyjafjallajokull', 'eyjafjallajokull', 'Eyjafjallajökull', 'Eyjafjallajökull', 'ash', 'Iceland', 'Iceland'], ['Vesuvius', 'vesuvius', 'Vesuvius', 'Mount Vesuvius', 'plinian', 'Ý',
    'Italy'],
  ['Stromboli', 'stromboli', 'Stromboli', 'Stromboli', 'fountain', 'Ý', 'Italy'], ['Merapi', 'merapi', 'Merapi', 'Merapi', 'vulcanian', 'Indonesia', 'Indonesia'],
  ['Pinatubo', 'pinatubo', 'Pinatubo', 'Mount Pinatubo', 'plinian', 'Philippines', 'Philippines'], ['Mauna Loa', 'mauna-loa', 'Mauna Loa', 'Mauna Loa', 'effusive', 'Mỹ (Hawaii)',
    'USA (Hawaii)'],
  ['Popocatepetl', 'popocatepetl', 'Popocatépetl', 'Popocatépetl', 'vulcanian', 'Mexico', 'Mexico'], ['Aira', 'sakurajima', 'Sakurajima (Aira)', 'Sakurajima (Aira)', 'vulcanian', 'Nhật Bản',
    'Japan'],
  ['Taal', 'taal', 'Taal', 'Taal', 'ash', 'Philippines', 'Philippines'], ['Mayon', 'mayon', 'Mayon', 'Mayon', 'effusive', 'Philippines', 'Philippines'],
  ['Santorini', 'santorini', 'Santorini', 'Santorini', 'plinian', 'Hy Lạp', 'Greece'], ['Hekla', 'hekla', 'Hekla', 'Hekla', 'fountain', 'Iceland', 'Iceland'],
  ['Nyiragongo', 'nyiragongo', 'Nyiragongo', 'Nyiragongo', 'effusive', 'CHDC Congo', 'DR Congo'], ['Erebus', 'erebus', 'Erebus', 'Mount Erebus', 'fountain', 'Nam Cực', 'Antarctica'],
  ['Cotopaxi', 'cotopaxi', 'Cotopaxi', 'Cotopaxi', 'ash', 'Ecuador', 'Ecuador'], ['St. Helens', 'st-helens', 'St. Helens', 'Mount St. Helens', 'plinian', 'Mỹ (Washington)',
    'USA (Washington)'],
  ['Fuego', 'fuego', 'Fuego', 'Volcán de Fuego', 'vulcanian', 'Guatemala', 'Guatemala'], ['Tambora', 'tambora', 'Tambora', 'Tambora', 'plinian', 'Indonesia', 'Indonesia'],
  ['Agung', 'agung', 'Agung', 'Mount Agung', 'ash', 'Indonesia (Bali)', 'Indonesia (Bali)'], ['Semeru', 'semeru', 'Semeru', 'Semeru', 'vulcanian', 'Indonesia', 'Indonesia'],
  ['Lengai, Ol Doinyo', 'ol-doinyo-lengai', 'Ol Doinyo Lengai', 'Ol Doinyo Lengai', 'effusive', 'Tanzania', 'Tanzania'], ['Fournaise, Piton de la', 'piton-fournaise',
    'Piton de la Fournaise', 'Piton de la Fournaise', 'effusive', 'Pháp (Réunion)', 'France (Réunion)'],
  ['Klyuchevskoy', 'klyuchevskoy', 'Klyuchevskoy', 'Klyuchevskoy', 'fountain', 'Nga (Kamchatka)', 'Russia (Kamchatka)'], ['Pelee', 'pelee', 'Núi Pelée', 'Mount Pelée', 'plinian',
    'Pháp (Martinique)', 'France (Martinique)'],
  ["Hunga Tonga-Hunga Ha'apai", 'hunga-tonga', 'Hunga Tonga–Hunga Haʻapai', 'Hunga Tonga–Hunga Haʻapai', 'plinian', 'Tonga', 'Tonga'], ['Villarrica', 'villarrica', 'Villarrica',
    'Villarrica', 'fountain', 'Chile', 'Chile'],
  ['Yasur', 'yasur', 'Yasur', 'Yasur', 'fountain', 'Vanuatu', 'Vanuatu'], ['Asosan', 'aso', 'Núi Aso', 'Mount Aso', 'ash', 'Nhật Bản', 'Japan']
];
const TYPE = { Stratovolcano: ['núi lửa tầng', 'stratovolcano'], 'Stratovolcano(es)': ['núi lửa tầng', 'stratovolcano'], Shield: ['núi lửa khiên', 'shield volcano'],
  'Shield(s)': ['núi lửa khiên', 'shield volcano'],
  Caldera: ['miệng caldera', 'caldera'], Complex: ['phức hợp núi lửa', 'volcanic complex'], 'Lava dome(s)': ['vòm dung nham', 'lava dome'] };
const DESC = {
  etna: { vi: 'Núi lửa hoạt động cao nhất châu Âu, phun gần như quanh năm. Những đợt "tia dung nham" bắn cao hàng trăm mét nhuộm đỏ bầu trời đêm Sicilia.',
    en: 'Europe\'s tallest active volcano, erupting almost year-round. Lava fountains hundreds of metres high set the Sicilian night sky aglow.' },
  fuji: { vi: 'Ngọn núi cao nhất Nhật Bản. Lần phun cuối (kỳ Hōei, cuối 1707 đầu 1708) rải tro tới tận Edo (Tokyo ngày nay). Hiện đang im; cảnh này chỉ là giả định để xem một đợt phun có thể trông ra sao.', en: 'Japan\'s highest mountain. Its last eruption (Hōei, late 1707 to early 1708) dropped ash as far as Edo (modern Tokyo). It is quiet now; this scene is a hypothetical.' },
  kilauea: { vi: 'Núi lửa khiên ở Hawaii, nổi tiếng với hồ dung nham và dòng dung nham chảy. Năm 2018 dung nham tràn ra vùng Lower East Rift, nuốt hàng trăm ngôi nhà.',
    en: 'A Hawaiian shield volcano known for lava lakes and flowing lava. In 2018 lava poured from the Lower East Rift Zone and destroyed hundreds of homes.' },
  krakatau: { vi: 'Vụ nổ năm 1883 nghe thấy cách hàng nghìn km và gây sóng thần giết hàng chục nghìn người. "Anak Krakatau" (Con của Krakatau) mọc lên từ 1927 và sập sườn năm 2018, gây sóng thần eo biển Sunda.', en: 'The 1883 blast was heard thousands of kilometres away and its tsunamis killed tens of thousands. "Anak Krakatau" (child of Krakatau) grew from 1927 and partly collapsed in 2018, triggering a Sunda Strait tsunami.' },
  eyjafjallajokull: { vi: 'Tháng 4/2010, cột tro phun dưới sông băng khiến không phận châu Âu đóng cửa nhiều ngày, hàng chục nghìn chuyến bay bị huỷ.',
    en: 'In April 2010 an ash column from under the glacier shut down European airspace for days and cancelled tens of thousands of flights.' },
  vesuvius: { vi: 'Năm 79 sau Công nguyên, vụ phun chôn vùi Pompeii và Herculaneum. Lần phun cuối vào năm 1944; ngày nay hàng triệu người sống quanh chân núi.',
    en: 'In 79 CE it buried Pompeii and Herculaneum. Its last eruption was in 1944; millions of people now live around its base.' }
};
(async () => {
  const f = 'Volcano_Name IN (' + LIST.map((l) => "'" + l[0].replace(/'/g, "''") + "'").join(',') + ')';
  const u = 'https://webservices.volcano.si.edu/geoserver/GVP-VOTW/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=GVP-VOTW:Smithsonian_VOTW_Holocene_Volcanoes&outputFormat=application/json&propertyName=Volcano_Number,Volcano_Name,Primary_Volcano_Type,Last_Eruption_Year,Latitude,Longitude,Elevation&cql_filter=' + encodeURIComponent(f);
  const j = await (await fetch(u)).json(), by = {}; j.features.forEach((x) => { by[x.properties.Volcano_Name] = x.properties; });
  const out = []; for (const [g, id, vi, en, style, cvi, cen] of LIST) {
    const p = by[g]; if (!p || p.Latitude == null || p.Longitude == null || p.Elevation == null || p.Elevation < 1) { console.log('bỏ', g); continue; }
    const t = TYPE[p.Primary_Volcano_Type] || [null, null];
    out.push({ id, name: { vi, en }, ll: [p.Latitude, p.Longitude], elev: p.Elevation, last: p.Last_Eruption_Year, country: { vi: cvi, en: cen }, type: t[0] ? { vi: t[0], en: t[1] } : null,
      style, gvp: p.Volcano_Number, ...(DESC[id] ? { desc: DESC[id] } : {}) });
  }
  const o = { source: 'Smithsonian Institution, Global Volcanism Program, Volcanoes of the World (volcano.si.edu), lớp Holocene, WFS công khai', accessed: '2026-12-20',
    note: { vi: '"last" là năm phun gần nhất theo GVP (thường là năm có hoạt động xác nhận). Cảnh 3D chỉ là mô phỏng.',
    en: '"last" is the most recent eruption year per GVP. The 3D scene is a simulation.' }, volcanoes: out };
  fs.writeFileSync(path.join(__dirname, '../../landing/vu-tru/data/volcanoes.json'), JSON.stringify(o, null, 1)); console.log('ghi', out.length);
})();
