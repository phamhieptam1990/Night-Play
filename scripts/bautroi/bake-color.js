// Bản quét ảnh quá nặng, giảm tam giác kiểu thường thì vỡ: nướng màu ảnh vào ĐỈNH, bỏ UV, hàn theo vị trí rồi mới giảm.
// Chạy: TT_TOOLS=<node_modules> node scripts/bautroi/bake-color.js <vào.gltf|glb> <ra.glb> [tam-giác=28000]
const path = require('path'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), ext = req('@gltf-transform/extensions'), fn = req('@gltf-transform/functions'), sharp = req('sharp');
const { MeshoptSimplifier: S, MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer');
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

(async () => {
  const [inFile, outFile, max = 28000] = process.argv.slice(2);
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const doc = await io.read(inFile);
  await doc.transform(fn.metalRough(), fn.flatten(), fn.join(), fn.weld());
  await S.ready;
  const prims = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
  const total = prims.reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
  for (const p of prims) {
    const mat = p.getMaterial(), tex = mat && mat.getBaseColorTexture(), pos = p.getAttribute('POSITION'), uv = p.getAttribute('TEXCOORD_0'), n = pos.getCount();
    const img = tex && (await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true }));
    const f = mat ? mat.getBaseColorFactor() : [1, 1, 1, 1];
    // gộp đỉnh trùng vị trí (bỏ vết nối UV), màu = trung bình
    const map = new Map(), P = [], C = [], N = [], remap = new Uint32Array(n), v = [0, 0, 0], t = [0, 0];
    for (let i = 0; i < n; i++) {
      pos.getElement(i, v); const key = v.map((x) => x.toPrecision(6)).join();
      let k = map.get(key); if (k === undefined) { k = map.size; map.set(key, k); P.push(...v); C.push(0, 0, 0); N.push(0); }
      remap[i] = k; let c = [1, 1, 1];
      if (img && uv) { uv.getElement(i, t); const { width: w, height: h } = img.info;
        const x = Math.min(w - 1, Math.floor((((t[0] % 1) + 1) % 1) * w)), y = Math.min(h - 1, Math.floor((((t[1] % 1) + 1) % 1) * h)), o = (y * w + x) * 3;
        c = [lin(img.data[o] / 255), lin(img.data[o + 1] / 255), lin(img.data[o + 2] / 255)]; }
      for (let j = 0; j < 3; j++) C[k * 3 + j] += c[j] * f[j]; N[k]++;
    }
    const col = Float32Array.from(C, (x, i) => x / N[(i / 3) | 0]), verts = Float32Array.from(P);
    const idx = Uint32Array.from(p.getIndices().getArray(), (i) => remap[i]);
    const target = Math.floor((idx.length / 3) * Math.min(1, +max / total)) * 3;
    const [out] = S.simplifyWithAttributes(idx, verts, 3, col, 3, [0.5, 0.5, 0.5], null, target, 1, ['Prune']);
    // chỉ giữ đỉnh còn dùng
    const used = new Map(), I = Uint32Array.from(out, (i) => { let k = used.get(i); if (k === undefined) { k = used.size; used.set(i, k); } return k; });
    const P2 = new Float32Array(used.size * 3), C2 = new Float32Array(used.size * 3), Nn = new Float32Array(used.size * 3);
    for (const [from, to] of used) { P2.set(verts.subarray(from * 3, from * 3 + 3), to * 3); C2.set(col.subarray(from * 3, from * 3 + 3), to * 3); }
    for (let i = 0; i < I.length; i += 3) {
      const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], e = [0, 1, 2].map((j) => P2[b + j] - P2[a + j]), g = [0, 1, 2].map((j) => P2[c + j] - P2[a + j]);
      const nx = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
      for (const k of [a, b, c]) for (let j = 0; j < 3; j++) Nn[k + j] += nx[j];
    }
    for (let i = 0; i < Nn.length; i += 3) { const l = Math.hypot(Nn[i], Nn[i + 1], Nn[i + 2]) || 1; Nn[i] /= l; Nn[i + 1] /= l; Nn[i + 2] /= l; }
    const buf = doc.getRoot().listBuffers()[0], acc = (a, type) => doc.createAccessor().setType(type).setArray(a).setBuffer(buf);
    for (const s of p.listSemantics()) p.setAttribute(s, null);
    p.setAttribute('POSITION', acc(P2, 'VEC3')).setAttribute('NORMAL', acc(Nn, 'VEC3')).setAttribute('COLOR_0', acc(C2, 'VEC3')).setIndices(acc(I, 'SCALAR'));
    if (mat) { mat.setBaseColorTexture(null).setNormalTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null).setEmissiveTexture(null);
      mat.setBaseColorFactor([1, 1, 1, 1]).setMetallicFactor(0).setRoughnessFactor(0.8).setDoubleSided(true).setAlphaMode('OPAQUE');
        for (const e of mat.listExtensions()) mat.setExtension(e.extensionName, null); }
  }
  await doc.transform(fn.prune(), fn.meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  await io.write(outFile, doc);
  console.log('ok', outFile, Math.round(prims.reduce((s, p) => s + p.getIndices().getCount() / 3, 0)), 'tam giác (từ', total, ')');
})();
