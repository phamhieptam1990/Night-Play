// Đợt B2 (25/12): loài nổi tiếng. live: true = ghi thẳng vào landing/<zone>/models. Không có apply = dùng nguyên mô hình đúng loài.
const B = require('./birds2.js'), { recolor, dropSmall } = require('./tex.js'), { agamemnon, PHOTO } = require('./butterfly.js');
const { worm } = require('./worm.js'), { silverback } = require('./saddle.js');
const vn = (vi, en) => ({ vi, en });
const z = (zone) => (id, more) => ({ id, zone, live: true, ...more });
const bt = z('bau-troi'), ld = z('long-dat'), rx = z('rung-xanh');
const condor = { uid: 'edb643dfa3ca41ec88860898eebab2de', apply: null, fwd: '+z',
  note: vn('Dựng từ mô hình thần ưng Andes (khác họ), vẽ lại màu lông và chỉnh dáng lượn.', 'Built from an Andean condor model (a different family), repainted and re-posed.') };
const OWN = { title: 'Giun đất Night Play', author: 'Night Play', license: 'CC0', url: 'https://nightplay.vn/long-dat/nguon/' };

module.exports = [
  rx('khi-dot-tay', { uid: 'ad28003205884841a028e80edb4089ef', len: 1.7, fwd: '+z', apply: silverback,
    note: vn('Mảng lông bạc ở lưng và hông được tô thêm theo ảnh thật.', 'The silver saddle on the back and hips was painted on after real photos.') }),
  bt('ken-ken-griffon', { ...condor, len: 2.6, apply: B.griffon }),
  bt('ken-ken-himalaya', { ...condor, len: 2.9, apply: B.himalaya }),
  bt('ken-ken-ruppell', { ...condor, len: 2.6, apply: B.ruppell }),
  bt('seu-co-dau', { uid: 'c207f839b5ad4f8eb5605c166fe6d790', len: 1.8, pre: 400000, apply: B.demoiselle,
    note: vn('Dựng từ mô hình sếu trắng Bắc Mỹ, họ gần, vẽ lại màu lông.', 'Built from a whooping crane model, a close relative, repainted.') }),
  bt('thien-nga-hu', { uid: 'b856c4f123694de3814645223fa3147a', len: 1.5, fwd: '-x', apply: B.whooper,
    note: vn('Dựng từ bản quét thiên nga nhỏ (Cygnus columbianus), họ gần, vẽ lại mỏ.', 'Built from a scan of a Bewick’s swan, a close relative, with the bill repainted.') }),
  bt('buom-phuong-polytes', { uid: '385ccfe9f8c24e9b977f83270517e1df', len: 0.09, fwd: '-z', rotX: -90, apply: dropSmall }),
  bt('buom-phuong-agamemnon', { uid: '1703090aca97406386fbf1e246d2db22', len: 0.08, fwd: '-z', rotX: -90, apply: async (doc) => { await dropSmall(doc); await agamemnon(doc); }, photo: PHOTO,
    note: vn('Cánh cắt từ ảnh thật của Atanu Bose (CC BY-SA 4.0), thân và chân từ bản quét bướm cùng chi (Graphium doson).',
      'Wings cut from a photograph by Atanu Bose (CC BY-SA 4.0); body and legs from a scan of a related butterfly (Graphium doson).') }),
  ld('de-dui', { uid: 'acaa7ae41665434bb5abf76335c295db', len: 0.04, fwd: '-x', apply: dropSmall }),
  ld('kien-lua-nhiet-doi', { uid: 'bee0573cb3064e7b96ae641030967223', len: 0.006, fwd: '+z', apply: (doc) => recolor(doc, (c) => [c[0] * 1.75 + 12, c[1] * 1.9 + 8, c[2] * 1.5 + 4].map((v) => Math.min(255, Math.round(v)))),
    note: vn('Mô hình kiến lửa đỏ (Solenopsis invicta), cùng chi.', 'A red imported fire ant model (Solenopsis invicta), same genus.') }),
  ld('giun-que', { own: OWN, len: 0.12, fwd: '-z', apply: worm({ radius: 0.019, dorsal: [122, 56, 66], ventral: [184, 118, 116], band: [176, 100, 92], bend: 1.15 }),
    note: vn('Mô hình tự dựng theo ảnh thật.', 'Modelled by us after real photographs.') }),
  ld('giun-dat-lumbricus', { own: OWN, len: 0.2, fwd: '-z', apply: worm({ radius: 0.022, dorsal: [108, 46, 36], ventral: [166, 104, 86], band: [156, 80, 58] }),
    note: vn('Mô hình tự dựng theo ảnh thật.', 'Modelled by us after real photographs.') }),
  ld('tho-chau-au', { uid: '99fb4b940bb94a3da11d0faad08d32e4', len: 0.45, fwd: '+z', tris: 30000 }),
];
