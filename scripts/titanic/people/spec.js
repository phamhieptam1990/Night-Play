// Bốn người mẫu pha 1. Tên target là của MakeHuman; asset = thư mục trong src/a. Trang phục đối chiếu ảnh tư liệu 1911-1912.
// style(L): cách vẽ quần áo (L = mốc trên cơ thể, đơn vị dm): front = ve áo / cổ V / gi-lê, braces = dây đeo, folds = độ nếp.
const G = require('./garments');
const M = (age, extra = []) => [['caucasian-male-young', 1 - age], ['caucasian-male-old', age],
  ['universal-male-young-averagemuscle-averageweight', 1 - age], ['universal-male-old-averagemuscle-averageweight', age], ...extra];
const F = [['caucasian-female-young', 0.7], ['caucasian-female-old', 0.3], ['universal-female-young-averagemuscle-averageweight', 1], ['chin-width-decr', 0.7],
  ['chin-height-decr', 0.35], ['head-oval', 0.6], ['nose-scale-horiz-decr', 0.4], ['mouth-upperlip-volume-incr', 0.25], ['mouth-lowerlip-volume-incr', 0.2]];
const skin = { young: 'young_caucasian_male/young_lightskinned_male_diffuse.png', mid: 'middleage_caucasian_male/middleage_lightskinned_male_diffuse.png', fem: 'young_caucasian_female' };

// mảnh khuy: rất ít tam giác
const buttons = (n) => n <= 150;
const gentOpen = (L) => [[L.waist - 0.75, 0.05], [L.waist - 0.45, 0.26], [L.waist + 0.3, 0.45], [L.waist + 1.4, 0.36], [L.shY - 0.9, 0.36], [L.neckY, 0.54]];
const gentleman = {
  id: 'quy-ong', neckline: [-0.74, -0.4], height: 1.76, targets: M(0.35), skin: { file: skin.mid }, eyes: 'brownlight_eye', under: '#d9d4c8',
  browTint: '#52402f', hairTint: '#4a3526', moustache: '#47321f', stubble: 0.06,
  clothes: [{ asset: 'male_elegantsuit01', slot: 'main', paint: { tint: '#5b5450', contrast: 0.25, grain: 0.14 } },
    { asset: 'shoes04', slot: 'shoes', paint: { mul: [0.55, 0.5, 0.48] } }],
  hat: { make: 'bowler' }, extras: ['chain', 'vestbuttons'],
  yoke: { height: 0.36, snug: true, gap: 0.16, wings: true, collar: '#e8e4da', collarShade: '#d5d0c4', shirt: '#ddd8cc', tie: '#6a2a36', vest: '#8d7553', open: (L) => gentOpen(L),
    v: 0.46, brk: -1.05, shirtBrk: -0.8, lapel: 0.34, fall: 0.2, coat: '#5b5450', lapelColor: '#6b635d', seam: '#2e2926' },
  style: (L) => ({ folds: 1.1, crease: true, main: [G.front({ top: L.neckY - 0.33, brk: L.shY - 1.05, v: 0.5, shirt: '#ddd8cc', tie: '#4a2630', lapel: 0.3,
    open: gentOpen(L), vest: '#8d7553', pocket: L.waist + 0.62 }),
  G.seams([[0.75, L.waist + 0.15, 1.25, L.waist + 0.2], [-0.75, L.waist + 0.15, -1.25, L.waist + 0.2], [0.55, L.shY - 0.75, 1.0, L.shY - 0.68]])] })
};
const lady = {
  id: 'quy-ba', neckline: [-0.74, -0.34], height: 1.65, targets: F, skin: { dir: skin.fem, mul: [0.95, 0.91, 0.88] }, eyes: 'brownlight_eye', under: '#e6dfce', female: true,
  browTint: '#6a4c36', hairTint: '#55361f',
  clothes: [{ asset: 'toigo_female_suit_2', slot: 'main', cutBelow: 'waist', drop: (n, lo, hi) => buttons(n) || (hi[0] - lo[0] < 0.7 && hi[2] > 1.2),
    paint: { tint: '#4c3a5c', contrast: 0.15, grain: 0.12 } },
    { asset: 'toigo_long_full_skirt', slot: 'skirt', skirt: true, paint: { tint: '#413350', contrast: 0.06, grain: 0.14 } },
    { asset: 'toigo_ankle_boots_female', slot: 'shoes', paint: { tint: '#1a1516' } }],
  hat: { make: 'picture' }, extras: ['millinery', 'bun', 'sash', 'brooch'],
  yoke: { height: 0.5, gap: 0, lace: true, collar: '#e9e1cd', shirt: '#e8e0cc', v: 0.42, brk: -1.25, lapel: 0.27, fall: 0.17,
    coat: '#4c3a5c', lapelColor: '#5b476c', seam: '#2b2035', studs: '#cdbf9c' },
  style: (L) => ({ folds: 0.8, main: [G.front({ top: L.neckY - 0.3, brk: L.shY - 1.25, v: 0.42, shirt: '#e8e0cc', lapel: 0.27 }),
    G.seams([[0.6, L.shY - 0.9, 0.42, L.waist], [-0.6, L.shY - 0.9, -0.42, L.waist]])] })
};
const stoker = {
  id: 'tho-lo', neckline: [-0.7, -0.36], height: 1.72, targets: M(0.05), skin: { file: skin.young, mul: [0.93, 0.85, 0.81] }, eyes: 'grey_eye', under: '#8d857a',
  browTint: '#3a2a20', hairTint: '#33261c', stubble: 0.12, soot: 0.36,
  clothes: [{ asset: 'toigo_basic_tucked_t-shirt', slot: 'main', puff: 0.09, paint: { tint: '#a39b8b', grain: 0.2, soot: 0.45 } },
    { asset: 'toigo_wool_pants', slot: 'skirt', puff: 0.045, paint: { tint: '#4a4137', grain: 0.35, soot: 0.35 } },
    { asset: 'shoes04', slot: 'shoes', paint: { tint: '#2b221c', soot: 0.4 } }],
  hat: { asset: 'elvs_male_flat_cap1', paint: { tint: '#48413a', grain: 0.35 }, lift: 0.07, grow: 1.04 }, extras: ['scarf', 'shovel'],
  style: (L) => ({ folds: 1.15, main: [G.braces(L, '#4a2e1c')], pants: [G.braces(L, '#4a2e1c')] })
};
const officer = {
  id: 'si-quan', neckline: [-0.74, -0.4], height: 1.78, targets: M(0.45), skin: { file: skin.mid, mul: [1.0, 0.96, 0.94] }, eyes: 'grey_eye', under: '#e4e0d6',
  browTint: '#5c4533', hairTint: '#55402d', stubble: 0.05,
  clothes: [{ asset: 'toigo_male_double-breasted_suit', slot: 'main', drop: (n, lo, hi) => buttons(n) || (hi[1] > 6.6 && n < 1000), paint: { tint: '#252e4a', contrast: 0.2, grain: 0.12 } },
    { asset: 'shoes04', slot: 'shoes', paint: { mul: [0.3, 0.3, 0.32] } }],
  extras: ['cap', 'buttons', 'stripes'],
  yoke: { height: 0.34, snug: true, gap: 0.13, wings: true, collar: '#e8e5dc', collarShade: '#d3d0c6', shirt: '#e6e2d8', tie: '#15161d', v: 0.46, brk: -0.85, lapel: 0.36, fall: 0.2,
    coat: '#252e4a', lapelColor: '#2f395a', seam: '#10142a' },
  style: (L) => ({ folds: 1.0, crease: true, main: [G.front({ top: L.neckY - 0.33, brk: L.shY - 0.85, v: 0.5, shirt: '#e6e2d8', tie: '#0e0f14', lapel: 0.34 }),
    G.seams([[-0.72, L.shY - 0.8, -0.72, L.waist - 0.6], [0.6, L.waist - 0.05, 1.2, L.waist], [-0.9, L.waist - 0.05, -1.3, L.waist]])] })
};
module.exports = [gentleman, lady, stoker, officer, ...require('./spec2')];
