// Huy hiệu hộ chiếu: định nghĩa + cách tính tiến độ. test(P) trả {cur, max}. P = trình đọc dấu (P.has(kind,id), P.count(kind), P.conts()).
const PLANETS = ['sao-thuy', 'sao-kim', 'trai-dat', 'sao-hoa', 'sao-moc', 'sao-tho', 'sao-thien-vuong', 'sao-hai-vuong'];
const GIANTS = ['sao-moc', 'sao-tho', 'sao-thien-vuong', 'sao-hai-vuong'];
export const BODY_IDS = ['mat-troi', 'sao-thuy', 'sao-kim', 'trai-dat', 'mat-trang', 'sao-hoa', 'ceres', 'vesta', 'bennu', 'sao-moc', 'europa', 'io', 'sao-tho', 'titan', 'sao-thien-vuong', 'sao-hai-vuong', 'sao-diem-vuong', 'ganymede', 'callisto', 'enceladus', 'triton', 'charon', 'phobos', 'deimos', 'eris', 'haumea', 'makemake', 'sao-choi-67p'];
export const CONTINENTS = ['AS', 'EU', 'AF', 'NA', 'SA', 'OC'];
const all = (P, ids) => ({ cur: ids.filter((i) => P.has('body', i)).length, max: ids.length });
const one = (ok) => ({ cur: ok ? 1 : 0, max: 1 });
// icon: tên trong vt-passport-glyphs (badgeGlyph). hue: màu mực
export const BADGES = [
  { id: 'first', icon: 'rocket', hue: 0, test: (P) => one(P.total() > 0) },
  { id: 'sun', icon: 'sun', hue: 1, test: (P) => one(P.has('body', 'mat-troi')) },
  { id: 'moon', icon: 'moon', hue: 2, test: (P) => one(P.has('body', 'mat-trang')) },
  { id: 'mars', icon: 'mars', hue: 3, test: (P) => one(P.has('body', 'sao-hoa')) },
  { id: 'planets', icon: 'planets', hue: 0, test: (P) => all(P, PLANETS) },
  { id: 'giants', icon: 'giant', hue: 4, test: (P) => all(P, GIANTS) },
  { id: 'cosmos', icon: 'galaxy', hue: 5, test: (P) => all(P, BODY_IDS) },
  { id: 'home', icon: 'home', hue: 3, test: (P) => one(P.has('country', 'VNM')) },
  { id: 'citizen', icon: 'globe', hue: 2, test: (P) => ({ cur: Math.min(10, P.count('country')), max: 10 }) },
  { id: 'continents', icon: 'compass', hue: 4, test: (P) => ({ cur: P.conts().length, max: 6 }) },
  { id: 'walker', icon: 'street', hue: 1, test: (P) => ({ cur: Math.min(10, P.count('mly')), max: 10 }) },
  { id: 'halong', icon: 'junk', hue: 2, test: (P) => one(P.has('place', 'halong')) },
  { id: 'hunter', icon: 'spark', hue: 5, test: (P) => ({ cur: Math.min(3, P.count('event')), max: 3 }) }
];
export const evalBadge = (b, P) => { const r = b.test(P); return { ...r, done: r.cur >= r.max }; };
