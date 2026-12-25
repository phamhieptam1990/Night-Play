// Người pha 2: khách hạng nhì, hạng ba, trang phục dạ tiệc, người làm trên tàu, hai trẻ em. Cùng dây chuyền với spec.js.
// Trang phục đối chiếu ảnh tư liệu 1911-1912. Không dựng theo người có thật.
const G = require('./garments');
const M = (age, extra = []) => [['caucasian-male-young', 1 - age], ['caucasian-male-old', age],
  ['universal-male-young-averagemuscle-averageweight', 1 - age], ['universal-male-old-averagemuscle-averageweight', age], ...extra];
const F = (age, extra = []) => [['caucasian-female-young', 1 - age], ['caucasian-female-old', age], ['universal-female-young-averagemuscle-averageweight', 1],
  ['chin-width-decr', 0.5], ['head-oval', 0.4], ...extra];
// trẻ khoảng 8 tuổi: tỉ lệ đầu/thân/chân của target trẻ em MakeHuman (src/child)
const KID = (sex) => [[`../../child/caucasian-${sex}-child`, 1], [`../../child/universal-${sex}-child-averagemuscle-averageweight`, 1]];
const skin = { young: 'young_caucasian_male/young_lightskinned_male_diffuse.png', mid: 'middleage_caucasian_male/middleage_lightskinned_male_diffuse.png', fem: 'young_caucasian_female' };
const boots = (mul) => ({ asset: 'shoes04', slot: 'shoes', paint: { mul } });
const ladyBoots = { asset: 'toigo_ankle_boots_female', slot: 'shoes', paint: { tint: '#1a1516' } };
const jacket = (tint, grain = 0.14, contrast = 0.25) => ({ asset: 'male_elegantsuit01', slot: 'main', paint: { tint, grain, contrast } });
const bodice = (tint, grain = 0.12) => ({ asset: 'toigo_female_suit_2', slot: 'main', cutBelow: 'waist', margin: 0.3,
  drop: (n, lo, hi) => n <= 150 || (hi[0] - lo[0] < 0.7 && hi[2] > 1.2), paint: { tint, contrast: 0.12, grain } });
const longSkirt = (tint, grain = 0.14) => ({ asset: 'toigo_long_full_skirt', slot: 'skirt', skirt: true, paint: { tint, contrast: 0.06, grain } });
const seams = (L) => G.seams([[0.75, L.waist + 0.15, 1.25, L.waist + 0.2], [-0.75, L.waist + 0.15, -1.25, L.waist + 0.2]]);
const plain = (folds, crease) => (L) => ({ folds, crease, main: [seams(L)] });

const man = (o) => ({ neckline: [-0.74, -0.4], skin: { file: skin.mid }, eyes: 'brownlight_eye', under: '#d9d4c8', browTint: '#52402f', hairTint: '#4a3526', extras: [], ...o });
const woman = (o) => ({ neckline: [-0.74, -0.34], female: true, height: 1.63, targets: F(0.25), skin: { dir: skin.fem, mul: [0.95, 0.9, 0.87] },
  eyes: 'brownlight_eye', under: '#e6dfce', browTint: '#6a4c36', hairTint: '#55361f', extras: [], ...o });
// cổ áo chung: y = mặc định, o = đè lên
const yoke = (o) => ({ height: 0.34, snug: true, gap: 0.13, collar: '#e8e5dc', collarShade: '#d3d0c6', shirt: '#e6e2d8', v: 0.46, brk: -0.95, lapel: 0.3, fall: 0.18, seam: '#14131a', ...o });

const second = man({ id: 'khach-hai-nam', height: 1.73, targets: M(0.25), stubble: 0.07,
  clothes: [jacket('#6a5138', 0.22), boots([0.55, 0.45, 0.4])],
  yoke: yoke({ tie: '#26303a', coat: '#6a5138', lapelColor: '#78603f', seam: '#2e2216' }), style: plain(1.15, true) });
const secondF = woman({ id: 'khach-hai-nu', targets: F(0.35), clothes: [bodice('#cfc8b8'), longSkirt('#2c3446'), ladyBoots], extras: ['bun', 'sash', 'brooch'],
  yoke: yoke({ height: 0.42, gap: 0, lace: true, collar: '#e6dfcc', shirt: '#d9d2c0', coat: '#cfc8b8', lapelColor: '#bfb7a5', seam: '#8a8272', lapel: 0.18 }),
  style: (L) => ({ folds: 0.8, main: [] }) });
const third = man({ id: 'khach-ba-nam', height: 1.71, targets: M(0.2), skin: { file: skin.young, mul: [0.95, 0.88, 0.84] }, eyes: 'grey_eye', stubble: 0.11,
  clothes: [jacket('#5a5244', 0.5, 0.35), boots([0.45, 0.38, 0.32])],
  hat: { asset: 'elvs_male_flat_cap1', paint: { tint: '#544a3c', grain: 0.45 }, lift: 0.07, grow: 1.04 },
  yoke: yoke({ height: 0.2, gap: 0.2, collar: '#b9b09b', collarShade: '#a39a86', shirt: '#b4ab97', v: 0.34, brk: -0.6,
    vest: '#4a3a30', open: (L) => [[L.waist - 0.5, 0.1], [L.shY - 0.6, 0.34], [L.neckY, 0.44]],
    lapel: 0.24, fall: 0.22, coat: '#5a5244', lapelColor: '#665d4d', seam: '#2a251c' }),
  style: (L) => ({ folds: 1.4, main: [seams(L)] }) });
const thirdF = woman({ id: 'khach-ba-nu', height: 1.6, skin: { dir: skin.fem, mul: [0.93, 0.86, 0.82] }, hairTint: '#3f2a1a',
  clothes: [bodice('#6d5747', 0.35), longSkirt('#4a4a3c', 0.34), ladyBoots], extras: ['bun', 'sash'],
  yoke: yoke({ height: 0.24, gap: 0, collar: '#a99c84', shirt: '#6d5747', coat: '#6d5747', lapelColor: '#6d5747', lapel: 0, v: 0, shawl: '#7d3f34', seam: '#3a2a22' }),
  style: () => ({ folds: 1.2, main: [] }) });
const eveMan = man({ id: 'da-tiec-nam', height: 1.77, targets: M(0.3), moustache: '#3a2818', hairTint: '#33241a', stubble: 0.05,
  clothes: [jacket('#1b1b22', 0.06, 0.2), boots([0.2, 0.2, 0.22])], extras: ['tails', 'whitevest'],
  yoke: yoke({ wings: true, bow: '#fbfaf5', bowEdge: '#77746c', bowSize: 1.35, open: () => [], v: 0.34, brk: -1.7, shirt: '#f4f2eb', coat: '#1b1b22',
    lapelColor: '#3b3b4a', lapel: 0.24, seam: '#05050a', studs: '#8a8578' }),
  style: (L) => ({ folds: 0.9, crease: true, main: [] }) });
const eveWoman = woman({ id: 'da-tiec-nu', height: 1.66, targets: F(0.1), neckline: [-0.98, -0.5], gloves: '#efeadd', noLash: false,
  clothes: [bodice('#7c2038', 0.05), longSkirt('#72192f', 0.05), ladyBoots], extras: ['bun', 'sash', 'plume', 'pearls'],
  yoke: yoke({ noCollar: true, pearls: '#f3ecdc', gap: 0, shirt: '#7c2038', coat: '#7c2038', lapelColor: '#7c2038', lapel: 0, v: 0, lace: false, collar: '#7c2038', seam: '#3d0d1b' }),
  style: (L) => ({ folds: 0.6, main: [G.gown(L)], yoke: [G.gown(L)], skirt: [G.overskirt(L)] }) });
const steward = man({ id: 'phuc-vu', height: 1.74, targets: M(0.1), skin: { file: skin.young }, hairTint: '#2e2016', stubble: 0.04,
  clothes: [jacket('#e4e1d8', 0.05, 0.3), boots([0.2, 0.2, 0.22])], extras: ['tray', 'buttons'],
  yoke: yoke({ wings: true, bow: '#111116', brk: -0.55, v: 0.3, shirt: '#f3f1ea', coat: '#e4e1d8', lapelColor: '#eeebe2', lapel: 0.2, fall: 0.1, seam: '#8c897f' }),
  style: (L) => ({ folds: 0.8, crease: true, main: [G.lower(L.waist - 0.1, '#1c1c22')] }) });
const chef = man({ id: 'dau-bep', height: 1.73, targets: M(0.55), moustache: '#4a3626', stubble: 0.08,
  clothes: [{ asset: 'toigo_male_double-breasted_suit', slot: 'main', drop: (n, lo, hi) => n <= 150 || (hi[1] > 6.6 && n < 1000),
    paint: { tint: '#e9e6dd', contrast: 0.25, grain: 0.06 } }, boots([0.25, 0.23, 0.22])],
  extras: ['buttons', 'apron', 'toque'],
  yoke: yoke({ gap: 0, collar: '#f1eee6', shirt: '#e9e6dd', coat: '#e9e6dd', lapelColor: '#e2dfd5', lapel: 0, v: 0, seam: '#9a968a' }),
  style: (L) => ({ folds: 1.0, main: [G.lower(L.waist - 0.1, '#33343c')] }) });
const sailor = man({ id: 'thuy-thu', height: 1.75, targets: M(0.2), skin: { file: skin.young, mul: [0.93, 0.85, 0.8] }, eyes: 'grey_eye', stubble: 0.12,
  clothes: [jacket('#1f2b4a', 0.45, 0.1), boots([0.25, 0.23, 0.22])], extras: ['sailorcap'],
  yoke: yoke({ height: 0.4, gap: 0, collar: '#1f2b4a', collarShade: '#18223c', shirt: '#1f2b4a', coat: '#1f2b4a', lapelColor: '#1f2b4a', lapel: 0, v: 0, seam: '#10172c' }),
  style: (L) => ({ folds: 1.2, main: [G.rib(L.waist - 0.15)] }) });
const boy = man({ id: 'be-trai', height: 1.3, targets: KID('male'), skin: { file: skin.young }, hairTint: '#6a4526', browTint: '#6a4a30', stubble: 0, child: true,
  clothes: [jacket('#4f4c46', 0.4, 0.3), boots([0.3, 0.25, 0.22])],
  hat: { asset: 'elvs_male_flat_cap1', paint: { tint: '#3f3b36', grain: 0.45 }, lift: 0.05, grow: 1.05 }, extras: [],
  yoke: yoke({ height: 0.22, gap: 0.1, collar: '#ece8dd', shirt: '#e4e0d4', tie: '#5a2a30', coat: '#4f4c46', lapelColor: '#5c5952', lapel: 0.22, seam: '#24221f' }),
  style: (L) => ({ folds: 1.2, main: [G.stockings(L, '#2a2624')] }) });
const girl = woman({ id: 'be-gai', height: 1.28, targets: KID('female'), child: true, hem: 0.42, hairTint: '#7a4e28', browTint: '#7a5836',
  clothes: [bodice('#3e5a78', 0.2), longSkirt('#3e5a78', 0.2), ladyBoots, { asset: 'toigo_curled_under_bob', slot: 'hair', hair: true }], extras: ['ribbon', 'sash'],
  yoke: yoke({ height: 0.2, gap: 0, lace: true, collar: '#efeade', shirt: '#3e5a78', coat: '#3e5a78', lapelColor: '#3e5a78', lapel: 0, v: 0, seam: '#26394f' }),
  style: () => ({ folds: 0.9, main: [] }) });
module.exports = [second, secondF, third, thirdF, eveMan, eveWoman, steward, chef, sailor, boy, girl];
