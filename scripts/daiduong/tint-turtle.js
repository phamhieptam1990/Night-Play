// Đổi màu ảnh mai đồi mồi (bản gốc đỏ trắng) sang nâu hổ phách vân tối: ánh xạ dải màu theo kênh lục, thêm đốm loang nhẹ.
// Chạy MỘT lần trên bản gốc vừa tải (build-models.js rua-do-mi): TT_TOOLS=<…> node scripts/daiduong/tint-turtle.js
const path = require('path'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), ext = req('@gltf-transform/extensions'), mo = req('meshoptimizer'), sharp = req('sharp');
const FILE = path.join(__dirname, '..', '..', 'landing', 'dai-duong', 'models', 'rua-do-mi.glb');
// [mức lục của ảnh gốc, màu mới]: đỏ sẫm → nâu đen, vệt trắng → hổ phách, nền trắng (da) → rám nâu nhạt
const RAMP = [[0, [34, 18, 9]], [40, [52, 27, 12]], [120, [108, 60, 22]], [200, [160, 104, 42]], [232, [176, 138, 82]], [255, [150, 136, 104]]];
const ramp = (g) => {
  let i = 1; while (i < RAMP.length - 1 && g > RAMP[i][0]) i++;
  const [a, ca] = RAMP[i - 1], [b, cb] = RAMP[i], k = Math.min(1, Math.max(0, (g - a) / (b - a)));
  return ca.map((v, j) => v + (cb[j] - v) * k);
};
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => {
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, m = (a, b, t) => a + (b - a) * t * t * (3 - 2 * t);
  return m(m(hash(X, Y), hash(X + 1, Y), u), m(hash(X, Y + 1), hash(X + 1, Y + 1), u), v);
};
(async () => {
  await mo.MeshoptDecoder.ready; await mo.MeshoptEncoder.ready;
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': mo.MeshoptDecoder, 'meshopt.encoder': mo.MeshoptEncoder });
  const doc = await io.read(FILE), tex = doc.getRoot().listTextures()[0];
  const { data, info } = await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 3, c = ramp(data[i + 1]), m = 0.72 + 0.34 * noise(x / 23, y / 23) + 0.2 * noise(x / 6, y / 6);
    for (let k = 0; k < 3; k++) data[i + k] = Math.min(255, Math.round(c[k] * m));
  }
  tex.setImage(await sharp(data, { raw: info }).webp({ quality: 82 }).toBuffer()).setMimeType('image/webp');
  await io.write(FILE, doc);
  console.log('ok', FILE);
})();
