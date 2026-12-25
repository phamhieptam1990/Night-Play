// Đợt B3 (25/12): các loài còn lại. from = dựng từ mô hình đang có của khu; uid = tệp đã tải vào luu-phien-24-12/tim-3d-b3.
const C = require('./b3-cat.js'), R = require('./b3-raptor.js'), B = require('./b3-birds.js'), V = require('./b3-cave.js'), F = require('./b3-flyers.js'), { unskin } = require('./unskin.js'), { paint } = require('./paint.js');
const rx = (id, more) => ({ id, zone: 'rung-xanh', ...more });
const bt = (id, more) => ({ id, zone: 'bau-troi', ...more });
const eagle = { uid: '1d1ca28411b942038ee0a5bd66e11417', flat: true, pre: 400000, fwd: '-z', tex: 1024,
  note: ['Dựng từ mô hình đại bàng (cùng họ), vẽ lại màu lông và chỉnh dáng.', 'Built from an eagle model (same family), repainted and re-shaped.'] };
const n = (vi, en) => [vi, en];

const wader = (from) => ({ uid: 'ef5527f09835443b9ca5b7abd777a14e', flat: true, pre: 120000, fwd: '-x', note: from });
const near = ['Dựng từ bản quét choắt mỏ thẳng (họ gần), chỉnh mỏ, chân, màu lông.', 'Built from a bar-tailed godwit scan (close relative), bill, legs and plumage changed.'];

const ld = (id, more) => ({ id, zone: 'long-dat', fwd: '+z', ...more });
const dd = (id, more) => ({ id, zone: 'dai-duong', ...more });
const axo = { uid: '34ee556e44a24743862ef990c44b8f53', flat: true, pre: 150000 };
const axoNote = (vi, en) => n(vi, en);

// dơi từ mô hình dơi muỗi; chim bay từ mòng biển / chim sẻ của khu Bầu Trời (giữ hoạt ảnh vỗ cánh). len = sải cánh.
const batNote = n('Dựng từ mô hình dơi muỗi (khác họ), chỉnh tai, mũi, cánh và màu lông.', 'Built from a small vesper bat model (another family), ears, nose, wings and fur changed.');
const sparNote = (vi, en) => n('Dựng từ mô hình chim sẻ (' + vi + '), chỉnh cánh, đuôi và màu lông.', 'Built from a sparrow model (' + en + '), wings, tail and plumage changed.');
const bats = (zone, id, apply, len) => ({ id, zone, from: ['bau-troi', 'doi-muoi'], fwd: '+x', len, apply, note: batNote });
const spar = (zone, id, apply, len, note) => ({ id, zone, from: ['bau-troi', 'chim-se'], fwd: '+z', len, apply, note });
const swiftN = sparNote('khác bộ', 'another order'), songN = sparNote('cùng bộ Sẻ', 'same order, songbirds');

module.exports = [
  bats('bau-troi', 'doi-la-mui-lon', F.roundleaf, 0.45), bats('long-dat', 'doi-nep-mui', F.roundleaf, 0.45),
  bats('bau-troi', 'doi-duoi-tu-do', F.freetail, 0.32), bats('long-dat', 'doi-duoi-tu-do', F.freetail, 0.3),
  bats('long-dat', 'doi-canh-dai', F.longwing, 0.3), bats('long-dat', 'doi-stoliczka', F.trident, 0.25),
  bt('hai-au-lon', { from: ['bau-troi', 'mong-bien'], fwd: '+z', len: 3.5, apply: F.albatross,
    note: n('Dựng từ mô hình mòng biển (khác bộ), kéo dài cánh, chỉnh mỏ và màu lông.', 'Built from a gull model (another order), longer wings, bill and plumage changed.') }),
  spar('bau-troi', 'en-nha', F.swallow, 0.33, songN), spar('bau-troi', 'yen-hang', F.swiftlet, 0.3, swiftN), spar('long-dat', 'yen-hang', F.swiftlet, 0.3, swiftN),
  spar('bau-troi', 'yen-himalaya', F.houseSwift, 0.3, swiftN), spar('bau-troi', 'yen-thuong', F.commonSwift, 0.4, swiftN),
  spar('rung-xanh', 'chao-mao', F.bulbul, 0.25, songN), spar('rung-xanh', 'khuou-mao-trang', F.thrush, 0.34, songN),
  rx('bao-gam', { from: ['rung-xanh', 'bao-dom'], len: 1.9, fwd: '+z', apply: C.cloudedLeopard,
    note: n('Dựng từ mô hình báo đốm Mỹ (họ gần), vẽ lại hoa văn mây.', 'Built from a jaguar model, a close relative, repainted with clouded markings.') }),
  rx('ech-cay-mep-trang', { uid: 'bea584bc5609441f9313ca80fa8bf02e', flat: true, pre: 150000, len: 0.07, span: 0.1, fwd: '-x', apply: C.whippingFrog,
    note: n('Dựng từ bản quét ếch cây rừng Nhật Bản (cùng họ Rhacophoridae), vẽ lại màu da.', 'Built from a scan of a Japanese tree frog (same family), repainted.') })
  ,
  rx('dai-bang-den', { ...eagle, len: 0.75, span: 1.6, apply: R.blackEagle }),
  rx('dai-bang-vuong-mien', { ...eagle, len: 0.9, span: 1.7, apply: R.crowned }),
  bt('dieu-hau-den', { ...eagle, len: 1.45, apply: R.blackKite }),
  bt('ken-ken-rau', { ...eagle, len: 2.7, apply: R.bearded }),
  rx('vet-amazon', { from: ['rung-xanh', 'vet-do-ara'], len: 0.4, span: 0.62, fwd: '+z', apply: B.amazon,
    note: n('Dựng từ mô hình vẹt đỏ Nam Mỹ (họ gần), rút ngắn đuôi và tô màu vẹt Amazon.', 'Built from a scarlet macaw model, a close relative, tail shortened and repainted.') }),
  bt('choat-moi-thang-duoi-van', { ...wader(['Bản quét mẫu vật đúng loài (Bảo tàng Auckland), tô lại màu lông.', 'Scan of the same species (Auckland Museum), repainted.']), len: 0.4, apply: B.godwit }),
  bt('choat-lon-mo-vang', { ...wader(near), len: 0.32, apply: B.greenshank }),
  bt('re-mo-thia', { ...wader(near), len: 0.16, apply: B.spoonbilled }),
  rx('ga-loi-trang', { uid: '6f6b31816ac245aa8b849be2ed299fb8', flat: true, len: 1.1, fwd: '+z', apply: V.silverPheasant,
    note: n('Dựng từ mô hình gà trống (cùng họ Trĩ), chỉnh đuôi, mào và màu lông.', 'Built from a rooster model (same pheasant family), tail, crest and plumage changed.') }),
  ld('kyong-mu-texas', { ...axo, len: 0.12, apply: V.texasBlind, note: n('Dựng từ mô hình kỳ giông Mexico (khác họ), chỉnh dáng và màu da.', 'Built from an axolotl model (a different family), re-shaped and repainted.') }),
  ld('olm', { ...axo, len: 0.27, apply: V.olm, note: n('Dựng từ mô hình kỳ giông Mexico (khác họ), kéo dài thân, đổi màu da.', 'Built from an axolotl model (a different family), body lengthened and repainted.') }),
  ld('ca-mu-mexico', { uid: '2fabf5db754746b7b81ebfa0bbe99161', len: 0.09, apply: V.caveFish, fwd: '+z',
    note: n('Dựng từ mô hình cá neon (cùng họ), bỏ mắt và đổi màu.', 'Built from a neon tetra model (same family), eyes removed and repainted.') }),
  ld('nhen-hang', { uid: '88711ad10ac04174a56f6e9d6f8cb474', flat: true, pre: 60000, len: 0.05, fwd: '-x', apply: V.caveSpider,
    note: n('Dựng từ bản quét nhện vàng (họ gần), chỉnh bụng và màu.', 'Built from a golden orb weaver scan, a related spider, abdomen and colours changed.') }),
  ld('cho-dong-co', { uid: '6b18de09abe1422396c7eb649e76e302', len: 0.35, apply: (doc) => { unskin(doc, 2, 0.5); V.shortTail(doc); },
    note: n('Mô hình cầy thảo nguyên (đúng nhóm loài), giữ một tư thế đứng.', 'Prairie dog model, held in a standing pose.') }),
  dd('tom-mu-thuy-nhiet', { uid: '097bfa2ffe1c4bc59bdab22c4203991b', flat: true, pre: 100000, len: 0.06, fwd: '-x', apply: V.ventShrimp,
    note: n('Dựng từ bản quét tôm càng nước ngọt (họ xa hơn), chỉnh giáp, càng và màu.', 'Built from a freshwater prawn scan (a more distant relative), re-shaped and repainted.') }),
  dd('tao-be-khong-lo', { uid: '22f71d83535c41c1bfa12b2d3e64af0e', len: 45,
    ...n('Mô hình minh hoạ tảo bẹ khổng lồ (cây non, thu nhỏ).', 'Illustrative giant kelp model (a young plant).'), apply: async (doc) => {
    await paint(doc, (p, o, d) => [o[0] * 1.35 + 30, o[1] * 1.15 + 16, o[2] * 0.55], { size: 512 });
    for (const m of doc.getRoot().listMaterials()) m.setAlphaMode('MASK').setAlphaCutoff(0.2).setDoubleSided(true);
  } })
];
