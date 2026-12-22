// Thư viện xử lý mô hình RMS Titanic [remastered] (Horizon, CC-BY-4.0): phân lớp vật liệu, bọc cảnh (hướng/đơn vị), simplify theo ngân sách tam giác.
// Cần bộ dụng cụ ngoài repo: TT_TOOLS=<thư mục có node_modules gồm @gltf-transform/*, meshoptimizer, sharp>; chạy bằng Node >= 20 (xem build-models.js).
const path = require('path');
const { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), fn = req('@gltf-transform/functions'), ext = req('@gltf-transform/extensions');
const { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer'), sharp = req('sharp');

// vật liệu gốc → lớp xử lý
const CLASS = {};
const put = (c, names) => names.forEach((n) => (CLASS[n] = c));
put('paint', ['red-hull', 'red-hull_0', 'white-hull', 'black-hull', 'black-hull_0', 'yellow_hull', 'funnel_black', 'funnel_black_0']);
put('funnel', ['funnel_buff', 'funnel_cap']); put('text', ['text_gold']); put('window', ['lights']); put('rim', ['pothole-border']); put('rig', ['cable']); put('steel', ['anchor_steel']);
put('wood', ['Poliigon_WoodVeneerOak_7760_2K', 'wooden_deck_planks']);
put('boat', ['Material.001', 'life-boat-hull', 'Material.002', 'Material.004', 'Material.003', 'Plane.002', 'Plane.003', 'davit', 'material_0']);
put('instr', ['Helm_Brass', 'Binnacle_Card', 'Binnacle_Label', 'Binnacle_Glass', 'Binnacle_Corrector_Port_Red', 'Binnacle_Corrector_Stbd_Green',
  'Telegraph_Brass', 'Telegraph_Brass.001', 'Helm_Teak_Wood', 'Material.005']);
const classOf = (m) => CLASS[m ? m.getName() : ''] || 'misc';

async function loadDoc(file) {
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  return { io, doc: await io.read(file) };
}
// Bọc cảnh: mũi (-z của mô hình) → +x, đơn vị → mét (s), đường nước → y=0, giữa tàu → x=0.
// Thứ tự: inner dời (-zMid theo z, -yWater theo y), wrap xoay -90° quanh y rồi nhân tỉ lệ.
function wrapScene(doc, s, yWater, zMid) {
  const scene = doc.getRoot().listScenes()[0], wrap = doc.createNode('ship'), inner = doc.createNode('inner');
  scene.listChildren().forEach((n) => { scene.removeChild(n); inner.addChild(n); });
  const h = Math.SQRT1_2;
  inner.setTranslation([0, -yWater, -zMid]); wrap.setRotation([0, -h, 0, h]); wrap.setScale([s, s, s]);
  wrap.addChild(inner); scene.addChild(wrap);
}
const triCount = (p) => (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3;

// simplify 1 prim tới ~target tam giác (có xét pháp tuyến); nếu còn quá nhiều thì dùng sloppy
function simplifyTo(prim, target, opt = {}) {
  const pos = prim.getAttribute('POSITION').getArray(), nor = prim.getAttribute('NORMAL');
  let idx = prim.getIndices().getArray(); if (!(idx instanceof Uint32Array)) idx = new Uint32Array(idx);
  const cur = idx.length / 3; if (target >= cur) return cur;
  const flags = opt.border ? ['LockBorder'] : [], tIdx = Math.max(3, Math.floor(target) * 3);
  let res = idx; const errs = opt.error ? [opt.error] : [0.01, 0.03, 0.08, 0.2, 0.5];
  const run = (withNormals, err) => {
    if (withNormals && nor) {
      const a = new Float32Array(nor.getArray()), w = [opt.nw ?? 0.6, opt.nw ?? 0.6, opt.nw ?? 0.6];
      return MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, a, 3, w, null, tIdx, err, flags)[0];
    }
    return MeshoptSimplifier.simplify(idx, pos, 3, tIdx, err, flags)[0];
  };
  for (const err of errs) { res = run(!opt.pos, err); if (res.length / 3 <= target * 1.15) break; }   // tăng dần sai số cho tới khi đạt ngân sách
  if (res.length / 3 > target * 1.15 && !opt.pos) for (const err of [0.05, 0.2, 0.5]) { res = run(false, err); if (res.length / 3 <= target * 1.15) break; }  // pháp tuyến cản gộp → bỏ qua
  if (opt.prune && res.length / 3 > target * 1.3) {                              // kẹt (mảnh rời: lan can, cột, ván): bỏ dần mảnh nhỏ hơn sai số (chỉ cho bậc xa)
    for (const err of [0.002, 0.004, 0.008, 0.016]) { res = MeshoptSimplifier.simplify(idx, pos, 3, tIdx, err, flags.concat(['Prune']))[0]; if (res.length / 3 <= target * 1.3) break; }
  }
  if (res.length / 3 > target * 1.35 && !opt.noSloppy) res = MeshoptSimplifier.simplifySloppy(idx, pos, 3, null, tIdx, 0.5)[0];
  prim.getIndices().setArray(res); fn.compactPrimitive(prim); return res.length / 3;
}
// Cửa sổ/cửa tròn là khối kín (mặt kính + thành + đáy ẩn trong thân): chỉ giữ tam giác quay ra ngoài mạn (|n.z| lớn, cùng phía với tâm), bỏ phần còn lại
function frontFilter(prim, minDot = 0.6) {
  const pos = prim.getAttribute('POSITION').getArray(); let idx = prim.getIndices().getArray();
  const keep = [];
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1, cz = pos[a + 2] + pos[b + 2] + pos[c + 2];
    if ((nz / l) * Math.sign(cz || 1) > minDot || (nx / l > 0.9 && pos[a] > 100)) keep.push(idx[i], idx[i + 1], idx[i + 2]);   // thêm: cửa sổ quay về mũi
  }
  prim.getIndices().setArray(new Uint32Array(keep)); fn.compactPrimitive(prim); return keep.length / 3;
}
async function meanColor(buf) {
  const st = await sharp(Buffer.from(buf)).removeAlpha().stats();
  return st.channels.slice(0, 3).map((c) => c.mean / 255);
}
const srgb2lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
module.exports = { frontFilter, core, fn, ext, sharp, MeshoptSimplifier, MeshoptEncoder, classOf, loadDoc, wrapScene, triCount, simplifyTo, meanColor, srgb2lin, CLASS };
