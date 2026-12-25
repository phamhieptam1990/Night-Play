// Bốn người mẫu pha 1. Tên target là của MakeHuman; asset = thư mục trong src/a. Trang phục đối chiếu ảnh tư liệu 1911-1912.
const M = (age, extra = []) => [['caucasian-male-young', 1 - age], ['caucasian-male-old', age], ['universal-male-young-averagemuscle-averageweight', 1 - age], ['universal-male-old-averagemuscle-averageweight', age], ...extra];
const F = [['caucasian-female-young', 1], ['universal-female-young-averagemuscle-averageweight', 1], ['chin-width-decr', 0.7], ['chin-height-decr', 0.35], ['head-oval', 0.6], ['nose-scale-horiz-decr', 0.4], ['mouth-upperlip-volume-incr', 0.4], ['mouth-lowerlip-volume-incr', 0.3]];
const skin = { young: 'young_caucasian_male/young_lightskinned_male_diffuse.png', mid: 'middleage_caucasian_male/middleage_lightskinned_male_diffuse.png', fem: 'young_caucasian_female' };
module.exports = [
  { id: 'quy-ong', height: 1.76, targets: M(0.35), skin: { file: skin.mid }, eyes: 'brownlight_eye', brow: 'eyebrow001', browTint: '#4a382a', browFade: 0.7, moustache: '#3a2a1c', hair: { asset: 'short02', tint: '#3a2a1e' },
    clothes: [{ asset: 'male_elegantsuit01', slot: 'main', paint: { mul: [0.95, 0.9, 0.86], grain: 0.12 } }, { asset: 'shoes04', slot: 'shoes', paint: { mul: [0.55, 0.5, 0.48] } }],
    hat: { asset: 'culturalibre_cl_bowler_hat', paint: { tint: '#1c1a19', grain: 0.14 } }, extras: ['chain'] },
  { id: 'quy-ba', height: 1.65, targets: F, skin: { dir: skin.fem }, eyes: 'brownlight_eye', brow: 'eyebrow001', browTint: '#6a4e3a', browFade: 0.45, hair: { asset: 'elvs_braid_bun', tint: '#4a2f1d' }, hair2: { asset: 'toigo_curled_under_bob', tint: '#4a2f1d' }, female: true,
    clothes: [{ asset: 'toigo_female_suit_2', slot: 'main', cutBelow: 'waist', paint: { tint: '#33293d', keepLight: 205, grain: 0.12 } }, { asset: 'toigo_long_full_skirt', slot: 'skirt', skirt: true, paint: { tint: '#2d2533', contrast: 0.08, grain: 0.14 } },
      { asset: 'toigo_ankle_boots_female', slot: 'shoes', paint: { tint: '#2a1d18' } }],
    hat: { asset: 'culturalibre_cl_don_quixote_hat', paint: { file: null, color: '#3a3040', grain: 0.22 } }, extras: ['flowers', 'sash', 'brooch'] },
  { id: 'tho-lo', height: 1.72, targets: M(0.05, []), skin: { file: skin.young, soot: 0.75, mul: [0.92, 0.84, 0.8] }, eyes: 'grey_eye', brow: 'eyebrow001', browTint: '#3a2a20', browFade: 0.75, hair: { asset: 'short04', tint: '#2a1f18' },
    clothes: [{ asset: 'toigo_basic_tucked_t-shirt', slot: 'main', puff: 0.05, paint: { tint: '#9a9284', grain: 0.2, soot: 0.6 } }, { asset: 'toigo_wool_pants', slot: 'skirt', paint: { tint: '#3d352c', grain: 0.35, soot: 0.45 } },
      { asset: 'shoes04', slot: 'shoes', paint: { tint: '#2b221c', soot: 0.4 } }],
    hat: { asset: 'elvs_male_flat_cap1', paint: { tint: '#3a342c', grain: 0.35 } }, extras: ['braces', 'neckcloth', 'shovel'] },
  { id: 'si-quan', height: 1.78, targets: M(0.45), skin: { file: skin.mid, mul: [1.0, 0.96, 0.94] }, eyes: 'bluegreen_eye', brow: 'eyebrow001', browTint: '#5a4230', browFade: 0.7, hair: { asset: 'short04', tint: '#4a3524' },
    clothes: [{ asset: 'toigo_male_double-breasted_suit', slot: 'main', paint: { tint: '#171d30', keepLight: 185, contrast: 0.55, grain: 0.14 } }, { asset: 'shoes04', slot: 'shoes', paint: { mul: [0.3, 0.3, 0.32] } }],
    extras: ['cap', 'buttons', 'stripes'] }
];
