/* 26 cubie bo góc, có khe hở. Mỗi cubie = thân nhựa + nhãn dán ở các mặt hướng ra ngoài.
 * Kiểu khối (RB.cubeStyle): geoParams(kind, round, gap) -> tham số hình học; cube.restyle(P) đổi hình học tại chỗ (không dựng lại cubie). */
import * as THREE from 'three';

const ROUND = { low: [0.04, 0.06, 0.1], mid: [0.07, 0.1, 0.12], high: [0.1, 0.17, 0.18] };   // [bevel, bán kính góc thân, bán kính góc nhãn]
const GAP = { tight: 0.992, mid: 0.96 };
export function geoParams(kind, round, gap) {
  const r = ROUND[round] || ROUND.mid, size = GAP[gap] || GAP.mid;
  const full = kind === 'stickerless';   // stickerless: nhãn phủ gần hết mặt, thân liền màu
  return { size, bevel: r[0], rc: r[1], stick: full ? size - r[0] * 1.2 : 0.74, stickR: full ? Math.max(.06, r[1] * .8) : r[2] };
}
const DEF = geoParams('border', 'mid', 'mid');
const FACE_OF = [['R', 'L'], ['U', 'D'], ['F', 'B']];   // theo trục x,y,z: +1 -> phần tử 0, -1 -> phần tử 1

function roundedRect(half, r) {
  const s = new THREE.Shape(), h = half;
  s.moveTo(-h + r, -h); s.lineTo(h - r, -h); s.absarc(h - r, -h + r, r, -Math.PI / 2, 0, false);
  s.lineTo(h, h - r); s.absarc(h - r, h - r, r, 0, Math.PI / 2, false);
  s.lineTo(-h + r, h); s.absarc(-h + r, h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-h, -h + r); s.absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function bodyGeometry(P) {
  const { size: SIZE, bevel: BEVEL, rc: RC } = P, h = SIZE / 2 - BEVEL;
  const g = new THREE.ExtrudeGeometry(roundedRect(h, RC), { depth: 2 * h, bevelEnabled: true, bevelSize: BEVEL, bevelThickness: BEVEL, bevelSegments: 3, curveSegments: 5 });
  g.translate(0, 0, -h); g.computeBoundingBox();
  const k = (SIZE / 2) / g.boundingBox.max.x; g.scale(k, k, 1);   // bevel làm nở thân theo x,y: co lại cho khít SIZE
  return g;
}
function stickerGeometry(P) {   // tấm phẳng (không có thành): không lộ rìa qua khe bo góc khi nhìn xéo
  return new THREE.ShapeGeometry(roundedRect(P.stick / 2, P.stickR), 6);
}

function faceRotation(face) {   // quay mặt +z của nhãn về hướng mặt cần gắn
  const e = new THREE.Euler();
  switch (face) {
    case 'R': e.set(0, Math.PI / 2, 0); break;
    case 'L': e.set(0, -Math.PI / 2, 0); break;
    case 'U': e.set(-Math.PI / 2, 0, 0); break;
    case 'D': e.set(Math.PI / 2, 0, 0); break;
    case 'B': e.set(0, Math.PI, 0); break;
    default: break;   // F
  }
  return e;
}

// sát mặt nhựa; polygonOffset ở vật liệu chống nhấp nháy
const placeSticker = (m, f, size) => { m.rotation.copy(faceRotation(f)); m.position.set(0, 0, 0); m.translateZ(size / 2 + 0.0008); };

export function buildCube(mats, n0 = 3) {
  const group = new THREE.Group(), cubies = [];
  let P = DEF, bodyGeo = bodyGeometry(P), stickGeo = stickerGeometry(P), core = null, N = n0;
  function build(n) {   // N×N×N: chỉ dựng mảnh nằm ở vỏ (có ít nhất một toạ độ ở rìa);
    // mỗi mảnh cỡ 3/N để cả khối luôn vừa [-1.5, 1.5]. 4×4 trở lên thêm lõi.
    cubies.forEach((c) => group.remove(c.group)); cubies.length = 0;
    if (core) { group.remove(core); core.geometry.dispose(); core = null; }
    N = n; const k = (N - 1) / 2, sc = 3 / N;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) {
      const x = i - k, y = j - k, z = l - k;
      if (Math.abs(x) < k && Math.abs(y) < k && Math.abs(z) < k) continue;   // không có mảnh ruột (3×3: không có tâm khối)
      const cub = new THREE.Group(); cub.position.set(x * sc, y * sc, z * sc); cub.scale.setScalar(sc);
      cub.add(new THREE.Mesh(bodyGeo, mats.body));
      const stickers = [];
      [x, y, z].forEach((v, ax) => {
        if (Math.abs(v) < k) return;
        const f = FACE_OF[ax][v > 0 ? 0 : 1], m = new THREE.Mesh(stickGeo, mats.stickers[f]);
        placeSticker(m, f, P.size); cub.add(m); stickers.push({ face: f, mesh: m });
      });
      group.add(cub); cubies.push({ pos: [x, y, z], group: cub, stickers });
    }
    if (N >= 4) { const e = (N - 2) * sc; core = new THREE.Mesh(new THREE.BoxGeometry(e, e, e), mats.body); group.add(core); }
  }
  build(n0);
  function restyle(next) {   // đổi bo góc / khe hở / cỡ nhãn tại chỗ; hình học cũ được giải phóng
    const og = [bodyGeo, stickGeo]; P = next; bodyGeo = bodyGeometry(P); stickGeo = stickerGeometry(P);
    cubies.forEach((c) => { c.group.children[0].geometry = bodyGeo; c.stickers.forEach((s) => { s.mesh.geometry = stickGeo; placeSticker(s.mesh, s.face, P.size); }); });
    og.forEach((g) => g.dispose());
  }
  return { group, cubies, restyle, rebuild: build, get N() { return N; }, get core() { return core; }, dispose() { bodyGeo.dispose(); stickGeo.dispose(); } };
}
