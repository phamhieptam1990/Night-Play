// Đóng băng một tư thế: tính đỉnh theo xương (tại thời điểm t của đoạn hoạt ảnh anim, nếu có), rồi bỏ xương và hoạt ảnh.
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };

function pose(anim, t) {
  for (const ch of anim.listChannels()) {
    const s = ch.getSampler(), times = s.getInput().getArray(), out = s.getOutput(), node = ch.getTargetNode(), path = ch.getTargetPath();
    if (!node || path === 'weights') continue;
    let i = 0; while (i < times.length - 1 && times[i + 1] <= t) i++;
    const v = out.getElement(s.getInterpolation() === 'CUBICSPLINE' ? i * 3 + 1 : i, []);
    if (path === 'translation') node.setTranslation(v); else if (path === 'rotation') node.setRotation(v); else node.setScale(v);
  }
}

function unskin(doc, animIndex = -1, t = 0) {
  const root = doc.getRoot(), anim = root.listAnimations()[animIndex];
  if (anim) pose(anim, t);
  const done = [];
  for (const node of root.listNodes()) {
    const skin = node.getSkin(), mesh = node.getMesh(); if (!skin || !mesh) continue;
    const ibm = skin.getInverseBindMatrices(), joints = skin.listJoints().map((j, i) => mul(j.getWorldMatrix(), ibm.getElement(i, [])));
    for (const p of mesh.listPrimitives()) {
      const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0');
      const pos = new Float32Array(P.getCount() * 3), nor = new Float32Array(P.getCount() * 3);
      for (let i = 0; i < P.getCount(); i++) {
        const v = P.getElement(i, []), n = N ? N.getElement(i, []) : [0, 1, 0], j = J.getElement(i, []), w = W.getElement(i, []), sum = w.reduce((a, b) => a + b, 0) || 1;
        for (let k = 0; k < 4; k++) {
          if (!w[k]) continue;
          const m = joints[j[k]], f = w[k] / sum;
          for (let r = 0; r < 3; r++) {
            pos[i * 3 + r] += f * (m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2] + m[12 + r]);
            nor[i * 3 + r] += f * (m[r] * n[0] + m[4 + r] * n[1] + m[8 + r] * n[2]);
          }
        }
        const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1;
        for (let r = 0; r < 3; r++) nor[i * 3 + r] /= l;
      }
      const buf = root.listBuffers()[0], acc = (a) => doc.createAccessor().setType('VEC3').setArray(a).setBuffer(buf);
      p.setAttribute('POSITION', acc(pos)).setAttribute('NORMAL', acc(nor)).setAttribute('JOINTS_0', null).setAttribute('WEIGHTS_0', null);
    }
    done.push([node, mesh]);
  }
  for (const a of root.listAnimations()) a.dispose();
  const scene = root.listScenes()[0];
  for (const [node, mesh] of done) { node.setMesh(null).setSkin(null); scene.addChild(doc.createNode('posed').setMesh(mesh)); }
  for (const s of root.listSkins()) s.dispose();
}
module.exports = { unskin };
