// Gộp mọi vật liệu của bản quét thành MỘT vật liệu + một ảnh ghép (lưới ô vuông), để mỗi loại san hô chỉ tốn một lệnh vẽ.
// tex = cạnh ảnh ghép (px); tex = 0 → bỏ ảnh (bản "lo" dùng chung ảnh của bản "hi", UV ghép giống hệt nhau).
module.exports = async function atlas(doc, sharp, tex) {
  const root = doc.getRoot(), prims = root.listMeshes().flatMap((m) => m.listPrimitives());
  const mats = [...new Set(prims.map((p) => p.getMaterial()))];
  const n = Math.ceil(Math.sqrt(mats.length)), size = tex || 1024, cell = Math.floor(size / n), pad = 2 / cell;
  let alpha = false; const comp = [];
  for (let i = 0; i < mats.length; i++) {
    const m = mats[i], t = m && m.getBaseColorTexture(), f = m ? m.getBaseColorFactor() : [1, 1, 1, 1];
    if (m && m.getAlphaMode() !== 'OPAQUE') alpha = true;
    if (!tex) continue;
    const srgb = (v) => Math.round(Math.pow(v, 1 / 2.2) * 255);
    const img = t ? sharp(Buffer.from(t.getImage())).resize(cell, cell, { fit: 'fill' }).ensureAlpha()
      : sharp({ create: { width: cell, height: cell, channels: 4, background: { r: srgb(f[0]), g: srgb(f[1]), b: srgb(f[2]), alpha: 1 } } });
    comp.push({ input: await img.png().toBuffer(), left: (i % n) * cell, top: Math.floor(i / n) * cell });
  }
  const one = doc.createMaterial('env').setRoughnessFactor(1).setMetallicFactor(0).setDoubleSided(true);
  if (alpha) one.setAlphaMode('MASK').setAlphaCutoff(0.4);
  if (tex) {
    const canvas = sharp({ create: { width: cell * n, height: cell * n, channels: 4, background: { r: 90, g: 80, b: 70, alpha: alpha ? 0 : 1 } } }).composite(comp);
    const buf = await canvas.webp({ quality: 78, alphaQuality: 80 }).toBuffer();
    one.setBaseColorTexture(doc.createTexture('env').setImage(buf).setMimeType('image/webp'));
  }
  const done = new Set();
  for (const p of prims) {
    const i = mats.indexOf(p.getMaterial()); let uv = p.getAttribute('TEXCOORD_0');
    if (!uv) { uv = doc.createAccessor().setType('VEC2').setArray(new Float32Array(p.getAttribute('POSITION').getCount() * 2).fill(0.5)); p.setAttribute('TEXCOORD_0', uv); }
    if (!done.has(uv)) {
      const out = new Float32Array(uv.getCount() * 2), v = [0, 0];
      for (let k = 0; k < uv.getCount(); k++) {
        uv.getElement(k, v);
        for (let a = 0; a < 2; a++) if (v[a] < 0 || v[a] > 1) v[a] -= Math.floor(v[a]);
        out[k * 2] = (v[0] * (1 - 2 * pad) + pad + (i % n)) / n; out[k * 2 + 1] = (v[1] * (1 - 2 * pad) + pad + Math.floor(i / n)) / n;
      }
      const na = doc.createAccessor().setType('VEC2').setArray(out); p.setAttribute('TEXCOORD_0', na); done.add(na);
    }
    p.setMaterial(one);
  }
  for (const m of mats) if (m) m.dispose();
  for (const t of root.listTextures()) if (t !== one.getBaseColorTexture()) t.dispose();
  for (const e of root.listExtensionsUsed()) if (/materials_|texture_transform/.test(e.extensionName)) e.dispose();
};
