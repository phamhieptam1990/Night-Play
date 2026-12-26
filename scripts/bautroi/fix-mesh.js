// Vá lỗi lưới của mô hình đã tối ưu: lỗ nhỏ và tam giác quay ngược (thành ô tối). Chạy lại sau khi dựng lại mô hình.
// Chạy: TT_TOOLS=<node_modules> node scripts/bautroi/fix-mesh.js
const fs = require('fs'), path = require('path');
const { req } = require('../rungxanh/derive/lib.js'), { fillHoles, fixWinding } = require('../rungxanh/derive/holes.js');
const core = req('@gltf-transform/core'), ext = req('@gltf-transform/extensions'), { MeshoptDecoder, MeshoptEncoder } = req('meshoptimizer');
const DIR = path.join(__dirname, '..', '..', 'landing', 'bau-troi', 'models');
const FIX = { 'soc-bay-lon': 0.1 };   // id: bán kính lỗ lớn nhất được bịt (toạ độ mô hình)

(async () => {
  await MeshoptDecoder.ready; await MeshoptEncoder.ready;
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const list = JSON.parse(fs.readFileSync(path.join(DIR, 'models.json'), 'utf8'));
  for (const [id, r] of Object.entries(FIX)) {
    const file = path.join(DIR, id + '.glb'), doc = await io.read(file), holes = fillHoles(doc, r), flipped = fixWinding(doc);
    await io.write(file, doc);
    const rec = list.find((x) => x.speciesId === id);
    if (rec) rec.sizeKB = Math.round(fs.statSync(file).size / 1024);
    console.log('ok', id, 'bịt', holes, 'lật', flipped);
  }
  fs.writeFileSync(path.join(DIR, 'models.json'), JSON.stringify(list, null, 1));
})();
