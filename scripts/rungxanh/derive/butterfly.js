// Bướm đốm xanh: cánh cắt từ ảnh thật chụp thẳng từ trên (CC BY-SA 4.0), ghép vào thân + chân + râu của bản quét bướm cùng chi.
// Toạ độ bản quét: cánh nằm trong mặt x-y, đầu về +y, lưng về +z.
const { req, prims } = require('./lib.js');
const sharp = req('sharp');
const PHOTO = {
  file: 'Open wing of Graphium agamemnon (Linnaeus,1758) – Tailed Jay.jpg', title: 'Open wing of Graphium agamemnon (Linnaeus,1758) – Tailed Jay',
  author: 'Atanu Bose Photography', license: 'CC BY-SA 4.0',
  url: 'https://commons.wikimedia.org/wiki/File:Open_wing_of_Graphium_agamemnon_(Linnaeus,1758)_%E2%80%93_Tailed_Jay.jpg'
};
// đo trên ảnh rộng 960px: trục thân x, mép trên đầu, cỡ 1px theo đơn vị bản quét
const CX = 483, HEAD = 268, S = 0.082 / 808, DARK = [28, 20, 16];
async function photo() {
  const u = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(PHOTO.file) + '?width=960';
  const r = await fetch(u, { headers: { 'User-Agent': 'model-research/1.0' } }); if (!r.ok) throw new Error('ảnh ' + r.status);
  return sharp(Buffer.from(await r.arrayBuffer())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
}
// mặt nạ con bướm: nền sáng loang từ viền vào, phần không loang tới là bướm (kể cả đốm sáng bên trong); bỏ râu
function maskOf(d, W, H) {
  const bg = new Uint8Array(W * H), q = [];
  const push = (i) => { if (!bg[i] && (d[i * 3] + d[i * 3 + 1] + d[i * 3 + 2]) / 3 > 118) { bg[i] = 1; q.push(i); } };
  for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
  while (q.length) { const i = q.pop(), x = i % W; if (x) push(i - 1); if (x < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < W * (H - 1)) push(i + W); }
  return (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= HEAD && x < W && y < H && !bg[y * W + x]; };
}
async function agamemnon(doc) {
  const { data, info } = await photo(), W = info.width, H = info.height, inside = maskOf(data, W, H);
  // nền (và viền răng cưa) tô tối để mép cánh không viền trắng
  const tex = Buffer.from(data);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!(inside(x, y) && inside(x - 2, y) && inside(x + 2, y) && inside(x, y - 2) && inside(x, y + 2))) tex.set(DARK, (y * W + x) * 3);
  // đèn cảnh ấm làm đốm ngả vàng: kéo đốm về xanh lá
  for (let i = 0; i < tex.length; i += 3) if (tex[i + 1] > 90 && tex[i + 1] > tex[i + 2]) { tex[i] = Math.round(tex[i] * 0.6); tex[i + 2] = Math.min(255, Math.round(tex[i + 2] * 1.15 + 12)); }
  const image = doc.createTexture('wing').setImage(new Uint8Array(await sharp(tex, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 90 }).toBuffer())).setMimeType('image/jpeg');
  const mat = doc.createMaterial('wing').setBaseColorTexture(image).setRoughnessFactor(0.85).setMetallicFactor(0).setDoubleSided(true);
  const xs = [], old = prims(doc)[0], mesh = doc.getRoot().listMeshes()[0], v = [0, 0, 0], P0 = old.getAttribute('POSITION');
  for (let i = 0; i < P0.getCount(); i++) { P0.getElement(i, v); if (Math.abs(v[0]) > 0.012) xs.push(v[2]); }
  const z0 = xs.sort((a, b) => a - b)[xs.length >> 1];
  // thân, chân, râu giữ từ bản quét; lưng lấy màu từ ảnh, còn lại màu tối
  const I = old.getIndices(), N = old.getAttribute('NORMAL'), keep = [];
  const body = (p) => Math.abs(p[0]) < 0.0042 || (p[2] < z0 - 0.0022 && Math.abs(p[0]) < 0.012 && p[1] < 0.008)
    || (p[1] >= 0.008 && Math.abs(p[0]) < 0.0055);
  for (let i = 0; i < I.getCount(); i += 3) { const t = [0, 1, 2].map((j) => I.getScalar(i + j)); if (t.every((j) => body(P0.getElement(j, [0, 0, 0])))) keep.push(...t); }
  const uv = new Float32Array(P0.getCount() * 2), n = [0, 0, 1];
  for (let i = 0; i < P0.getCount(); i++) {
    P0.getElement(i, v); if (N) N.getElement(i, n);
    const top = n[2] > 0.2 && Math.abs(v[0]) < 0.0045 && v[2] > z0 - 0.0022 && v[1] < 0.009;
    uv.set(top ? [(CX + v[0] / S) / W, (HEAD + (0.009 - v[1]) / S) / H] : [0.01, 0.01], i * 2);
  }
  const buf = doc.getRoot().listBuffers()[0], acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  old.setIndices(acc('SCALAR', new Uint32Array(keep))).setAttribute('TEXCOORD_0', acc('VEC2', uv)).setMaterial(mat);
  for (const s of old.listSemantics()) if (!['POSITION', 'NORMAL', 'TEXCOORD_0'].includes(s)) old.setAttribute(s, null);
  // cánh: lưới ô 5px, ô ở mép thì cắt theo đúng đường bao
  const P = [], U = [], T = [], G = 5;
  const edge = (a, b) => { let [i, o] = inside(...a) ? [a, b] : [b, a]; for (let k = 0; k < 5; k++) { const m = [(i[0] + o[0]) / 2, (i[1] + o[1]) / 2]; if (inside(...m)) i = m; else o = m; } return i; };
  const add = ([px, py]) => { const x = (px - CX) * S; P.push(x, 0.009 - (py - HEAD) * S, z0 + 0.0006 + 0.11 * Math.max(0, Math.abs(x) - 0.003)); U.push(px / W, py / H); return P.length / 3 - 1; };
  for (let y = 0; y < H; y += G) for (let x = 0; x < W; x += G) {
    const c = [[x, y], [x, y + G], [x + G, y + G], [x + G, y]], f = c.map((p) => inside(...p)), poly = [];
    for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; if (f[k]) poly.push(c[k]); if (f[k] !== f[j]) poly.push(edge(c[k], c[j])); }
    if (poly.length < 3) continue;
    const id = poly.map(add); for (let k = 1; k < id.length - 1; k++) T.push(id[0], id[k], id[k + 1]);
  }
  const no = new Float32Array(P.length).map((_, i) => (i % 3 === 2 ? 1 : 0));
  mesh.addPrimitive(doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', new Uint32Array(T)))
    .setAttribute('POSITION', acc('VEC3', new Float32Array(P))).setAttribute('NORMAL', acc('VEC3', no)).setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(U))));
}
module.exports = { agamemnon, PHOTO };
