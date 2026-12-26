// Loài dựng từ mô hình họ gần. uid: mô hình gốc Sketchfab (giấy phép đọc lại khi tải); apply: sửa lưới/màu; len: cỡ lớn nhất của mô hình (m).
const fs = require('fs'), path = require('path');
const { langur, macaque } = require('./primates.js'), { egret, sarus, seaEagle, spoonbill } = require('./birds.js');
const photo = (zone, id) => (root) => {
  const all = JSON.parse(fs.readFileSync(path.join(root, 'landing', zone, 'data', 'photos.json'), 'utf8')), v = [].concat(all[id] || [])[0];
  return v && { title: v.title, author: v.author, license: v.license, sourceUrl: v.sourceUrl };
};
const near = (vi, en) => ({ vi: 'Dựng từ mô hình ' + vi + ', họ gần.', en: 'Built from a model of a close relative: ' + en + '.' });
const bt = (id, more) => ({ id, zone: 'bau-troi', ref: photo('bau-troi', id), ...more });
const rx = (id, more) => ({ id, zone: 'rung-xanh', ref: photo('rung-xanh', id), ...more });

module.exports = [
  ...require('./picks-b2.js'),
  rx('khi-duoi-dai', { uid: '0524eadc8a8a4e728eec2e791ac922c5', len: 0.72, fwd: '+z', apply: macaque, note: near('một loài khỉ cùng chi Macaca', 'another Macaca monkey') }),
  ...[['voc-mong-trang', 1.45], ['voc-cha-va-chan-nau', 1.45], ['voc-cha-va-chan-xam', 1.4]].map(([id, len]) =>
    rx(id, { uid: '6de359b350fb450abd9af8be4ec7b4cf', len, fwd: '+z', apply: (doc) => langur(doc, id), note: near('voọc xám (langur)', 'a grey langur') })),
  bt('co-trang', { uid: '38f8d4b4aa404b3f929614c1a8a283ba', len: 1.0, apply: egret, note: { vi: 'Mô hình cò trắng lớn (đúng loài), tư thế đứng.',
    en: 'Great egret model (same species), standing.' } }),
  bt('sau-dau-do', { uid: 'c207f839b5ad4f8eb5605c166fe6d790', len: 2.2, pre: 400000, apply: sarus, note: near('sếu trắng Bắc Mỹ', 'the whooping crane') }),
  bt('dai-bang-bien-bung-trang', { uid: '1d1ca28411b942038ee0a5bd66e11417', len: 2.0, pre: 400000, apply: seaEagle, note: near('đại bàng biển cùng nhóm', 'a related eagle') }),
  bt('co-thia-mat-den', { uid: 'eb01d2617d774c45a882802e2f6765ad', len: 0.75, apply: spoonbill, note: near('cò thìa hồng (cùng chi Platalea)', 'the roseate spoonbill (same genus Platalea)') }),
];
