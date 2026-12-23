// Sinh landing/titanic/data/roles.json từ roles-src.js. Lời kể vai: id role-<vai>-<n> (n từ 1), role-<vai>-end (xem build-narration.js).
const fs = require('fs'), path = require('path'), { ROLES, SOURCES } = require('./roles-src.js');
const out = ROLES.map((r) => ({ id: r.id, icon: r.icon, name: r.name, who: r.who, night: r.night,
  stops: r.stops.map((s, i) => ({ n: i + 1, zone: s.zone, title: s.title, fact: s.fact, src: s.src, voice: 'role-' + r.id + '-' + (i + 1) })),
  end: { saved: r.end.saved, aboard: r.end.aboard, range: r.end.range, detail: { vi: r.end.dv, en: r.end.de }, src: r.end.src, voice: 'role-' + r.id + '-end' } }));
const note = 'Tour theo vai: nhân vật TỔNG HỢP, không phải người có thật. Sinh bởi scripts/titanic/build-roles.js từ roles-src.js; đừng sửa tay.';
fs.writeFileSync(path.join(__dirname, '..', '..', 'landing', 'titanic', 'data', 'roles.json'), JSON.stringify({ _note: note, sources: SOURCES, roles: out }, null, 1) + '\n');
console.log('roles:', out.length, 'vai,', out.reduce((n, r) => n + r.stops.length, 0), 'điểm');
