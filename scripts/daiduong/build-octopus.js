// Bạch tuộc thường: bản gốc 1,9 triệu tam giác, atlas UV vụn (giảm thẳng thì nát) → nướng màu ảnh vào đỉnh, hàn theo vị trí rồi mới giảm.
// Cần đã tải bản gốc (node scripts/daiduong/build-models.js bach-tuoc-thuong) rồi: TT_TOOLS=<…> node scripts/daiduong/build-octopus.js
const fs = require('fs'), path = require('path'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), fn = req('@gltf-transform/functions'), ext = req('@gltf-transform/extensions'), { MeshoptSimplifier: S } = req('meshoptimizer'), sharp = req('sharp');
const { glb } = require('./glb-write.js');
const OUT = path.join(__dirname, '..', '..', 'landing', 'dai-duong', 'models'), ID = 'bach-tuoc-thuong', LEN = 1, TRIS = 20000;
const lin = (v) => Math.pow(v / 255, 2.2);
(async () => {
  await S.ready;
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS), doc = await io.read(path.join(OUT, '_work', ID, 'in.glb'));
  await doc.transform(fn.flatten());
  const tex = doc.getRoot().listMaterials()[0].getBaseColorTexture();
  const { data, info } = await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = new Map(), pos = [], col = [], hits = [], idx = [];
  for (const node of doc.getRoot().listNodes()) {
    if (!node.getMesh()) continue;
    const m = node.getWorldMatrix();
    for (const p of node.getMesh().listPrimitives()) {
      const P = p.getAttribute('POSITION'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices().getArray(), v = [], uv = [], map = new Uint32Array(P.getCount());
      for (let i = 0; i < P.getCount(); i++) {
        P.getElement(i, v); U.getElement(i, uv);
        const w = [0, 1, 2].map((k) => m[k] * v[0] + m[4 + k] * v[1] + m[8 + k] * v[2] + m[12 + k]), key = w.map((q) => Math.round(q * 4000)).join();
        let j = at.get(key);
        if (j === undefined) { j = pos.length; at.set(key, j); pos.push(w); col.push([0, 0, 0]); hits.push(0); }
        const x = Math.min(info.width - 1, Math.floor((uv[0] - Math.floor(uv[0])) * info.width)), y = Math.min(info.height - 1, Math.floor((uv[1] - Math.floor(uv[1])) * info.height));
        for (let k = 0; k < 3; k++) col[j][k] += lin(data[(y * info.width + x) * 3 + k]);
        hits[j]++; map[i] = j;
      }
      for (const i of I) idx.push(map[i]);
    }
  }
  col.forEach((c, i) => { for (let k = 0; k < 3; k++) c[k] /= hits[i]; });
  const flat = Float32Array.from(pos.flat()), [out] = S.simplifyWithAttributes(Uint32Array.from(idx), flat, 3, Float32Array.from(col.flat()), 3, [0.25, 0.25, 0.25], null, TRIS * 3, 1, ['Prune']);
  const keep = new Map(), mesh = { pos: [], col: [], idx: [] };
  for (const i of out) {
    if (!keep.has(i)) { keep.set(i, mesh.pos.length); mesh.pos.push(pos[i]); mesh.col.push(col[i]); }
    mesh.idx.push(keep.get(i));
  }
  const file = glb(mesh);
  fs.writeFileSync(path.join(OUT, ID + '.glb'), file.bytes);
  const list = JSON.parse(fs.readFileSync(path.join(OUT, 'models.json'), 'utf8')), row = list.find((x) => x.speciesId === ID);
  Object.assign(row, { tris: mesh.idx.length / 3, sizeKB: Math.round(file.bytes.length / 1024), size: file.size, scale: +(LEN / Math.max(...file.size)).toFixed(5) });
  delete row.sizeRaw;
  fs.writeFileSync(path.join(OUT, 'models.json'), JSON.stringify(list, null, 1));
  console.log(ID, row.tris, row.sizeKB + 'KB', mesh.pos.length, 'đỉnh', file.size);
})();
