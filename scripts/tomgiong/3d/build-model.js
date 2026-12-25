// Tải (Sketchfab API) + nén mô hình tôm càng xanh. Node >= 20.
// Chạy: TT_TOOLS=<thư mục có node_modules: @gltf-transform, meshoptimizer, sharp> node scripts/tomgiong/3d/build-model.js [thư mục tạm]
// Token: ~/.config/sketchfab/token (không in ra, không ghi vào repo). Giấy phép đọc lại từ API, chỉ nhận CC0/CC BY.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), fn = req('@gltf-transform/functions'), ext = req('@gltf-transform/extensions');
const { MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer');
const UID = 'fbeca11a9b524df0b43f341d4152cc69', API = 'https://api.sketchfab.com/v3/models/' + UID;
const OUT = path.join(__dirname, '..', '..', '..', 'landing', 'tomgionghuyhoang', 'models');
const WORK = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'tom-'));
const json = async (u, headers) => { const r = await fetch(u, { headers }); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };

(async () => {
  const m = await json(API), lic = { by: 'CC BY 4.0', cc0: 'CC0' }[m.license && m.license.slug];
  if (!lic) throw new Error('giấy phép không hợp lệ');
  const gltf = path.join(WORK, 'scene.gltf');
  if (!fs.existsSync(gltf)) {
    const token = fs.readFileSync(path.join(os.homedir(), '.config', 'sketchfab', 'token'), 'utf8').trim();
    const d = await json(API + '/download', { Authorization: 'Token ' + token });
    fs.writeFileSync(path.join(WORK, 'a.zip'), Buffer.from(await (await fetch(d.gltf.url)).arrayBuffer()));
    execFileSync('unzip', ['-oq', 'a.zip'], { cwd: WORK });
  }
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const doc = await io.read(gltf), sharp = req('sharp');
  await doc.transform(fn.dedup(), fn.prune({ keepLeaves: true }), fn.weld(), fn.resample({ tolerance: 0.0005 }),
    fn.textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82 }),
    fn.meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  fs.mkdirSync(OUT, { recursive: true });
  const file = path.join(OUT, 'tom-cang-xanh.glb');
  await io.write(file, doc);
  fs.writeFileSync(path.join(OUT, 'nguon.json'), JSON.stringify([{
    file: 'tom-cang-xanh.glb', ten: m.name, tacGia: m.user.displayName, giayPhep: lic, link: m.viewerUrl,
    thayDoi: 'Nén lưới (meshopt), ảnh vân webp 1024 px; web tự thêm chuyển động',
    ghiCong: '"' + m.name + '" by ' + m.user.displayName + ' (' + m.viewerUrl + '), ' + lic,
  }], null, 1) + '\n');
  console.log(m.name, lic, Math.round(fs.statSync(file).size / 1024) + ' KB');
})();
